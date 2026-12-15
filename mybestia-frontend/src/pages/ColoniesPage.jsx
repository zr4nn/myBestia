import { useCallback, useEffect, useState } from "react";
import { Bug } from "lucide-react";
import {
  fetchFeederColonies,
  saveFeederColony,
  setFeederColonyArchived,
} from "../services/bestiaService";
import { useLookups } from "../context/LookupsContext";
import { ColoniesSection } from "../components/dashboard/ColoniesSection";
import { useConfirm } from "../components/common/useConfirm";

export const ColoniesPage = ({ showToast }) => {
  const lookups = useLookups();
  const [colonies, setColonies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { confirm, dialog } = useConfirm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setColonies(await fetchFeederColonies());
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
      await saveFeederColony(payload);
      showToast(payload.id ? "Kultur diperbarui." : "Kultur ditambahkan.");
      await load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleArchive = async (colony) => {
    const ok = await confirm({
      title: "Arsipkan kultur?",
      message: `"${colony.culture_name}" akan hilang dari daftar aktif. Bisa dipulihkan dari halaman Arsip.`,
      confirmText: "Ya, arsipkan",
      variant: "emerald",
    });
    if (!ok) return;
    try {
      await setFeederColonyArchived(colony.id, true);
      showToast("Kultur diarsipkan.", "info");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bug className="w-6 h-6 text-emerald-600" /> Kultur Pakan
        </h1>
        <p className="text-sm text-slate-500">
          Catat feeder colony dan clean-up crew beserta statusnya.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center text-sm text-slate-500">
          Memuat kultur...
        </div>
      ) : (
        <ColoniesSection
          colonies={colonies}
          lookups={lookups}
          onSave={handleSave}
          onArchive={handleArchive}
        />
      )}
      {dialog}
    </div>
  );
};
