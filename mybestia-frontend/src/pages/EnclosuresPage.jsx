import { useCallback, useEffect, useState } from "react";
import { Boxes } from "lucide-react";
import {
  fetchAnimals,
  fetchEnclosures,
  saveEnclosure,
  setEnclosureArchived,
} from "../services/bestiaService";
import { useLookups } from "../context/LookupsContext";
import { EnclosuresSection } from "../components/dashboard/EnclosuresSection";
import { useConfirm } from "../components/common/useConfirm";

export const EnclosuresPage = ({ showToast }) => {
  const lookups = useLookups();
  const [enclosures, setEnclosures] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { confirm, dialog } = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [encRows, animalRows] = await Promise.all([
        fetchEnclosures(),
        fetchAnimals(),
      ]);
      setEnclosures(encRows);
      setAnimals(animalRows);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (payload) => {
    try {
      await saveEnclosure(payload);
      showToast(payload.id ? "Kandang diperbarui." : "Kandang ditambahkan.");
      await load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleArchive = async (enc) => {
    const ok = await confirm({
      title: "Arsipkan kandang?",
      message: `"${enc.code_or_label}" akan hilang dari daftar aktif. Hewan di dalamnya tetap tersimpan dan bisa dipindahkan kapan saja.`,
      confirmText: "Ya, arsipkan",
      variant: "emerald",
    });
    if (!ok) return;
    try {
      await setEnclosureArchived(enc.id, true);
      showToast("Kandang diarsipkan.", "info");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Boxes className="w-6 h-6 text-emerald-600" /> Kandang
        </h1>
        <p className="text-sm text-slate-500">
          Kelola enclosure dan lihat hewan yang menempatinya.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-sm text-slate-500">
          Memuat kandang...
        </div>
      ) : (
        <EnclosuresSection
          enclosures={enclosures}
          animals={animals}
          lookups={lookups}
          onSave={handleSave}
          onArchive={handleArchive}
        />
      )}
      {dialog}
    </div>
  );
};
