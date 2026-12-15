import { useCallback, useEffect, useState } from "react";
import { Archive, ArchiveRestore, Eye, Boxes, Bug } from "lucide-react";
import {
  fetchAnimals,
  fetchEnclosures,
  fetchFeederColonies,
  setAnimalArchived,
  setEnclosureArchived,
  setFeederColonyArchived,
} from "../services/bestiaService";
import { useLookups, labelOf } from "../context/LookupsContext";
import { AnimalDetailModal } from "../components/animals/AnimalDetailModal";
import { useConfirm } from "../components/common/useConfirm";
import { btnSecondary } from "../components/common/ui";
import { navigate } from "../utils/router";

export const ArchivePage = ({ profile, showToast }) => {
  const lookups = useLookups();
  const [animals, setAnimals] = useState([]);
  const [enclosures, setEnclosures] = useState([]);
  const [colonies, setColonies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [animalRows, enclosureRows, colonyRows] = await Promise.all([
        fetchAnimals({ archived: true }),
        fetchEnclosures({ archived: true }),
        fetchFeederColonies({ archived: true }),
      ]);
      setAnimals(animalRows);
      setEnclosures(enclosureRows);
      setColonies(colonyRows);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const restoreAnimal = async (animal) => {
    try {
      await setAnimalArchived(animal.id, false);
      showToast(`"${animal.name}" dipulihkan.`);
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const restoreEnclosure = async (enc) => {
    try {
      await setEnclosureArchived(enc.id, false);
      showToast("Kandang dipulihkan.");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const restoreColony = async (colony) => {
    try {
      await setFeederColonyArchived(colony.id, false);
      showToast("Kultur dipulihkan.");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const askRestore = async (item, onRestore, label) => {
    const ok = await confirm({
      title: `Pulihkan ${label}?`,
      message: `"${item.name || item.code_or_label || item.culture_name}" akan kembali ke daftar aktif.`,
      confirmText: "Pulihkan",
      variant: "emerald",
    });
    if (ok) onRestore(item);
  };

  const total = animals.length + enclosures.length + colonies.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Archive className="w-6 h-6 text-emerald-600" /> Arsip
        </h1>
        <p className="text-sm text-slate-500">
          {total} item diarsipkan. Riwayat tetap utuh dan bisa dipulihkan.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-sm text-slate-500">
          Memuat arsip...
        </div>
      ) : total === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center">
          <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Archive className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">Arsip kosong</h3>
          <p className="text-sm text-slate-500 mt-1">
            Hewan, kandang, atau kultur yang kamu arsipkan akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <h2 className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-slate-700">
              Hewan ({animals.length})
            </h2>
            {animals.length === 0 ? (
              <p className="px-5 py-4 text-sm text-slate-400">Tidak ada hewan diarsipkan.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {animals.map((animal) => (
                  <li key={animal.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {animal.name}
                        <span className="ml-2 text-xs font-normal text-slate-400 italic">
                          {animal.species}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {labelOf(lookups.categories, animal.category_code)} ·{" "}
                        {labelOf(lookups.statuses, animal.status_code)}
                      </p>
                    </div>
                    <button className={btnSecondary} onClick={() => setDetailId(animal.id)}>
                      <Eye className="w-4 h-4" /> Buka
                    </button>
                    <button
                      className={btnSecondary}
                      onClick={() => askRestore(animal, restoreAnimal, "hewan")}
                    >
                      <ArchiveRestore className="w-4 h-4" /> Pulihkan
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <h2 className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-slate-700 flex items-center gap-2">
              <Boxes className="w-4 h-4 text-teal-600" /> Kandang ({enclosures.length})
            </h2>
            {enclosures.length === 0 ? (
              <p className="px-5 py-4 text-sm text-slate-400">Tidak ada kandang diarsipkan.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {enclosures.map((enc) => (
                  <li key={enc.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {enc.code_or_label}
                      </p>
                      <p className="text-xs text-slate-500">
                        {enc.location_zone || "-"} · {enc.dimensions || "-"}
                      </p>
                    </div>
                    <button
                      className={btnSecondary}
                      onClick={() => askRestore(enc, restoreEnclosure, "kandang")}
                    >
                      <ArchiveRestore className="w-4 h-4" /> Pulihkan
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <h2 className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-slate-700 flex items-center gap-2">
              <Bug className="w-4 h-4 text-emerald-600" /> Kultur pakan ({colonies.length})
            </h2>
            {colonies.length === 0 ? (
              <p className="px-5 py-4 text-sm text-slate-400">Tidak ada kultur diarsipkan.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {colonies.map((colony) => (
                  <li key={colony.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {colony.culture_name}
                      </p>
                      <p className="text-xs text-slate-500">{colony.organism}</p>
                    </div>
                    <button
                      className={btnSecondary}
                      onClick={() => askRestore(colony, restoreColony, "kultur")}
                    >
                      <ArchiveRestore className="w-4 h-4" /> Pulihkan
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <button
        onClick={() => navigate("/")}
        className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
      >
        ← Kembali ke koleksi
      </button>

      <AnimalDetailModal
        open={!!detailId}
        animalId={detailId}
        archived
        timezone={profile.timezone}
        onClose={() => setDetailId(null)}
        onChanged={load}
        onEdit={() => {}}
        showToast={showToast}
      />
      {dialog}
    </div>
  );
};
