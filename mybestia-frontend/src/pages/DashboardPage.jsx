import { useCallback, useEffect, useMemo, useState } from "react";
import { PlusCircle, SearchX, RefreshCw, Bell } from "lucide-react";
import {
  fetchAnimals,
  fetchEnclosures,
  fetchSchedules,
  fetchReminderStates,
  fetchCoverUrls,
  setAnimalArchived,
  updateProfile,
} from "../services/bestiaService";
import { buildReminders } from "../utils/dateHelpers";
import { navigate } from "../utils/router";
import { FilterBar } from "../components/dashboard/FilterBar";
import { AnimalCard } from "../components/dashboard/AnimalCard";
import { AnimalTable } from "../components/dashboard/AnimalTable";
import { AnimalFormModal } from "../components/animals/AnimalFormModal";
import { QuickLogModal } from "../components/animals/QuickLogModal";
import { AnimalDetailModal } from "../components/animals/AnimalDetailModal";
import { useConfirm } from "../components/common/useConfirm";
import { btnPrimary, btnSecondary } from "../components/common/ui";

export const DashboardPage = ({ profile, onProfileChange, showToast }) => {
  const [animals, setAnimals] = useState([]);
  const [enclosures, setEnclosures] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterEnclosure, setFilterEnclosure] = useState("Semua");
  const [viewMode, setViewMode] = useState(profile.preferred_view || "grid");

  const [formModal, setFormModal] = useState({ open: false, animal: null });
  const [quickLog, setQuickLog] = useState({ open: false, animal: null, type: "feeding" });
  const [detailId, setDetailId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [animalRows, enclosureRows, scheduleRows, stateRows] =
        await Promise.all([
          fetchAnimals(),
          fetchEnclosures(),
          fetchSchedules(),
          fetchReminderStates(),
        ]);
      const covers = await fetchCoverUrls(animalRows.map((a) => a.id));
      setAnimals(
        animalRows.map((a) => ({ ...a, coverUrl: covers[a.id] || "" })),
      );
      setEnclosures(enclosureRows);
      setSchedules(scheduleRows);
      setStates(stateRows);
    } catch (err) {
      setError("Koneksi bermasalah. Data terakhir tetap ditampilkan.");
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const schedulesByAnimal = useMemo(() => {
    const map = new Map();
    for (const s of schedules) {
      map.set(`${s.animal_id}:${s.task_type_code}`, s);
    }
    return map;
  }, [schedules]);

  const reminders = useMemo(
    () => buildReminders(animals, schedules, states, profile.timezone),
    [animals, schedules, states, profile.timezone],
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return animals.filter((a) => {
      const matchSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.species.toLowerCase().includes(q) ||
        (a.enclosure_label || "").toLowerCase().includes(q);
      const matchCat =
        filterCategory === "Semua" || a.category_code === filterCategory;
      const matchStat =
        filterStatus === "Semua" || a.status_code === filterStatus;
      const matchEnc =
        filterEnclosure === "Semua" ||
        String(a.enclosure_id) === String(filterEnclosure);
      return matchSearch && matchCat && matchStat && matchEnc;
    });
  }, [animals, search, filterCategory, filterStatus, filterEnclosure]);

  const changeView = (mode) => {
    setViewMode(mode);
    if (mode !== profile.preferred_view) {
      updateProfile({ preferred_view: mode })
        .then(onProfileChange)
        .catch(() => {});
    }
  };

  const archiveAnimal = async (animal) => {
    const ok = await confirm({
      title: "Arsipkan hewan?",
      message: `"${animal.name}" akan hilang dari daftar aktif. Semua riwayat tetap tersimpan dan bisa dipulihkan dari halaman Arsip.`,
      confirmText: "Ya, arsipkan",
      variant: "emerald",
    });
    if (!ok) return;
    try {
      await setAnimalArchived(animal.id, true);
      showToast(`"${animal.name}" diarsipkan.`, "info");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
            Koleksi Satwa
          </h1>
          <p className="text-sm text-slate-500">
            {animals.length} hewan aktif · {enclosures.length} kandang
          </p>
        </div>
        <button
          className={btnPrimary}
          onClick={() => setFormModal({ open: true, animal: null })}
        >
          <PlusCircle className="w-4 h-4" /> Tambah Hewan
        </button>
      </div>

      {reminders.length > 0 && (
        <button
          onClick={() => navigate("/pengingat")}
          className="w-full text-left bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-3 hover:bg-amber-100 transition-colors cursor-pointer"
        >
          <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-amber-900">
              {reminders.length} tugas perawatan jatuh tempo
            </span>
            <span className="block text-xs text-amber-700 truncate">
              {reminders
                .slice(0, 3)
                .map((r) => r.animal.name)
                .join(", ")}
              {reminders.length > 3 ? ", dll." : ""}
            </span>
          </span>
          <span className="ml-auto text-xs font-semibold text-amber-800 shrink-0">
            Lihat →
          </span>
        </button>
      )}

      <FilterBar
        searchQuery={search}
        setSearchQuery={setSearch}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        filterEnclosure={filterEnclosure}
        setFilterEnclosure={setFilterEnclosure}
        enclosures={enclosures}
        viewMode={viewMode}
        setViewMode={changeView}
      />

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button className={btnSecondary} onClick={load}>
            <RefreshCw className="w-4 h-4" /> Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-slate-500 text-sm">
          Memuat koleksi...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">
            {animals.length === 0
              ? "Belum ada hewan di koleksimu"
              : "Tidak ada hewan yang cocok"}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            {animals.length === 0
              ? "Tambahkan hewan pertamamu, lalu catat pakan dan perawatannya di sini."
              : "Ubah kata kunci atau filter untuk menemukan hewan lain."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {animals.length > 0 && (
              <button
                className={btnSecondary}
                onClick={() => {
                  setSearch("");
                  setFilterCategory("Semua");
                  setFilterStatus("Semua");
                  setFilterEnclosure("Semua");
                }}
              >
                <RefreshCw className="w-4 h-4" /> Reset filter
              </button>
            )}
            <button
              className={btnPrimary}
              onClick={() => setFormModal({ open: true, animal: null })}
            >
              <PlusCircle className="w-4 h-4" /> Tambah hewan
            </button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-5 px-2 md:px-0">
          {filtered.map((animal) => (
            <AnimalCard
              key={animal.id}
              animal={animal}
              timezone={profile.timezone}
              schedulesByAnimal={schedulesByAnimal}
              onQuickLog={(a, type) => setQuickLog({ open: true, animal: a, type })}
              onViewDetail={setDetailId}
              onEdit={(a) => setFormModal({ open: true, animal: a })}
              onArchive={archiveAnimal}
            />
          ))}
        </div>
      ) : (
        <AnimalTable
          animals={filtered}
          timezone={profile.timezone}
          schedulesByAnimal={schedulesByAnimal}
          onQuickLog={(a, type) => setQuickLog({ open: true, animal: a, type })}
          onViewDetail={setDetailId}
          onEdit={(a) => setFormModal({ open: true, animal: a })}
          onArchive={archiveAnimal}
        />
      )}

      <AnimalFormModal
        open={formModal.open}
        animal={formModal.animal}
        enclosures={enclosures}
        onClose={() => setFormModal({ open: false, animal: null })}
        onSaved={load}
        showToast={showToast}
      />

      <QuickLogModal
        open={quickLog.open}
        animal={quickLog.animal}
        type={quickLog.type}
        enclosures={enclosures}
        onClose={() => setQuickLog({ open: false, animal: null, type: "feeding" })}
        onSaved={load}
        showToast={showToast}
      />

      <AnimalDetailModal
        open={!!detailId}
        animalId={detailId}
        timezone={profile.timezone}
        onClose={() => setDetailId(null)}
        onChanged={load}
        onEdit={(a) => {
          setDetailId(null);
          setFormModal({ open: true, animal: a });
        }}
        showToast={showToast}
      />

      {dialog}
    </div>
  );
};
