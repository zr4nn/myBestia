import { createClient } from "@supabase/supabase-js";

const TASK_LABELS = {
  feeding: "Pakan",
  substrate: "Substrate",
  molt_check: "Cek Molting",
};

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatDate = (value) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const renderDigest = (items) => `
  <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1e293b">
    <h2 style="color:#065f46">MyBestia — tugas perawatan hari ini</h2>
    <p style="font-size:14px;color:#475569">
      ${items.length} tugas sudah jatuh tempo. Buka aplikasi untuk mencatat perawatan.
    </p>
    <ul style="padding-left:18px;font-size:14px">
      ${items
        .map(
          (item) => `<li style="margin-bottom:8px">
            <strong>${esc(item.animal_name)}</strong> — ${esc(TASK_LABELS[item.task_type_code] || item.task_type_code)}
            <br /><span style="color:#64748b;font-size:12px">
              Terakhir: ${formatDate(item.last_done)} · setiap ${item.interval_days} hari
            </span>
          </li>`,
        )
        .join("")}
    </ul>
    <p style="font-size:12px;color:#94a3b8">
      Matikan email pengingat kapan saja di halaman Pengaturan MyBestia.
    </p>
  </div>
`;

export default async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
    if (!cronSecret) console.error("Cron: CRON_SECRET tidak diset.");
    return res.status(401).json({ error: "Unauthorized" });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_FROM || "MyBestia <onboarding@resend.dev>";

  const missing = Object.entries({
    VITE_SUPABASE_URL: supabaseUrl,
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
    RESEND_API_KEY: resendKey,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    console.error("Cron: environment belum lengkap:", missing.join(", "));
    return res
      .status(500)
      .json({ error: `Environment cron belum lengkap: ${missing.join(", ")}` });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: due, error } = await supabase.rpc("due_reminders");
  if (error) return res.status(500).json({ error: error.message });
  if (!due?.length) return res.status(200).json({ sent: 0, tasks: 0 });

  const byUser = new Map();
  for (const item of due) {
    const list = byUser.get(item.user_id) || [];
    list.push(item);
    byUser.set(item.user_id, list);
  }

  let sent = 0;
  const errors = [];
  for (const items of byUser.values()) {
    const email = items[0].email;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: email,
          subject: `${items.length} tugas perawatan menunggu`,
          html: renderDigest(items),
        }),
      });

      if (!response.ok) {
        const detail = `Resend ${response.status}: ${(await response.text()).slice(0, 500)}`;
        console.error("Cron: email gagal", email, detail);
        errors.push({ email, error: detail });
        continue;
      }
    } catch (err) {
      const detail = err?.message || String(err);
      console.error("Cron: request email gagal", email, detail);
      errors.push({ email, error: detail });
      continue;
    }

    const { error: stateError } = await supabase.from("reminder_states").upsert(
      items.map((item) => ({
        user_id: item.user_id,
        animal_id: item.animal_id,
        task_type_code: item.task_type_code,
        last_notified_at: new Date().toISOString(),
      })),
      { onConflict: "animal_id,task_type_code" },
    );
    if (stateError) {
      console.error("Cron: gagal simpan reminder_states", email, stateError.message);
      errors.push({ email, error: `state: ${stateError.message}` });
    }
    sent += 1;
  }

  const payload = { sent, tasks: due.length };
  if (errors.length) payload.errors = errors;
  return res.status(200).json(payload);
}
