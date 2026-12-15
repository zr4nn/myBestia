export const MOLT_CATEGORIES = ["reptil", "invertebrata", "amfibi"];

export const CATEGORY_META = {
  reptil: { label: "Reptil", color: "bg-lime-100 text-lime-700" },
  amfibi: { label: "Amfibi", color: "bg-cyan-100 text-cyan-700" },
  invertebrata: { label: "Invertebrata", color: "bg-teal-100 text-teal-700" },
  mamalia: { label: "Mamalia", color: "bg-emerald-100 text-emerald-700" },
  burung: { label: "Burung", color: "bg-sky-100 text-sky-700" },
  lainnya: { label: "Lainnya", color: "bg-slate-100 text-slate-700" },
};

export const STATUS_STYLES = {
  sehat: "bg-emerald-50 text-emerald-700 border-emerald-200",
  sakit: "bg-rose-50 text-rose-700 border-rose-200",
  karantina: "bg-amber-50 text-amber-700 border-amber-200",
  masa_pemulihan: "bg-sky-50 text-sky-700 border-sky-200",
};

export const STATUS_DOTS = {
  sehat: "bg-emerald-500",
  sakit: "bg-rose-500",
  karantina: "bg-amber-500",
  masa_pemulihan: "bg-sky-500",
};

export const TASK_LABELS = {
  feeding: "Pakan",
  substrate: "Substrate",
  molt_check: "Cek Molting",
};

export const DEFAULT_INTERVALS = {
  feeding: 7,
  substrate: 30,
  molt_check: 30,
};

export const MOLT_OUTCOMES = [
  { code: "utuh", label: "Utuh" },
  { code: "tidak_utuh", label: "Tidak Utuh" },
  { code: "tertunda", label: "Tertunda" },
];

export const TIMEZONES = [
  "Asia/Jakarta",
  "Asia/Pontianak",
  "Asia/Makassar",
  "Asia/Jayapura",
];

export const getMoltTerm = (categoryCode) =>
  categoryCode === "reptil" ? "Shedding" : "Molting";
