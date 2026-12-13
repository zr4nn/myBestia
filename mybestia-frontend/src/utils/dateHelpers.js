export const getCurrentLocalDateTimeInput = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

export const getTodayDateOnly = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const getDaysDiff = (dateStr) => {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (isNaN(target.getTime())) return null;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  return Math.floor((startToday - startTarget) / (1000 * 60 * 60 * 24));
};

export const getRelativeTimeInfo = (dateStr, type = "feed", category = "") => {
  const days = getDaysDiff(dateStr);
  if (days === null)
    return {
      label: "Belum dicatat",
      badgeClass: "bg-slate-100 text-slate-500 border-slate-200",
    };
  if (days < 0)
    return {
      label: "Terjadwal",
      badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    };

  if (type === "molt") {
    if (category === "Tarantula / Arachnid" && days <= 7) {
      return {
        label:
          days === 0 ? "Hari ini (Taring lunak)" : `${days} hr lalu (Pemulihan)`,
        badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
      };
    }
    if (days === 0)
      return {
        label: "Hari ini",
        badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
      };
    if (days === 1)
      return {
        label: "Kemarin (1 hr lalu)",
        badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
      };
    return {
      label: `${days} hari lalu`,
      badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    };
  }

  if (days === 0)
    return {
      label: "Hari ini",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
  if (days === 1)
    return {
      label: "Kemarin (1 hr lalu)",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };

  if (type === "feed") {
    if (days <= 5)
      return {
        label: `${days} hari lalu`,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    if (days <= 10)
      return {
        label: `${days} hari lalu`,
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    return {
      label: `${days} hari lalu`,
      badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    };
  }

  if (days <= 21)
    return {
      label: `${days} hari lalu`,
      badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    };
  if (days <= 30)
    return {
      label: `${days} hari lalu`,
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    };
  return {
    label: `${days} hari lalu`,
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  };
};

export const formatDateTimeIndo = (dateTimeStr) => {
  if (!dateTimeStr) return "Belum ada data";
  const d = new Date(dateTimeStr);
  if (isNaN(d.getTime())) return dateTimeStr;
  const datePart = d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (dateTimeStr.includes("T")) {
    const timePart = d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${datePart}, ${timePart}`;
  }
  return datePart;
};

export const buildAnimalsCsv = (animals) => {
  const headers = [
    "ID",
    "Nama Hewan",
    "Kategori",
    "Spesies",
    "Kandang",
    "Usia/Ukuran",
    "Kelamin",
    "Status",
    "Terakhir Makan",
    "Jumlah & Jenis Pakan",
    "Terakhir Ganti Substrate",
    "Jenis Substrate",
    "Terakhir Molt/Shed",
    "Keterangan Molt/Shed",
    "Catatan",
  ];
  return [
    headers.join(","),
    ...animals.map((a) =>
      [
        `"${a.id}"`,
        `"${a.name.replace(/"/g, '""')}"`,
        `"${a.category}"`,
        `"${a.species.replace(/"/g, '""')}"`,
        `"${(a.enclosure || "").replace(/"/g, '""')}"`,
        `"${(a.age || "").replace(/"/g, '""')}"`,
        `"${a.gender}"`,
        `"${a.status}"`,
        `"${a.lastFed || ""}"`,
        `"${(a.feedQuantity || "").replace(/"/g, '""')}"`,
        `"${a.lastSubstrateChange || ""}"`,
        `"${(a.substrateType || "").replace(/"/g, '""')}"`,
        `"${a.lastMolted || ""}"`,
        `"${(a.moltDetail || "").replace(/"/g, '""')}"`,
        `"${(a.notes || "").replace(/"/g, '""')}"`,
      ].join(","),
    ),
  ].join("\n");
};