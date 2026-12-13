import { useState, useEffect, useMemo } from "react";
import { SearchX, RefreshCw, Plus } from "lucide-react";
import { supabase } from "./api/supabase";
import {
  MOLT_CATEGORIES,
  getMoltTerm,
  buildSampleAnimals,
} from "./constants/bestia";
import {
  getCurrentLocalDateTimeInput,
  getTodayDateOnly,
  getDaysDiff,
  buildAnimalsCsv,
} from "./utils/dateHelpers";
import { ToastContainer } from "./components/common/ToastContainer";
import { AuthScreen } from "./components/auth/AuthScreen";
import { Header } from "./components/dashboard/Header";
import { StatsSection } from "./components/dashboard/StatsSection";
import { FilterBar } from "./components/dashboard/FilterBar";
import { AnimalCard } from "./components/dashboard/AnimalCard";
import { AnimalTable } from "./components/dashboard/AnimalTable";
import { Footer } from "./components/dashboard/Footer";
import { QuickLogModal } from "./components/modals/QuickLogModal";
import { AnimalFormModal } from "./components/modals/AnimalFormModal";
import { AnimalDetailModal } from "./components/modals/AnimalDetailModal";
import { ConfirmModal } from "./components/modals/ConfirmModal";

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

  // Modals State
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

  const [detailAnimalId, setDetailAnimalId] = useState(null);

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
    }, 3500);
  };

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

  const fetchAnimals = async (currentUserId = session?.user?.id) => {
    if (!currentUserId) {
      setAnimals([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("animals")
        .select("*, care_logs(*)")
        .eq("user_id", currentUserId)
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
      showToast(
        err?.message
          ? `Gagal mengambil data: ${err.message}`
          : "Gagal mengambil data dari Supabase!",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      fetchAnimals(session.user.id);
    } else {
      setAnimals([]);
      setLoading(false);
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
            data: { display_name: authForm.name.trim() },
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
        .eq("id", animal.id)
        .eq("user_id", session.user.id);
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
      showToast(
        err?.message
          ? `Gagal menyimpan log: ${err.message}`
          : "Gagal menyimpan log perawatan",
        "error",
      );
    }
  };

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
      user_id: session.user.id,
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
          .eq("id", formModal.editId)
          .eq("user_id", session.user.id);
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
      showToast(
        err?.message
          ? `Gagal menyimpan data: ${err.message}`
          : "Gagal menyimpan data hewan",
        "error",
      );
    }
  };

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
            .eq("id", animal.id)
            .eq("user_id", session.user.id);
          if (error) throw error;
          showToast(`Data "${animal.name}" telah dihapus.`, "info");
          setConfirmModal((prev) => ({ ...prev, open: false }));
          if (detailAnimalId === animal.id) setDetailAnimalId(null);
          await fetchAnimals();
        } catch (err) {
          console.error(err);
          showToast(
            err?.message
              ? `Gagal menghapus data: ${err.message}`
              : "Gagal menghapus data hewan",
            "error",
          );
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
          const { error: delErr } = await supabase
            .from("animals")
            .delete()
            .eq("user_id", session.user.id);
          if (delErr) throw delErr;

          const samples = buildSampleAnimals(session.user.id);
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
            const { error: logInsErr } = await supabase
              .from("care_logs")
              .insert(logsToInsert);
            if (logInsErr) throw logInsErr;
          }

          setSearchQuery("");
          setFilterCategory("Semua");
          setFilterStatus("Semua");
          setConfirmModal((prev) => ({ ...prev, open: false }));
          showToast("Data contoh MyBestia berhasil dimuat ke Supabase!");
          await fetchAnimals();
        } catch (err) {
          console.error(err);
          showToast(
            err?.message
              ? `Gagal memuat contoh: ${err.message}`
              : "Gagal memuat data contoh",
            "error",
          );
        }
      },
    });
  };

  const exportToCSV = () => {
    if (animals.length === 0) {
      showToast("Tidak ada data untuk diekspor.", "error");
      return;
    }
    const blob = new Blob([buildAnimalsCsv(animals)], {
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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Memeriksa sesi akun...
      </div>
    );
  }

  if (!session) {
    return (
      <AuthScreen
        isRegisterMode={isRegisterMode}
        setIsRegisterMode={setIsRegisterMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        onSubmit={handleAuthSubmit}
        toasts={toasts}
      />
    );
  }

  return (
    <div className="bg-slate-50 text-slate-800 font-sans antialiased min-h-screen flex flex-col">
      <Header
        userLabel={
          session.user?.user_metadata?.display_name || session.user?.email
        }
        onExportCsv={exportToCSV}
        onSeedSample={confirmSeedSample}
        onAddAnimal={() => openFormModal()}
        onLogout={handleLogout}
      />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <StatsSection stats={stats} />

        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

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
              {filteredAnimals.map((animal) => (
                <AnimalCard
                  key={animal.id}
                  animal={animal}
                  onQuickLog={openQuickLog}
                  onViewDetail={setDetailAnimalId}
                  onEdit={openFormModal}
                  onDelete={confirmDelete}
                />
              ))}
            </div>
          ) : (
            <AnimalTable
              animals={filteredAnimals}
              onQuickLog={openQuickLog}
              onViewDetail={setDetailAnimalId}
              onEdit={openFormModal}
              onDelete={confirmDelete}
            />
          )}
        </section>
      </main>

      <Footer />

      <QuickLogModal
        modal={quickLogModal}
        form={quickLogForm}
        setForm={setQuickLogForm}
        onClose={() => setQuickLogModal({ ...quickLogModal, open: false })}
        onSubmit={handleQuickLogSubmit}
      />

      <AnimalFormModal
        modal={formModal}
        form={animalForm}
        setForm={setAnimalForm}
        onClose={() => setFormModal({ open: false, editId: null })}
        onSubmit={handleFormSubmit}
      />

      <AnimalDetailModal
        animal={activeDetailAnimal}
        onClose={() => setDetailAnimalId(null)}
        onQuickLog={openQuickLog}
        onEdit={openFormModal}
      />

      <ConfirmModal
        modal={confirmModal}
        onClose={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}