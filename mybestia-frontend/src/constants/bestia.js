export const CATEGORIES = [
  "Tarantula / Arachnid",
  "Reptil",
  "Isopod / Invertebrata",
  "Amfibi",
  "Hewan Rumahan",
  "Burung / Lainnya",
];

export const MOLT_CATEGORIES = ["Tarantula / Arachnid", "Reptil"];

export const STATUSES = [
  "Sehat",
  "Premolt / Shedding",
  "Puasa / Fasting",
  "Butuh Perawatan",
];

export const getMoltTerm = (category) =>
  category === "Reptil" ? "Shedding" : "Molting";

export const buildSampleAnimals = (userId) => {
  const relDateTime = (daysAgo, time) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.toISOString().split("T")[0]}T${time}`;
  };
  const relDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split("T")[0];
  };

  return [
    {
      user_id: userId,
      name: "Chaco",
      category: "Tarantula / Arachnid",
      species: "Grammostola pulchripes (Chaco Golden Knee)",
      enclosure: "Lemari Rak 1 • Terarium Bioaktif",
      age: "Juvenile (~7 cm DLS)",
      gender: "Unsexed",
      status: "Sehat",
      last_fed: relDateTime(3, "20:15"),
      feed_quantity: "2 ekor ulat hongkong",
      last_substrate_change: relDate(24),
      substrate_type: "Cocopeat + Vermiculite Gold + Sphagnum Moss",
      last_molted: relDate(42),
      molt_detail: "Molt sukses, exuvium utuh",
      notes: "Jinak dan nafsu makan bagus.",
    },
    {
      user_id: userId,
      name: "Curly",
      category: "Tarantula / Arachnid",
      species: "Tliltocatl albopilosus Nicaragua (Curly Hair)",
      enclosure: "Lemari Rak 1 • Enclosure Sling",
      age: "Sling (~3.5 cm DLS)",
      gender: "Unsexed",
      status: "Sehat",
      last_fed: relDateTime(2, "19:30"),
      feed_quantity: "1 ekor ulat hongkong potong",
      last_substrate_change: relDate(18),
      substrate_type: "Cocopeat lembap + Soft cork granule",
      last_molted: relDate(28),
      molt_detail: "Molt lancar di dalam liang",
      notes: "Suka menggali liang di pojok enclosure.",
    },
    {
      user_id: userId,
      name: "Incei",
      category: "Tarantula / Arachnid",
      species: "Holothele incei (Trinidad Olive)",
      enclosure: "Lemari Rak 1 • Enclosure Sling",
      age: "Sling (~3 cm DLS)",
      gender: "Unsexed",
      status: "Sehat",
      last_fed: relDateTime(2, "19:45"),
      feed_quantity: "1 ekor ulat hongkong kecil",
      last_substrate_change: relDate(15),
      substrate_type: "Cocopeat + Sphagnum Moss",
      last_molted: relDate(20),
      molt_detail: "Molt sukses di terowongan jaring",
      notes: "Heavy webber, aktif membuat terowongan jaring.",
    },
    {
      user_id: userId,
      name: "Leo",
      category: "Reptil",
      species: "Eublepharis macularius (Leopard Gecko)",
      enclosure: "Enclosure 30x15x15 cm",
      age: "Juvenile (13 cm)",
      gender: "Unsexed",
      status: "Sehat",
      last_fed: relDateTime(1, "18:30"),
      feed_quantity: "4 ekor ulat hongkong + dusting CalciNut",
      last_substrate_change: relDate(6),
      substrate_type: "Paper towel / Alas kering + moist hide",
      last_molted: relDate(12),
      molt_detail: "Shedding utuh & bersih sampai ujung jari",
      notes: "Kalsium CalciNut selalu tersedia di dish kecil.",
    },
    {
      user_id: userId,
      name: "Koloni Cubaris",
      category: "Isopod / Invertebrata",
      species: "Cubaris murina & Springtails",
      enclosure: "Kontainer Kultur Bioaktif",
      age: "Koloni",
      gender: "Koloni",
      status: "Sehat",
      last_fed: relDateTime(0, "08:30"),
      feed_quantity: "Daun kering, katsuobushi & taburan CalciNut",
      last_substrate_change: relDate(35),
      substrate_type: "Cocopeat, vermiculite & daun kering",
      last_molted: null,
      molt_detail: null,
      notes: "Kultur clean-up crew aktif berkembang biak.",
    },
  ];
};