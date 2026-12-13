import { useState, useEffect, useMemo } from "react";
import { supabase } from "./api/supabase";
import {
  PawPrint,
  Download,
  RotateCcw,
  PlusCircle,
  Layers,
  Utensils,
  Sparkles,
  Sprout,
  Search,
  LayoutGrid,
  List,
  SearchX,
  RefreshCw,
  Plus,
  Database,
  X,
  Check,
  FilePlus2,
  ClipboardCheck,
  Save,
  History,
  Pencil,
  Eye,
  Trash2,
  AlertTriangle,
  Bug,
  Turtle,
  Shell,
  Droplets,
  Cat,
  Bird,
  Box,
  FileText,
  AlertCircle,
  CheckCircle2,
  LogOut,
} from "lucide-react";

const CATEGORIES = [
  "Tarantula / Arachnid",
  "Reptil",
  "Isopod / Invertebrata",
  "Amfibi",
  "Hewan Rumahan",
  "Burung / Lainnya",
];

const MOLT_CATEGORIES = ["Tarantula / Arachnid", "Reptil"];

const STATUSES = [
  "Sehat",
  "Premolt / Shedding",
  "Puasa / Fasting",
  "Butuh Perawatan",
];

const getCurrentLocalDateTimeInput = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

const getTodayDateOnly = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getDaysDiff = (dateStr) => {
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

const getRelativeTimeInfo = (dateStr, type = "feed", category = "") => {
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
        label: days === 0 ? "Hari ini (Taring lunak)" : `${days} hr lalu (Pemulihan)`,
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
  } else {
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
  }
};

const formatDateTimeIndo = (dateTimeStr) => {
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

const getMoltTerm = (category) =>
  category === "Reptil" ? "Shedding" : "Molting";

const CategoryIcon = ({ category, className = "w-5 h-5" }) => {
  switch (category) {
    case "Tarantula / Arachnid":
      return <Bug className={className} />;
    case "Reptil":
      return <Turtle className={className} />;
    case "Isopod / Invertebrata":
      return <Shell className={className} />;
    case "Amfibi":
      return <Droplets className={className} />;
    case "Hewan Rumahan":
      return <Cat className={className} />;
    case "Burung / Lainnya":
      return <Bird className={className} />;
    default:
      return <PawPrint className={className} />;
  }
};

const getCategoryColors = (category) => {
  const map = {
    "Tarantula / Arachnid": "bg-amber-100 text-amber-700",
    Reptil: "bg-lime-100 text-lime-700",
    "Isopod / Invertebrata": "bg-teal-100 text-teal-700",
    Amfibi: "bg-cyan-100 text-cyan-700",
    "Hewan Rumahan": "bg-emerald-100 text-emerald-700",
    "Burung / Lainnya": "bg-sky-100 text-sky-700",
  };
  return map[category] || "bg-emerald-100 text-emerald-700";
};

const StatusBadge = ({ status }) => {
  const styles = {
    Sehat: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Premolt / Shedding": "bg-purple-50 text-purple-700 border-purple-200",
    "Puasa / Fasting": "bg-amber-50 text-amber-700 border-amber-200",
    "Butuh Perawatan": "bg-rose-50 text-rose-700 border-rose-200",
  };
  const dots = {
    Sehat: "bg-emerald-500",
    "Premolt / Shedding": "bg-purple-500",
    "Puasa / Fasting": "bg-amber-500",
    "Butuh Perawatan": "bg-rose-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[status] || styles["Sehat"]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dots[status] || dots["Sehat"]}`}
      />
      {status}
    </span>
  );
};

export default function App() {
  // Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Data & UI State
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // Toast State
  const [toasts, setToasts] = useState([]);

  // Modal Quick Log State (type: 'feed' | 'substrate' | 'molt')
  const [quickLogModal, setQuickLogModal] = useState({
    open: false,
    animal: null,
    type: "feed",
  });
  const [quickLogForm, setQuickLogForm] = useState({
    date: "",
    detail: "",
    newSize: "",
    note: "",
    setHealthy: true,
  });

  // Modal Tambah/Edit Hewan State
  const [formModal, setFormModal] = useState({ open: false, editId: null });
  const [animalForm, setAnimalForm] = useState({
    name: "",
    category: "Tarantula / Arachnid",
    species: "",
    enclosure: "",
    age: "",
    gender: "Unsexed",
    status: "Sehat",
    lastFed: "",
    feedQuantity: "",
    lastSubstrateChange: "",
    substrateType: "",
    lastMolted: "",
    moltDetail: "",
    notes: "",
  });

  // Modal Detail State
  const [detailAnimalId, setDetailAnimalId] = useState(null);

  // Modal Konfirmasi State
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "",
    variant: "danger",
    onConfirm: null,
  });

  const showToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Cek sesi login Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Ambil data hewan & riwayat log langsung dari Supabase
  const fetchAnimals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("animals")
        .select("*, care_logs(*)")
        .order("id", { ascending: false });

      if (error) throw error;

      const mapped = (data || []).map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        species: row.species,
        enclosure: row.enclosure || "",
        age: row.age || "",
        gender: row.gender || "Unsexed",
        status: row.status || "Sehat",
        lastFed: row.last_fed ? row.last_fed.slice(0, 16) : "",
        feedQuantity: row.feed_quantity || "",
        lastSubstrateChange: row.last_substrate_change || "",
        substrateType: row.substrate_type || "",
        lastMolted: row.last_molted || "",
        moltDetail: row.molt_detail || "",
        notes: row.notes || "",
        history: (row.care_logs || [])
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .map((l) => ({
            id: l.id,
            type: l.type,
            date: l.date ? l.date.slice(0, 16) : "",
            detail: l.detail,
            note: l.note || "",
          })),
      }));

      setAnimals(mapped);
    } catch (err) {
      console.error(err);
      showToast("Gagal mengambil data dari Supabase!", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchAnimals();
    } else {
      setAnimals([]);
    }
  }, [session]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegisterMode) {
        const { error } = await supabase.auth.signUp({
          email: authForm.email,
          password: authForm.password,
          options: {
            data: {
              display_name: authForm.name.trim(),
            },
          },
        });
        if (error) throw error;
        showToast("Akun berhasil dibuat! Silakan masuk.");
        setIsRegisterMode(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authForm.email,
          password: authForm.password,
        });
        if (error) throw error;
        showToast("Berhasil masuk ke MyBestia!");
      }
    } catch (err) {
      showToast(err.message || "Gagal autentikasi", "error");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    showToast("Berhasil keluar akun.", "info");
  };

  // Statistik Dashboard
  const stats = useMemo(() => {
    const total = animals.length;
    const categoriesCount = new Set(animals.map((a) => a.category)).size;
    const fedToday = animals.filter((a) => getDaysDiff(a.lastFed) === 0).length;
    const specialStatus = animals.filter((a) =>
      ["Premolt / Shedding", "Puasa / Fasting", "Butuh Perawatan"].includes(
        a.status,
      ),
    ).length;
    const substrateDue = animals.filter((a) => {
      const d = getDaysDiff(a.lastSubstrateChange);
      return d !== null && d > 30;
    }).length;
    return { total, categoriesCount, fedToday, specialStatus, substrateDue };
  }, [animals]);

  // Filter Data
  const filteredAnimals = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return animals.filter((a) => {
      const matchSearch =
        a.name.toLowerCase().includes(q) ||
        a.species.toLowerCase().includes(q) ||
        (a.enclosure && a.enclosure.toLowerCase().includes(q));
      const matchCat =
        filterCategory === "Semua" || a.category === filterCategory;
      const matchStat = filterStatus === "Semua" || a.status === filterStatus;
      return matchSearch && matchCat && matchStat;
    });
  }, [animals, searchQuery, filterCategory, filterStatus]);

  const activeDetailAnimal = useMemo(
    () => animals.find((a) => a.id === detailAnimalId) || null,
    [animals, detailAnimalId],
  );

  // Handlers Quick Log
  const openQuickLog = (animal, type) => {
    setQuickLogModal({ open: true, animal, type });
    setQuickLogForm({
      date: getCurrentLocalDateTimeInput(),
      detail:
        type === "feed"
          ? animal.feedQuantity || ""
          : type === "substrate"
            ? animal.substrateType || ""
            : animal.category === "Reptil"
              ? "Shedding utuh / lengkap"
              : "Molt sukses, exuvium utuh",
      newSize: type === "molt" ? animal.age || "" : "",
      note: "",
      setHealthy: true,
    });
  };

  const handleQuickLogSubmit = async (e) => {
    e.preventDefault();
    const { animal, type } = quickLogModal;
    try {
      const { error: logErr } = await supabase.from("care_logs").insert({
        animal_id: animal.id,
        type,
        date: quickLogForm.date,
        detail: quickLogForm.detail.trim(),
        note: quickLogForm.note.trim() || null,
      });
      if (logErr) throw logErr;

      let updatePayload = {};
      if (type === "feed") {
        updatePayload = {
          last_fed: quickLogForm.date,
          feed_quantity: quickLogForm.detail.trim(),
        };
      } else if (type === "substrate") {
        updatePayload = {
          last_substrate_change: quickLogForm.date.split("T")[0],
          substrate_type: quickLogForm.detail.trim(),
        };
      } else if (type === "molt") {
        updatePayload = {
          last_molted: quickLogForm.date.split("T")[0],
          molt_detail: quickLogForm.detail.trim(),
          ...(quickLogForm.newSize.trim()
            ? { age: quickLogForm.newSize.trim() }
            : {}),
          ...(quickLogForm.setHealthy && animal.status === "Premolt / Shedding"
            ? { status: "Sehat" }
            : {}),
        };
      }

      const { error: updErr } = await supabase
        .from("animals")
        .update(updatePayload)
        .eq("id", animal.id);
      if (updErr) throw updErr;

      const term = getMoltTerm(animal.category);
      showToast(
        type === "feed"
          ? `Pakan untuk "${animal.name}" berhasil dicatat!`
          : type === "substrate"
            ? `Ganti substrate "${animal.name}" berhasil dicatat!`
            : `Catatan ${term} "${animal.name}" berhasil disimpan!`,
      );
      setQuickLogModal({ open: false, animal: null, type: "feed" });
      await fetchAnimals();
    } catch (err) {
      console.error(err);
      showToast("Gagal menyimpan log perawatan", "error");
    }
  };

  // Handlers Form Tambah / Edit
  const openFormModal = (animal = null) => {
    if (animal) {
      setFormModal({ open: true, editId: animal.id });
      setAnimalForm({
        name: animal.name,
        category: animal.category,
        species: animal.species,
        enclosure: animal.enclosure || "",
        age: animal.age || "",
        gender: animal.gender || "Unsexed",
        status: animal.status || "Sehat",
        lastFed: animal.lastFed || "",
        feedQuantity: animal.feedQuantity || "",
        lastSubstrateChange: animal.lastSubstrateChange || "",
        substrateType: animal.substrateType || "",
        lastMolted: animal.lastMolted || "",
        moltDetail: animal.moltDetail || "",
        notes: animal.notes || "",
      });
    } else {
      setFormModal({ open: true, editId: null });
      setAnimalForm({
        name: "",
        category: "Tarantula / Arachnid",
        species: "",
        enclosure: "",
        age: "",
        gender: "Unsexed",
        status: "Sehat",
        lastFed: getCurrentLocalDateTimeInput(),
        feedQuantity: "",
        lastSubstrateChange: getTodayDateOnly(),
        substrateType: "",
        lastMolted: "",
        moltDetail: "",
        notes: "",
      });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const isMoltCat = MOLT_CATEGORIES.includes(animalForm.category);
    const payload = {
      name: animalForm.name,
      category: animalForm.category,
      species: animalForm.species,
      enclosure: animalForm.enclosure || null,
      age: animalForm.age || null,
      gender: animalForm.gender || "Unsexed",
      status: animalForm.status || "Sehat",
      last_fed: animalForm.lastFed || null,
      feed_quantity: animalForm.feedQuantity || null,
      last_substrate_change: animalForm.lastSubstrateChange || null,
      substrate_type: animalForm.substrateType || null,
      last_molted: isMoltCat ? animalForm.lastMolted || null : null,
      molt_detail: isMoltCat ? animalForm.moltDetail || null : null,
      notes: animalForm.notes || null,
    };

    try {
      if (formModal.editId) {
        const { error } = await supabase
          .from("animals")
          .update(payload)
          .eq("id", formModal.editId);
        if (error) throw error;
        showToast(`Profil "${animalForm.name}" berhasil diperbarui!`);
      } else {
        const { data: inserted, error } = await supabase
          .from("animals")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;

        const initialLogs = [];
        if (animalForm.lastFed && animalForm.feedQuantity) {
          initialLogs.push({
            animal_id: inserted.id,
            type: "feed",
            date: animalForm.lastFed,
            detail: animalForm.feedQuantity,
            note: "Catatan pakan awal saat registrasi",
          });
        }
        if (animalForm.lastSubstrateChange) {
          initialLogs.push({
            animal_id: inserted.id,
            type: "substrate",
            date: `${animalForm.lastSubstrateChange}T09:00`,
            detail: animalForm.substrateType || "Substrate awal",
            note: "Catatan substrate awal saat registrasi",
          });
        }
        if (isMoltCat && animalForm.lastMolted) {
          initialLogs.push({
            animal_id: inserted.id,
            type: "molt",
            date: `${animalForm.lastMolted}T09:00`,
            detail:
              animalForm.moltDetail ||
              `Catatan ${getMoltTerm(animalForm.category)} awal`,
            note: `Catatan ${getMoltTerm(animalForm.category)} awal saat registrasi`,
          });
        }
        if (initialLogs.length > 0) {
          const { error: logErr } = await supabase
            .from("care_logs")
            .insert(initialLogs);
          if (logErr) throw logErr;
        }

        showToast(`"${animalForm.name}" berhasil ditambahkan ke MyBestia!`);
      }
      setFormModal({ open: false, editId: null });
      await fetchAnimals();
    } catch (err) {
      console.error(err);
      showToast("Gagal menyimpan data hewan", "error");
    }
  };

  // Handler Hapus & Muat Contoh
  const confirmDelete = (animal) => {
    setConfirmModal({
      open: true,
      title: "Hapus Data Hewan?",
      message: `Anda akan menghapus profil "${animal.name}" (${animal.species}) beserta seluruh riwayat pakan, substrate & moltnya dari database.`,
      confirmText: "Ya, Hapus",
      variant: "danger",
      onConfirm: async () => {
        try {
          const { error } = await supabase
            .from("animals")
            .delete()
            .eq("id", animal.id);
          if (error) throw error;
          showToast(`Data "${animal.name}" telah dihapus.`, "info");
          setConfirmModal((prev) => ({ ...prev, open: false }));
          if (detailAnimalId === animal.id) setDetailAnimalId(null);
          await fetchAnimals();
        } catch (err) {
          console.error(err);
          showToast("Gagal menghapus data hewan", "error");
        }
      },
    });
  };

  const confirmSeedSample = () => {
    setConfirmModal({
      open: true,
      title: "Muat Ulang Data Contoh?",
      message:
        "Data di akunmu akan diganti dengan contoh koleksi satwa eksotis & peliharaan. Lanjutkan?",
      confirmText: "Ya, Muat Contoh",
      variant: "emerald",
      onConfirm: async () => {
        try {
          await supabase.from("animals").delete().neq("id", 0);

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

          const samples = [
            {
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

          const { data: insertedAnimals, error: insErr } = await supabase
            .from("animals")
            .insert(samples)
            .select();
          if (insErr) throw insErr;

          const logsToInsert = (insertedAnimals || []).flatMap((a) => {
            const base = [
              {
                animal_id: a.id,
                type: "feed",
                date: a.last_fed,
                detail: a.feed_quantity,
                note: "Catatan pakan awal",
              },
              {
                animal_id: a.id,
                type: "substrate",
                date: `${a.last_substrate_change}T09:00`,
                detail: a.substrate_type,
                note: "Setup media bioaktif",
              },
            ];
            if (a.last_molted) {
              base.push({
                animal_id: a.id,
                type: "molt",
                date: `${a.last_molted}T09:00`,
                detail: a.molt_detail || "Molt / Shedding tercatat",
                note: "Catatan riwayat awal",
              });
            }
            return base;
          });

          if (logsToInsert.length > 0) {
            await supabase.from("care_logs").insert(logsToInsert);
          }

          setSearchQuery("");
          setFilterCategory("Semua");
          setFilterStatus("Semua");
          setConfirmModal((prev) => ({ ...prev, open: false }));
          showToast("Data contoh MyBestia berhasil dimuat ke Supabase!");
          await fetchAnimals();
        } catch (err) {
          console.error(err);
          showToast("Gagal memuat data contoh", "error");
        }
      },
    });
  };

  // Ekspor CSV
  const exportToCSV = () => {
    if (animals.length === 0) {
      showToast("Tidak ada data untuk diekspor.", "error");
      return;
    }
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
    const csvRows = [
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
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MyBestia_Data_Satwa_${getTodayDateOnly()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("File CSV MyBestia berhasil diunduh!");
  };

  // Screen Loading Sesi
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Memeriksa sesi akun...
      </div>
    );
  }

  // Screen Login / Register
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white text-center">
            <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
              <PawPrint className="w-6 h-6 text-emerald-200" />
            </div>
            <h1 className="text-xl font-bold">MyBestia</h1>
            <p className="text-xs text-emerald-100/90 mt-1">
              {isRegisterMode
                ? "Buat akun baru untuk koleksi satwamu"
                : "Masuk untuk mengelola catatan satwamu"}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            {isRegisterMode && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Nama Pengguna
                </label>
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                  placeholder="Contoh: Nazran"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              {isRegisterMode ? "Daftar Sekarang" : "Masuk"}
            </button>
            <p className="text-center text-xs text-slate-500 pt-2">
              {isRegisterMode ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
              <button
                type="button"
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                {isRegisterMode ? "Masuk di sini" : "Daftar di sini"}
              </button>
            </p>
          </form>
        </div>

        {/* TOASTS */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`${
                t.type === "error"
                  ? "bg-red-600"
                  : t.type === "info"
                    ? "bg-slate-800"
                    : "bg-emerald-800"
              } text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium pointer-events-auto`}
            >
              {t.type === "error" ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 text-slate-800 font-sans antialiased min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 backdrop-blur-sm p-2.5 rounded-xl border border-white/20 shadow-inner">
                <PawPrint className="w-7 h-7 text-emerald-200" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
                  MyBestia
                  <span className="text-xs font-medium bg-emerald-500/30 text-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    Exotic & Pet Tracker
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/90">
                  Halo,{" "}
                  <span className="font-semibold">
                    {session.user?.user_metadata?.display_name ||
                      session.user?.email}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                onClick={exportToCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor CSV</span>
              </button>
              <button
                onClick={confirmSeedSample}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden md:inline">Muat Contoh</span>
              </button>
              <button
                onClick={() => openFormModal()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white text-emerald-900 hover:bg-emerald-50 shadow-sm transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>Tambah Hewan</span>
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-rose-500/20 hover:bg-rose-500/30 text-white border border-rose-300/30 transition-all cursor-pointer"
                title="Keluar Akun"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Dashboard Statistik */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Koleksi Bestia
              </p>
              <p className="text-3xl font-bold text-slate-800 mt-1">
                {stats.total}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {stats.categoriesCount} kategori aktif
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Makan Hari Ini
              </p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">
                {stats.fedToday}
              </p>
              <p className="text-xs text-emerald-600/80 font-medium mt-1">
                Jadwal pakan terpenuhi
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <Utensils className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Premolt / Puasa / Khusus
              </p>
              <p className="text-3xl font-bold text-amber-600 mt-1">
                {stats.specialStatus}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Butuh pemantauan ekstra
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Substrate &gt; 30 Hari
              </p>
              <p className="text-3xl font-bold text-teal-700 mt-1">
                {stats.substrateDue}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Waktunya cek kebersihan alas
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
              <Sprout className="w-6 h-6" />
            </div>
          </div>
        </section>

        {/* Control Bar */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama hewan, spesies ilmiah, atau kode kandang..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
              >
                <option value="Semua">Semua Kategori</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/60 ml-auto sm:ml-0">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs">Kartu</span>
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`p-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === "table"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <List className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs">Tabel</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Data Display */}
        <section>
          {loading ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-slate-500 text-sm">
              Memuat data dari Supabase...
            </div>
          ) : filteredAnimals.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <SearchX className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">
                Tidak ada data hewan ditemukan
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
                Coba ubah filter pencarian, muat data contoh dari tombol di
                atas, atau tambahkan hewan baru ke dalam MyBestia.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterCategory("Semua");
                    setFilterStatus("Semua");
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-xl cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Filter</span>
                </button>
                <button
                  onClick={() => openFormModal()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Hewan Baru</span>
                </button>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAnimals.map((animal) => {
                const fedInfo = getRelativeTimeInfo(animal.lastFed, "feed");
                const subInfo = getRelativeTimeInfo(
                  animal.lastSubstrateChange,
                  "substrate",
                );
                const isMoltCat = MOLT_CATEGORIES.includes(animal.category);
                const moltInfo = isMoltCat
                  ? getRelativeTimeInfo(
                      animal.lastMolted,
                      "molt",
                      animal.category,
                    )
                  : null;
                return (
                  <div
                    key={animal.id}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-emerald-300/80 transition-all flex flex-col justify-between overflow-hidden group"
                  >
                    <div className="p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-xl ${getCategoryColors(animal.category)} flex items-center justify-center shrink-0`}
                          >
                            <CategoryIcon category={animal.category} />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block truncate">
                              {animal.category}
                            </span>
                            <h3 className="text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors truncate">
                              {animal.name}
                            </h3>
                            <p className="text-xs text-slate-500 italic truncate">
                              {animal.species}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={animal.status} />
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <span className="flex items-center gap-1 truncate max-w-[65%]">
                          <Box className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {animal.enclosure || "Tanpa label kandang"}
                          </span>
                        </span>
                        <span className="font-medium text-slate-600 shrink-0">
                          {animal.age || "-"}
                        </span>
                      </div>

                      {/* Box Pakan */}
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                            <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                            Terakhir Makan
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${fedInfo.badgeClass}`}
                          >
                            {fedInfo.label}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {animal.feedQuantity || (
                            <span className="text-slate-400 font-normal italic">
                              Belum ada catatan pakan
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatDateTimeIndo(animal.lastFed)}
                        </p>
                      </div>

                      {/* Box Substrate */}
                      <div className="bg-teal-50/40 border border-teal-100/80 rounded-xl p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1">
                            <Sprout className="w-3.5 h-3.5 text-teal-600" />
                            Ganti Substrate
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${subInfo.badgeClass}`}
                          >
                            {subInfo.label}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 truncate">
                          {animal.substrateType || (
                            <span className="text-slate-400 font-normal italic">
                              Media alas belum dicatat
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {animal.lastSubstrateChange
                            ? formatDateTimeIndo(animal.lastSubstrateChange)
                            : "Belum pernah dicatat"}
                        </p>
                      </div>

                      {/* Box Molting / Shedding (Khusus Tarantula/Arachnid & Reptil) */}
                      {isMoltCat && (
                        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-purple-800 uppercase tracking-wider flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                              {animal.category === "Reptil"
                                ? "Terakhir Shedding"
                                : "Terakhir Molting"}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${moltInfo.badgeClass}`}
                            >
                              {moltInfo.label}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-700 truncate">
                            {animal.moltDetail || (
                              <span className="text-slate-400 font-normal italic">
                                Belum ada catatan{" "}
                                {getMoltTerm(animal.category).toLowerCase()}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {animal.lastMolted
                              ? formatDateTimeIndo(animal.lastMolted)
                              : "Belum pernah dicatat"}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Footer Kartu */}
                    <div className="px-4 py-3 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => openQuickLog(animal, "feed")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Makan</span>
                        </button>
                        <button
                          onClick={() => openQuickLog(animal, "substrate")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Substrate</span>
                        </button>
                        {isMoltCat && (
                          <button
                            onClick={() => openQuickLog(animal, "molt")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200/80 transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>
                              {animal.category === "Reptil" ? "Shed" : "Molt"}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          onClick={() => setDetailAnimalId(animal.id)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                          title="Detail & Riwayat"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openFormModal(animal)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => confirmDelete(animal)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Nama & Spesies</th>
                      <th className="py-3.5 px-4">Kandang & Status</th>
                      <th className="py-3.5 px-4">Terakhir Makan & Pakan</th>
                      <th className="py-3.5 px-4">Ganti Substrate</th>
                      <th className="py-3.5 px-4">Molt / Shedding</th>
                      <th className="py-3.5 px-4 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredAnimals.map((animal) => {
                      const fedInfo = getRelativeTimeInfo(
                        animal.lastFed,
                        "feed",
                      );
                      const subInfo = getRelativeTimeInfo(
                        animal.lastSubstrateChange,
                        "substrate",
                      );
                      const isMoltCat = MOLT_CATEGORIES.includes(
                        animal.category,
                      );
                      const moltInfo = isMoltCat
                        ? getRelativeTimeInfo(
                            animal.lastMolted,
                            "molt",
                            animal.category,
                          )
                        : null;
                      return (
                        <tr key={animal.id} className="hover:bg-slate-50/90">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-lg ${getCategoryColors(animal.category)} flex items-center justify-center shrink-0`}
                              >
                                <CategoryIcon
                                  category={animal.category}
                                  className="w-4 h-4"
                                />
                              </div>
                              <div>
                                <div className="font-bold text-slate-800">
                                  {animal.name}
                                </div>
                                <div className="text-xs text-slate-500 italic max-w-xs truncate">
                                  {animal.species}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="mb-1">
                              <StatusBadge status={animal.status} />
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-[180px]">
                              {animal.enclosure || "-"}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${fedInfo.badgeClass}`}
                            >
                              {fedInfo.label}
                            </span>
                            <div className="text-xs font-medium text-slate-700 mt-1 max-w-xs truncate">
                              {animal.feedQuantity || "-"}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${subInfo.badgeClass}`}
                            >
                              {subInfo.label}
                            </span>
                            <div className="text-xs text-slate-500 mt-1 max-w-[180px] truncate">
                              {animal.substrateType || "-"}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {isMoltCat ? (
                              <>
                                <span
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${moltInfo.badgeClass}`}
                                >
                                  {moltInfo.label}
                                </span>
                                <div className="text-xs text-slate-500 mt-1 max-w-[180px] truncate">
                                  {animal.moltDetail || "-"}
                                </div>
                              </>
                            ) : (
                              <span className="text-xs text-slate-400 italic">
                                —
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => openQuickLog(animal, "feed")}
                                className="px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                              >
                                + Makan
                              </button>
                              <button
                                onClick={() =>
                                  openQuickLog(animal, "substrate")
                                }
                                className="px-2 py-1 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 cursor-pointer"
                              >
                                Substrate
                              </button>
                              {isMoltCat && (
                                <button
                                  onClick={() => openQuickLog(animal, "molt")}
                                  className="px-2 py-1 rounded-lg text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 cursor-pointer"
                                >
                                  {animal.category === "Reptil"
                                    ? "Shed"
                                    : "Molt"}
                                </button>
                              )}
                              <button
                                onClick={() => setDetailAnimalId(animal.id)}
                                className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openFormModal(animal)}
                                className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => confirmDelete(animal)}
                                className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            &copy; 2026{" "}
            <span className="font-semibold text-emerald-700">MyBestia</span> —
            Catatan Harian Pakan, Substrate & Perawatan Satwa.
          </p>
          <p className="flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>Terhubung ke Supabase Cloud</span>
          </p>
        </div>
      </footer>

      {/* MODAL 1: QUICK LOG */}
      {quickLogModal.open && quickLogModal.animal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setQuickLogModal({ ...quickLogModal, open: false })}
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden">
              <div
                className={`${
                  quickLogModal.type === "feed"
                    ? "bg-emerald-700"
                    : quickLogModal.type === "substrate"
                      ? "bg-teal-700"
                      : "bg-purple-700"
                } px-6 py-4 text-white flex items-center justify-between`}
              >
                <div className="flex items-center gap-2.5">
                  {quickLogModal.type === "feed" ? (
                    <Utensils className="w-5 h-5 text-emerald-200" />
                  ) : quickLogModal.type === "substrate" ? (
                    <Sprout className="w-5 h-5 text-teal-200" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-purple-200" />
                  )}
                  <div>
                    <h3 className="text-base font-bold">
                      {quickLogModal.type === "feed"
                        ? "Catat Pemberian Pakan"
                        : quickLogModal.type === "substrate"
                          ? "Catat Ganti Substrate / Alas"
                          : quickLogModal.animal.category === "Reptil"
                            ? "Catat Shedding (Ganti Kulit)"
                            : "Catat Molting (Ganti Eksoskeleton)"}
                    </h3>
                    <p className="text-xs text-white/85">
                      {quickLogModal.animal.name} (
                      {quickLogModal.animal.species})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setQuickLogModal({ ...quickLogModal, open: false })
                  }
                  className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleQuickLogSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tanggal & Waktu *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={quickLogForm.date}
                    onChange={(e) =>
                      setQuickLogForm({ ...quickLogForm, date: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                {quickLogModal.type === "feed" ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Jumlah & Jenis Pakan *
                    </label>
                    <input
                      type="text"
                      required
                      value={quickLogForm.detail}
                      onChange={(e) =>
                        setQuickLogForm({
                          ...quickLogForm,
                          detail: e.target.value,
                        })
                      }
                      placeholder="Contoh: 2 ekor ulat hongkong"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[
                        "2 ekor ulat hongkong",
                        "1 ekor kecoa dubia",
                        "3 ekor jangkrik",
                        "1 porsi wet food",
                      ].map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() =>
                            setQuickLogForm({ ...quickLogForm, detail: sug })
                          }
                          className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 cursor-pointer"
                        >
                          + {sug}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : quickLogModal.type === "substrate" ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Jenis Media / Substrate Baru *
                    </label>
                    <input
                      type="text"
                      required
                      value={quickLogForm.detail}
                      onChange={(e) =>
                        setQuickLogForm({
                          ...quickLogForm,
                          detail: e.target.value,
                        })
                      }
                      placeholder="Contoh: Cocopeat lembap, Tanah humus + daun kering"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        {quickLogModal.animal.category === "Reptil"
                          ? "Kondisi Hasil Shedding *"
                          : "Kondisi Hasil Molting *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={quickLogForm.detail}
                        onChange={(e) =>
                          setQuickLogForm({
                            ...quickLogForm,
                            detail: e.target.value,
                          })
                        }
                        placeholder={
                          quickLogModal.animal.category === "Reptil"
                            ? "Contoh: Shedding utuh & bersih"
                            : "Contoh: Molt sukses, exuvium utuh"
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {(quickLogModal.animal.category === "Reptil"
                          ? [
                              "Shedding utuh / lengkap",
                              "Shedding dibantu rendam air hangat",
                              "Sisa shed di ujung jari / ekor",
                            ]
                          : [
                              "Molt sukses, exuvium utuh",
                              "Molt di dalam liang / web",
                              "Teridentifikasi Betina (Female)",
                              "Teridentifikasi Jantan (Male)",
                            ]
                        ).map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() =>
                              setQuickLogForm({ ...quickLogForm, detail: sug })
                            }
                            className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-600 cursor-pointer"
                          >
                            + {sug}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Perbarui Ukuran / Usia Setelahnya (Opsional)
                      </label>
                      <input
                        type="text"
                        value={quickLogForm.newSize}
                        onChange={(e) =>
                          setQuickLogForm({
                            ...quickLogForm,
                            newSize: e.target.value,
                          })
                        }
                        placeholder={
                          quickLogModal.animal.category === "Reptil"
                            ? "Contoh: 15 cm"
                            : "Contoh: Juvenile (~8 cm DLS)"
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>

                    {quickLogModal.animal.status === "Premolt / Shedding" && (
                      <label className="flex items-center gap-2 text-xs text-slate-700 bg-purple-50/70 p-3 rounded-xl border border-purple-100 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={quickLogForm.setHealthy}
                          onChange={(e) =>
                            setQuickLogForm({
                              ...quickLogForm,
                              setHealthy: e.target.checked,
                            })
                          }
                          className="rounded text-purple-600"
                        />
                        <span>
                          Ubah status hewan dari{" "}
                          <strong>Premolt / Shedding</strong> kembali menjadi{" "}
                          <strong>Sehat</strong>
                        </span>
                      </label>
                    )}
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={quickLogForm.note}
                    onChange={(e) =>
                      setQuickLogForm({ ...quickLogForm, note: e.target.value })
                    }
                    placeholder={
                      quickLogModal.type === "molt"
                        ? quickLogModal.animal.category === "Reptil"
                          ? "Contoh: Nafsu makan langsung kembali normal..."
                          : "Contoh: Puasa pakan 7-10 hari sampai taring mengeras..."
                        : "Contoh: Lahap dimakan, sekalian misting..."
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setQuickLogModal({ ...quickLogModal, open: false })
                    }
                    className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer ${
                      quickLogModal.type === "feed"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : quickLogModal.type === "substrate"
                          ? "bg-teal-600 hover:bg-teal-700"
                          : "bg-purple-600 hover:bg-purple-700"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>Simpan Catatan</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: FORM TAMBAH / EDIT HEWAN */}
      {formModal.open && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setFormModal({ open: false, editId: null })}
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-200 overflow-hidden">
              <div className="bg-emerald-800 px-6 py-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FilePlus2 className="w-5 h-5 text-emerald-200" />
                  <h3 className="text-lg font-semibold">
                    {formModal.editId
                      ? `Edit Profil: ${animalForm.name}`
                      : "Tambah Hewan Baru ke MyBestia"}
                  </h3>
                </div>
                <button
                  onClick={() => setFormModal({ open: false, editId: null })}
                  className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleFormSubmit}
                className="p-6 space-y-4 max-h-[85vh] overflow-y-auto"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Nama Panggilan *
                    </label>
                    <input
                      type="text"
                      required
                      value={animalForm.name}
                      onChange={(e) =>
                        setAnimalForm({ ...animalForm, name: e.target.value })
                      }
                      placeholder="Contoh: Chaco, Leo, Mochi"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Kategori *
                    </label>
                    <select
                      value={animalForm.category}
                      onChange={(e) =>
                        setAnimalForm({
                          ...animalForm,
                          category: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Spesies / Nama Ilmiah *
                    </label>
                    <input
                      type="text"
                      required
                      value={animalForm.species}
                      onChange={(e) =>
                        setAnimalForm({
                          ...animalForm,
                          species: e.target.value,
                        })
                      }
                      placeholder="Contoh: Grammostola pulchripes"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Label Kandang
                    </label>
                    <input
                      type="text"
                      value={animalForm.enclosure}
                      onChange={(e) =>
                        setAnimalForm({
                          ...animalForm,
                          enclosure: e.target.value,
                        })
                      }
                      placeholder="Contoh: Rak A1 • Terarium 20x20"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Usia / Ukuran
                    </label>
                    <input
                      type="text"
                      value={animalForm.age}
                      onChange={(e) =>
                        setAnimalForm({ ...animalForm, age: e.target.value })
                      }
                      placeholder="Contoh: 8 cm DLS"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Kelamin
                    </label>
                    <select
                      value={animalForm.gender}
                      onChange={(e) =>
                        setAnimalForm({ ...animalForm, gender: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      <option value="Unsexed">Unsexed</option>
                      <option value="Jantan (Male)">Jantan (Male)</option>
                      <option value="Betina (Female)">Betina (Female)</option>
                      <option value="Koloni">Koloni</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                      Status Kondisi
                    </label>
                    <select
                      value={animalForm.status}
                      onChange={(e) =>
                        setAnimalForm({ ...animalForm, status: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-4 space-y-4">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                    <span>Data Pakan & Substrate Terakhir</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Terakhir Kali Makan
                      </label>
                      <input
                        type="datetime-local"
                        value={animalForm.lastFed}
                        onChange={(e) =>
                          setAnimalForm({
                            ...animalForm,
                            lastFed: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Jenis & Jumlah Pakan
                      </label>
                      <input
                        type="text"
                        value={animalForm.feedQuantity}
                        onChange={(e) =>
                          setAnimalForm({
                            ...animalForm,
                            feedQuantity: e.target.value,
                          })
                        }
                        placeholder="Contoh: 3 ekor ulat hongkong"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tanggal Ganti Substrate
                      </label>
                      <input
                        type="date"
                        value={animalForm.lastSubstrateChange}
                        onChange={(e) =>
                          setAnimalForm({
                            ...animalForm,
                            lastSubstrateChange: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Jenis Substrate / Alas
                      </label>
                      <input
                        type="text"
                        value={animalForm.substrateType}
                        onChange={(e) =>
                          setAnimalForm({
                            ...animalForm,
                            substrateType: e.target.value,
                          })
                        }
                        placeholder="Contoh: Cocopeat, Tanah Humus"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Molting / Shedding khusus kategori Tarantula/Arachnid & Reptil */}
                {MOLT_CATEGORIES.includes(animalForm.category) && (
                  <div className="bg-purple-50/60 border border-purple-200/70 rounded-xl p-4 space-y-4">
                    <h4 className="text-xs font-bold text-purple-900 uppercase flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <span>
                        Data{" "}
                        {animalForm.category === "Reptil"
                          ? "Shedding (Ganti Kulit)"
                          : "Molting (Ganti Eksoskeleton)"}{" "}
                        Terakhir
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tanggal Terakhir{" "}
                          {animalForm.category === "Reptil"
                            ? "Shedding"
                            : "Molting"}
                        </label>
                        <input
                          type="date"
                          value={animalForm.lastMolted}
                          onChange={(e) =>
                            setAnimalForm({
                              ...animalForm,
                              lastMolted: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Keterangan Hasil
                        </label>
                        <input
                          type="text"
                          value={animalForm.moltDetail}
                          onChange={(e) =>
                            setAnimalForm({
                              ...animalForm,
                              moltDetail: e.target.value,
                            })
                          }
                          placeholder={
                            animalForm.category === "Reptil"
                              ? "Contoh: Shedding utuh / lengkap"
                              : "Contoh: Molt sukses, exuvium utuh"
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                    Catatan Perawatan
                  </label>
                  <textarea
                    rows={2}
                    value={animalForm.notes}
                    onChange={(e) =>
                      setAnimalForm({ ...animalForm, notes: e.target.value })
                    }
                    placeholder="Contoh: Misting 2x seminggu, kelembapan dijaga 75%..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setFormModal({ open: false, editId: null })}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Data Bestia</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DETAIL HEWAN & RIWAYAT LOG */}
      {activeDetailAnimal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setDetailAnimalId(null)}
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-200 overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-800 to-teal-700 px-6 py-5 text-white flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center border border-white/25">
                    <CategoryIcon
                      category={activeDetailAnimal.category}
                      className="w-6 h-6 text-white"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-medium bg-white/20 px-2.5 py-0.5 rounded-full">
                        {activeDetailAnimal.category}
                      </span>
                      <span className="text-xs font-medium bg-emerald-950/40 text-emerald-100 px-2.5 py-0.5 rounded-full border border-white/15">
                        {activeDetailAnimal.enclosure || "Tanpa label kandang"}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold">
                      {activeDetailAnimal.name}
                    </h3>
                    <p className="text-sm text-emerald-100 italic">
                      {activeDetailAnimal.species}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDetailAnimalId(null)}
                  className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase">
                      Status:
                    </span>
                    <StatusBadge status={activeDetailAnimal.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => openQuickLog(activeDetailAnimal, "feed")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>+ Catat Makan</span>
                    </button>
                    <button
                      onClick={() =>
                        openQuickLog(activeDetailAnimal, "substrate")
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                    >
                      <Sprout className="w-3.5 h-3.5" />
                      <span>Ganti Substrate</span>
                    </button>
                    {MOLT_CATEGORIES.includes(activeDetailAnimal.category) && (
                      <button
                        onClick={() => openQuickLog(activeDetailAnimal, "molt")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          + Catat{" "}
                          {activeDetailAnimal.category === "Reptil"
                            ? "Shedding"
                            : "Molting"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    MOLT_CATEGORIES.includes(activeDetailAnimal.category)
                      ? "sm:grid-cols-3"
                      : "sm:grid-cols-2"
                  } gap-3.5`}
                >
                  <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                        <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                        Terakhir Makan
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getRelativeTimeInfo(activeDetailAnimal.lastFed, "feed").badgeClass}`}
                      >
                        {
                          getRelativeTimeInfo(
                            activeDetailAnimal.lastFed,
                            "feed",
                          ).label
                        }
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-1">
                      {formatDateTimeIndo(activeDetailAnimal.lastFed)}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      {activeDetailAnimal.feedQuantity ||
                        "Belum ada catatan pakan"}
                    </p>
                  </div>

                  <div className="bg-teal-50/60 border border-teal-200/70 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-teal-800 uppercase flex items-center gap-1.5">
                        <Sprout className="w-3.5 h-3.5 text-teal-600" />
                        Ganti Substrate
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getRelativeTimeInfo(activeDetailAnimal.lastSubstrateChange, "substrate").badgeClass}`}
                      >
                        {
                          getRelativeTimeInfo(
                            activeDetailAnimal.lastSubstrateChange,
                            "substrate",
                          ).label
                        }
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-1">
                      {activeDetailAnimal.lastSubstrateChange
                        ? formatDateTimeIndo(
                            activeDetailAnimal.lastSubstrateChange,
                          )
                        : "Belum pernah dicatat"}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      {activeDetailAnimal.substrateType ||
                        "Media alas belum dicatat"}
                    </p>
                  </div>

                  {MOLT_CATEGORIES.includes(activeDetailAnimal.category) && (
                    <div className="bg-purple-50/60 border border-purple-200/70 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-purple-800 uppercase flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                          {activeDetailAnimal.category === "Reptil"
                            ? "Shedding"
                            : "Molting"}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                            getRelativeTimeInfo(
                              activeDetailAnimal.lastMolted,
                              "molt",
                              activeDetailAnimal.category,
                            ).badgeClass
                          }`}
                        >
                          {
                            getRelativeTimeInfo(
                              activeDetailAnimal.lastMolted,
                              "molt",
                              activeDetailAnimal.category,
                            ).label
                          }
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-1">
                        {activeDetailAnimal.lastMolted
                          ? formatDateTimeIndo(activeDetailAnimal.lastMolted)
                          : "Belum pernah dicatat"}
                      </p>
                      <p className="text-sm font-bold text-slate-800">
                        {activeDetailAnimal.moltDetail ||
                          "Belum ada keterangan"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[11px] text-slate-400">Usia / Ukuran</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {activeDetailAnimal.age || "-"}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <p className="text-[11px] text-slate-400">Jenis Kelamin</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {activeDetailAnimal.gender || "-"}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Catatan Khusus</span>
                  </h4>
                  <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 text-sm text-slate-700">
                    {activeDetailAnimal.notes || "Tidak ada catatan khusus."}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Riwayat Aktivitas Pakan, Substrate & Molt</span>
                    </h4>
                    <span className="text-xs text-slate-400">
                      {activeDetailAnimal.history?.length || 0} catatan
                    </span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {!activeDetailAnimal.history ||
                    activeDetailAnimal.history.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-4 text-center bg-slate-50 rounded-xl">
                        Belum ada riwayat aktivitas tercatat.
                      </p>
                    ) : (
                      activeDetailAnimal.history.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                        >
                          <div
                            className={`w-7 h-7 rounded-lg ${
                              log.type === "feed"
                                ? "bg-emerald-100 text-emerald-700"
                                : log.type === "substrate"
                                  ? "bg-teal-100 text-teal-700"
                                  : "bg-purple-100 text-purple-700"
                            } flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            {log.type === "feed" ? (
                              <Utensils className="w-3.5 h-3.5" />
                            ) : log.type === "substrate" ? (
                              <Sprout className="w-3.5 h-3.5" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold ${
                                  log.type === "feed"
                                    ? "text-emerald-800"
                                    : log.type === "substrate"
                                      ? "text-teal-800"
                                      : "text-purple-800"
                                }`}
                              >
                                {log.type === "feed"
                                  ? "Pemberian Pakan"
                                  : log.type === "substrate"
                                    ? "Ganti Substrate"
                                    : activeDetailAnimal.category === "Reptil"
                                      ? "Shedding (Ganti Kulit)"
                                      : "Molting (Ganti Eksoskeleton)"}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {formatDateTimeIndo(log.date)}
                              </span>
                            </div>
                            <p className="font-semibold text-slate-800 mt-0.5">
                              {log.detail}
                            </p>
                            {log.note && (
                              <p className="text-slate-500 mt-0.5">
                                {log.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-100">
                  <button
                    onClick={() => {
                      const target = activeDetailAnimal;
                      setDetailAnimalId(null);
                      openFormModal(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/60 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                    <span>Edit Profil</span>
                  </button>
                  <button
                    onClick={() => setDetailAnimalId(null)}
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: KONFIRMASI */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setConfirmModal({ ...confirmModal, open: false })}
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {confirmModal.title}
              </h3>
              <p className="text-sm text-slate-500 mt-2 mb-6">
                {confirmModal.message}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setConfirmModal({ ...confirmModal, open: false })
                  }
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer ${
                    confirmModal.variant === "emerald"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {confirmModal.confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOASTS */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${
              t.type === "error"
                ? "bg-red-600"
                : t.type === "info"
                  ? "bg-slate-800"
                  : "bg-emerald-800"
            } text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium pointer-events-auto`}
          >
            {t.type === "error" ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}