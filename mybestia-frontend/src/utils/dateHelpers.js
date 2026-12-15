const pad = (n) => String(n).padStart(2, "0");

export const getCurrentLocalDateTimeInput = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const getTodayDateOnly = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Tanggal kalender pada zona waktu pengguna, format YYYY-MM-DD.
const dayKey = (value, timeZone) => {
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
};

export const daysSince = (value, timeZone) => {
  if (!value) return null;
  const start = dayKey(value, timeZone);
  const today = dayKey(new Date(), timeZone);
  if (!start || !today) return null;
  return Math.round(
    (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) /
      86_400_000,
  );
};

export const formatDateTime = (value, timeZone, { withTime = true } = {}) => {
  if (!value) return "Belum ada data";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "Belum ada data";
  const opts = {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  };
  try {
    return new Intl.DateTimeFormat("id-ID", opts).format(d);
  } catch {
    return d.toLocaleString("id-ID");
  }
};

export const formatLogDate = (value, timeZone) =>
  formatDateTime(value, timeZone, { withTime: true });

// Nilai datetime-local (waktu lokal browser) -> ISO UTC.
export const toIso = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
};

const TASK_FALLBACK_DAYS = { feeding: 7, substrate: 30, molt_check: 30 };

export const scheduleKey = (animalId, task) => `${animalId}:${task}`;

export const intervalFor = (schedulesByAnimal, animalId, task) =>
  schedulesByAnimal?.get(scheduleKey(animalId, task))?.interval_days ??
  TASK_FALLBACK_DAYS[task];

export const dueInfo = (lastValue, intervalDays, timeZone, fallbackValue) => {
  const hasLog = Boolean(lastValue);
  const days = daysSince(lastValue || fallbackValue, timeZone);
  if (days === null) {
    return { days: null, due: true, label: "Belum dicatat", tone: "rose" };
  }
  if (!hasLog) {
    return {
      days,
      due: days >= intervalDays,
      label: "Belum dicatat",
      tone: days >= intervalDays ? "rose" : "slate",
    };
  }
  if (days >= intervalDays) {
    return {
      days,
      due: true,
      label: `${days} hari lalu`,
      tone: "rose",
      overdue: days - intervalDays,
    };
  }
  if (days >= intervalDays - 1) {
    return { days, due: false, label: `${days} hari lalu`, tone: "amber" };
  }
  return {
    days,
    due: false,
    label: days === 0 ? "Hari ini" : `${days} hari lalu`,
    tone: "emerald",
  };
};

export const buildAnimalBadges = (animal, schedulesByAnimal, timeZone) => ({
  feeding: dueInfo(
    animal.last_fed,
    intervalFor(schedulesByAnimal, animal.id, "feeding"),
    timeZone,
    animal.created_at,
  ),
  substrate: dueInfo(
    animal.last_substrate_change,
    intervalFor(schedulesByAnimal, animal.id, "substrate"),
    timeZone,
    animal.created_at,
  ),
  molt: dueInfo(
    animal.last_molted,
    intervalFor(schedulesByAnimal, animal.id, "molt_check"),
    timeZone,
    animal.created_at,
  ),
});

const LAST_FIELD = {
  feeding: "last_fed",
  substrate: "last_substrate_change",
  molt_check: "last_molted",
};

// Daftar tugas jatuh tempo untuk halaman /pengingat dan banner dashboard.
export const buildReminders = (animals, schedules, states, timeZone) => {
  const stateMap = new Map(
    (states || []).map((s) => [scheduleKey(s.animal_id, s.task_type_code), s]),
  );

  return (schedules || []).flatMap((schedule) => {
    if (!schedule.enabled) return [];
    const animal = animals.find((a) => a.id === schedule.animal_id);
    if (!animal || animal.archived_at) return [];

    const last = animal[LAST_FIELD[schedule.task_type_code]] || animal.created_at;
    const days = daysSince(last, timeZone);
    if (days === null || days < schedule.interval_days) return [];

    const state = stateMap.get(scheduleKey(animal.id, schedule.task_type_code));
    if (state?.snoozed_until && new Date(state.snoozed_until) > new Date()) {
      return [];
    }
    if (
      state?.last_notified_at &&
      new Date(state.last_notified_at) >= new Date(last)
    ) {
      return [];
    }

    return [
      {
        animal,
        taskType: schedule.task_type_code,
        last,
        intervalDays: schedule.interval_days,
        days,
        overdue: days - schedule.interval_days,
      },
    ];
  });
};

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export const animalsToCsv = (animals) => {
  const headers = [
    "ID",
    "Nama",
    "Kategori",
    "Spesies",
    "Kandang",
    "Usia/Ukuran",
    "Gender",
    "Status",
    "Terakhir Makan",
    "Ringkasan Pakan",
    "Terakhir Substrate",
    "Ringkasan Substrate",
    "Terakhir Molting",
    "Ringkasan Molting",
    "Catatan",
  ];
  const rows = animals.map((a) => [
    a.id,
    a.name,
    a.category_label,
    a.species,
    a.enclosure_label,
    a.age_or_size,
    a.gender_label,
    a.status_label,
    a.last_fed,
    a.feed_summary,
    a.last_substrate_change,
    a.substrate_summary,
    a.last_molted,
    a.molt_summary,
    a.notes,
  ]);
  return [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
};

export const downloadFile = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
