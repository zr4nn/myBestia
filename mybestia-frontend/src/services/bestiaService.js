import { supabase } from "../api/supabase";
import { compressImage } from "../utils/image";

const BUCKET = "animal-photos";

const ERROR_MESSAGES = {
  "23505": "Data ini sudah ada.",
  "23503": "Data terkait tidak ditemukan. Muat ulang halaman lalu coba lagi.",
  "23514": "Nilai yang dimasukkan tidak valid.",
  "42501": "Anda tidak punya akses ke data ini.",
};

const fail = (error) => {
  const message =
    ERROR_MESSAGES[error?.code] ||
    error?.message ||
    "Terjadi kesalahan. Coba lagi.";
  throw new Error(message);
};

const unwrap = ({ data, error }) => {
  if (error) fail(error);
  return data;
};

const currentUserId = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sesi berakhir. Silakan masuk kembali.");
  return user.id;
};

export const authErrorMessage = (error) => {
  const text = (error?.message || "").toLowerCase();
  if (text.includes("invalid login credentials"))
    return "Email atau kata sandi salah.";
  if (text.includes("email not confirmed"))
    return "Email belum diverifikasi. Cek kotak masuk atau kirim ulang email verifikasi.";
  if (text.includes("user already registered"))
    return "Email sudah digunakan. Coba masuk atau lupa sandi.";
  if (text.includes("rate limit") || text.includes("too many"))
    return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  if (text.includes("password should be"))
    return "Kata sandi minimal 8 karakter.";
  return error?.message || "Terjadi kesalahan. Coba lagi.";
};

// ---------- Profil ----------
export async function getOrCreateProfile(user) {
  if (!user?.id) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) fail(error);
  if (data) return data;

  const fallbackName =
    user.user_metadata?.display_name || user.email?.split("@")[0] || "Pengguna";
  const inserted = unwrap(
    await supabase
      .from("profiles")
      .upsert({ id: user.id, display_name: fallbackName }, { onConflict: "id" })
      .select("*")
      .single(),
  );
  return inserted;
}

export async function updateProfile(patch) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("profiles")
      .update(patch)
      .eq("id", userId)
      .select("*")
      .single(),
  );
}

// ---------- Lookup ----------
export async function fetchLookups() {
  const tables = {
    categories: "animal_categories",
    statuses: "animal_statuses",
    genders: "genders",
    feedingResponses: "feeding_responses",
    substrateActions: "substrate_action_types",
    moltEvents: "molt_event_types",
    enclosureSetups: "enclosure_setup_types",
    careTasks: "care_task_types",
    colonyStatuses: "feeder_colony_statuses",
  };
  const entries = await Promise.all(
    Object.entries(tables).map(async ([key, table]) => {
      const rows = unwrap(
        await supabase.from(table).select("code,label").order("label"),
      );
      return [key, rows];
    }),
  );
  return Object.fromEntries(entries);
}

// ---------- Hewan ----------
export async function fetchAnimals({ archived = false } = {}) {
  let query = supabase
    .from("animals")
    .select("*, enclosure:enclosures(code_or_label)")
    .order("created_at", { ascending: false });
  query = archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);

  const rows = unwrap(await query);
  return rows.map(({ enclosure, ...row }) => ({
    ...row,
    enclosure_label: enclosure?.code_or_label || "",
  }));
}

export async function fetchAnimalDetail(id) {
  const animal = unwrap(
    await supabase
      .from("animals")
      .select("*, enclosure:enclosures(*)")
      .eq("id", id)
      .single(),
  );

  const [photoRows, scheduleRows] = await Promise.all([
    supabase
      .from("animal_photos")
      .select("*")
      .eq("animal_id", id)
      .order("is_cover", { ascending: false })
      .order("sort_order"),
    supabase.from("care_schedules").select("*").eq("animal_id", id),
  ]);

  const photos = unwrap(photoRows);
  const signed = photos.length
    ? unwrap(
        await supabase.storage
          .from(BUCKET)
          .createSignedUrls(
            photos.map((p) => p.storage_path),
            3600,
          ),
      )
    : [];
  const urls = new Map(signed.map((s) => [s.path, s.signedUrl]));

  return {
    animal,
    photos: photos.map((p) => ({ ...p, url: urls.get(p.storage_path) || "" })),
    schedules: unwrap(scheduleRows),
  };
}

export async function createAnimal(payload) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("animals")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

export async function updateAnimal(id, patch) {
  return unwrap(
    await supabase.from("animals").update(patch).eq("id", id).select("*").single(),
  );
}

export async function setAnimalArchived(id, archived) {
  return unwrap(
    await supabase
      .from("animals")
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq("id", id)
      .select("id,archived_at")
      .single(),
  );
}

export async function deleteAnimal(id) {
  const photos = unwrap(
    await supabase.from("animal_photos").select("storage_path").eq("animal_id", id),
  );
  unwrap(await supabase.from("animals").delete().eq("id", id).select("id"));
  if (photos.length) {
    await supabase.storage
      .from(BUCKET)
      .remove(photos.map((p) => p.storage_path));
  }
}

export async function fetchCoverUrls(animalIds) {
  if (!animalIds.length) return {};
  const chunks = [];
  for (let i = 0; i < animalIds.length; i += 100) {
    chunks.push(animalIds.slice(i, i + 100));
  }

  const photoGroups = await Promise.all(
    chunks.map(async (ids) => {
      const photos = unwrap(
        await supabase
          .from("animal_photos")
          .select("animal_id,storage_path,is_cover")
          .in("animal_id", ids)
          .order("is_cover", { ascending: false })
          .order("sort_order"),
      );
      return photos;
    }),
  );
  const photos = photoGroups.flat();
  if (!photos.length) return {};

  const firstPerAnimal = new Map();
  for (const photo of photos) {
    if (!firstPerAnimal.has(photo.animal_id)) {
      firstPerAnimal.set(photo.animal_id, photo.storage_path);
    }
  }
  const paths = [...firstPerAnimal.values()];
  const signed = unwrap(
    await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600),
  );
  const urls = new Map(signed.map((s) => [s.path, s.signedUrl]));

  return Object.fromEntries(
    [...firstPerAnimal.entries()].map(([animalId, path]) => [
      animalId,
      urls.get(path) || "",
    ]),
  );
}

// ---------- Foto ----------
export async function uploadAnimalPhoto(animalId, file, { caption } = {}) {
  const userId = await currentUserId();
  const { blob, ext } = await compressImage(file);
  const path = `${userId}/${animalId}/${crypto.randomUUID()}.${ext}`;

  const uploaded = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: blob.type || "image/jpeg" });
  if (uploaded.error) fail(uploaded.error);

  const { count } = await supabase
    .from("animal_photos")
    .select("id", { count: "exact", head: true })
    .eq("animal_id", animalId);

  const inserted = await supabase
    .from("animal_photos")
    .insert({
      user_id: userId,
      animal_id: animalId,
      storage_path: path,
      caption: caption?.trim() || null,
      is_cover: (count || 0) === 0,
    })
    .select("*")
    .single();

  if (inserted.error) {
    // Rollback file bila insert baris gagal.
    await supabase.storage.from(BUCKET).remove([path]);
    fail(inserted.error);
  }
  return inserted.data;
}

export async function setCoverPhoto(photo) {
  unwrap(
    await supabase
      .from("animal_photos")
      .update({ is_cover: false })
      .eq("animal_id", photo.animal_id)
      .eq("is_cover", true)
      .select("id"),
  );
  return unwrap(
    await supabase
      .from("animal_photos")
      .update({ is_cover: true })
      .eq("id", photo.id)
      .select("*")
      .single(),
  );
}

export async function deleteAnimalPhoto(photo) {
  unwrap(
    await supabase.from("animal_photos").delete().eq("id", photo.id).select("id"),
  );
  await supabase.storage.from(BUCKET).remove([photo.storage_path]);
}

// ---------- Log ----------
const LOG_META = {
  feeding: { table: "feeding_logs", date: "fed_at" },
  substrate: { table: "substrate_logs", date: "changed_at" },
  molt: { table: "molt_logs", date: "molted_at" },
};

export async function fetchLogs(animalId, type, { limit = 20, before } = {}) {
  const meta = LOG_META[type];
  let query = supabase
    .from(meta.table)
    .select("*")
    .eq("animal_id", animalId)
    .order(meta.date, { ascending: false })
    .limit(limit);
  if (before) query = query.lt(meta.date, before);
  return unwrap(await query);
}

export async function addFeedingLog(payload) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("feeding_logs")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

export async function addSubstrateLog(payload) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("substrate_logs")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

export async function addMoltLog(payload) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("molt_logs")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

// ---------- Kandang ----------
export async function fetchEnclosures({ archived = false } = {}) {
  let query = supabase.from("enclosures").select("*").order("code_or_label");
  query = archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);
  return unwrap(await query);
}

export async function saveEnclosure(payload) {
  if (payload.id) {
    const { id, ...patch } = payload;
    return unwrap(
      await supabase.from("enclosures").update(patch).eq("id", id).select("*").single(),
    );
  }
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("enclosures")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

export async function setEnclosureArchived(id, archived) {
  return unwrap(
    await supabase
      .from("enclosures")
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq("id", id)
      .select("id")
      .single(),
  );
}

// ---------- Kultur pakan ----------
export async function fetchFeederColonies({ archived = false } = {}) {
  let query = supabase.from("feeder_colonies").select("*").order("created_at", {
    ascending: false,
  });
  query = archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);
  return unwrap(await query);
}

export async function saveFeederColony(payload) {
  if (payload.id) {
    const { id, ...patch } = payload;
    return unwrap(
      await supabase
        .from("feeder_colonies")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single(),
    );
  }
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("feeder_colonies")
      .insert({ ...payload, user_id: userId })
      .select("*")
      .single(),
  );
}

export async function setFeederColonyArchived(id, archived) {
  return unwrap(
    await supabase
      .from("feeder_colonies")
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq("id", id)
      .select("id")
      .single(),
  );
}

// ---------- Jadwal & pengingat ----------
export async function fetchSchedules(animalId) {
  let query = supabase.from("care_schedules").select("*");
  if (animalId) query = query.eq("animal_id", animalId);
  return unwrap(await query);
}

export async function saveSchedules(animalId, rows) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("care_schedules")
      .upsert(
        rows.map((row) => ({
          ...row,
          animal_id: animalId,
          user_id: userId,
        })),
        { onConflict: "animal_id,task_type_code" },
      )
      .select("*"),
  );
}

export async function fetchReminderStates() {
  return unwrap(await supabase.from("reminder_states").select("*"));
}

async function upsertReminderState(animalId, taskType, patch) {
  const userId = await currentUserId();
  return unwrap(
    await supabase
      .from("reminder_states")
      .upsert(
        {
          user_id: userId,
          animal_id: animalId,
          task_type_code: taskType,
          ...patch,
        },
        { onConflict: "animal_id,task_type_code" },
      )
      .select("*")
      .single(),
  );
}

export async function snoozeReminder(animalId, taskType, days) {
  const until = new Date();
  until.setDate(until.getDate() + days);
  return upsertReminderState(animalId, taskType, {
    snoozed_until: until.toISOString(),
  });
}

export async function dismissReminder(animalId, taskType) {
  return upsertReminderState(animalId, taskType, {
    last_notified_at: new Date().toISOString(),
  });
}

// ---------- Akun ----------
export async function deleteAccount() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Sesi berakhir. Silakan masuk kembali.");

  const res = await fetch("/api/delete-account", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      body.error ||
        "Gagal menghapus akun. Fitur ini memerlukan deployment dengan service role.",
    );
  }
  await supabase.auth.signOut();
}

// ---------- Ekspor ----------
export async function fetchAllForExport() {
  const [animals, enclosures, colonies, feeding, substrate, molt, schedules, lookups] =
    await Promise.all([
      fetchAnimals({ archived: false }),
      fetchEnclosures(),
      fetchFeederColonies(),
      supabase.from("feeding_logs").select("*").order("fed_at", { ascending: false }),
      supabase
        .from("substrate_logs")
        .select("*")
        .order("changed_at", { ascending: false }),
      supabase.from("molt_logs").select("*").order("molted_at", { ascending: false }),
      fetchSchedules(),
      fetchLookups(),
    ]);

  const label = (list, code) =>
    list.find((item) => item.code === code)?.label || code;

  return {
    exported_at: new Date().toISOString(),
    animals: animals.map((a) => ({
      ...a,
      category_label: label(lookups.categories, a.category_code),
      status_label: label(lookups.statuses, a.status_code),
      gender_label: label(lookups.genders, a.gender_code),
    })),
    enclosures,
    feeder_colonies: colonies.map((c) => ({
      ...c,
      status_label: label(lookups.colonyStatuses, c.status_code),
    })),
    feeding_logs: unwrap(feeding),
    substrate_logs: unwrap(substrate),
    molt_logs: unwrap(molt),
    care_schedules: schedules,
  };
}
