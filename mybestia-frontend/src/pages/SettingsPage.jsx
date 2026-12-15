import { useState } from "react";
import { Save, Download, Trash2, UserCog, ShieldAlert } from "lucide-react";
import { updateProfile, fetchAllForExport, deleteAccount } from "../services/bestiaService";
import { TIMEZONES, CATEGORY_META } from "../constants/bestia";
import {
  inputCls,
  selectCls,
  btnPrimary,
  btnSecondary,
  btnDanger,
} from "../components/common/ui";
import { useConfirm } from "../components/common/useConfirm";
import { animalsToCsv, downloadFile, getTodayDateOnly } from "../utils/dateHelpers";
import { navigate } from "../utils/router";

const detectTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta";
  } catch {
    return "Asia/Jakarta";
  }
};

export const SettingsPage = ({ profile, email, showToast, onProfileChange }) => {
  const [form, setForm] = useState({
    display_name: profile.display_name || "",
    city: profile.city || "",
    timezone: profile.timezone || detectTimezone(),
    preferred_view: profile.preferred_view || "grid",
    email_reminders: profile.email_reminders,
  });
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { confirm, dialog } = useConfirm();

  const timezoneOptions = [...new Set([...TIMEZONES, detectTimezone(), form.timezone])];

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({
        display_name: form.display_name.trim() || profile.display_name || "Kolektor",
        city: form.city.trim() || null,
        timezone: form.timezone,
        preferred_view: form.preferred_view,
        email_reminders: form.email_reminders,
      });
      onProfileChange(updated);
      showToast("Pengaturan disimpan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleReminders = async () => {
    const next = !form.email_reminders;
    setForm({ ...form, email_reminders: next });
    try {
      const updated = await updateProfile({ email_reminders: next });
      onProfileChange(updated);
      showToast(next ? "Email pengingat diaktifkan." : "Email pengingat dimatikan.");
    } catch (err) {
      setForm({ ...form, email_reminders: !next });
      showToast(err.message, "error");
    }
  };

  const exportJson = async () => {
    setExporting(true);
    try {
      const data = await fetchAllForExport();
      downloadFile(
        `mybestia-${getTodayDateOnly()}.json`,
        JSON.stringify(data, null, 2),
        "application/json",
      );
      showToast("Data JSON diunduh.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setExporting(false);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const data = await fetchAllForExport();
      downloadFile(
        `mybestia-${getTodayDateOnly()}.csv`,
        animalsToCsv(data.animals),
        "text/csv;charset=utf-8;",
      );
      showToast("Data CSV diunduh.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setExporting(false);
    }
  };

  const requestDelete = async () => {
    if (confirmEmail.trim().toLowerCase() !== (email || "").toLowerCase()) {
      showToast("Ketik ulang email akun dengan tepat.", "error");
      return;
    }
    const ok = await confirm({
      title: "Hapus akun permanen?",
      message:
        "Seluruh hewan, riwayat, foto, kandang, dan kultur akan dihapus. Tindakan ini tidak bisa dibatalkan.",
      confirmText: "Ya, hapus akun",
    });
    if (!ok) return;
    setDeleting(true);
    try {
      await deleteAccount();
      showToast("Akun dihapus.", "info");
      navigate("/masuk");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <UserCog className="w-6 h-6 text-emerald-600" /> Pengaturan
        </h1>
        <p className="text-sm text-slate-500">
          Profil, zona waktu, pengingat, dan data akun.
        </p>
      </div>

      <form
        onSubmit={save}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Nama tampilan
            </span>
            <input
              className={inputCls}
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Kota
            </span>
            <input
              className={inputCls}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Opsional"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Zona waktu
            </span>
            <select
              className={selectCls}
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            >
              {timezoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Tampilan default
            </span>
            <select
              className={selectCls}
              value={form.preferred_view}
              onChange={(e) => setForm({ ...form, preferred_view: e.target.value })}
            >
              <option value="grid">Kartu</option>
              <option value="table">Tabel</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200/70 rounded-xl px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">Email pengingat</p>
            <p className="text-xs text-slate-500">
              Satu ringkasan harian bila ada tugas jatuh tempo.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleReminders}
            role="switch"
            aria-checked={form.email_reminders}
            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
              form.email_reminders ? "bg-emerald-600" : "bg-slate-300"
            }`}
          >
            <span
              className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
              style={{ left: form.email_reminders ? 22 : 2 }}
            />
          </button>
        </div>

        <div className="flex justify-end">
          <button type="submit" className={btnPrimary} disabled={saving}>
            <Save className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan pengaturan"}
          </button>
        </div>
      </form>

      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <Download className="w-4 h-4 text-emerald-600" /> Ekspor data
        </h2>
        <p className="text-xs text-slate-500">
          Unduh salinan data koleksimu. CSV berisi daftar hewan; JSON berisi semua
          tabel.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className={btnSecondary} onClick={exportCsv} disabled={exporting}>
            Ekspor CSV
          </button>
          <button className={btnSecondary} onClick={exportJson} disabled={exporting}>
            Ekspor JSON
          </button>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" /> Info kuota
        </h2>
        <p className="text-xs text-slate-500">
          Paket gratis Supabase memberi 500 MB database dan 1 GB Storage. Foto
          otomatis dikompres maksimal 5 MB per file. Hapus foto yang tidak dipakai
          dari detail hewan bila kuota menipis.
        </p>
        <p className="text-xs text-slate-500">
          Kategori tersedia: {Object.values(CATEGORY_META).map((c) => c.label).join(", ")}.
        </p>
      </section>

      <section className="bg-white rounded-2xl border border-rose-200 shadow-sm p-5 space-y-3">
        <h2 className="text-sm font-bold text-rose-700 flex items-center gap-2">
          <Trash2 className="w-4 h-4" /> Hapus akun
        </h2>
        <p className="text-xs text-rose-700/80">
          Semua data akan dihapus permanen tanpa bisa dipulihkan. Ketik email akun{" "}
          <strong>{email}</strong> untuk mengaktifkan tombol.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className={inputCls}
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            placeholder="Ketik email akun"
          />
          <button
            className={btnDanger}
            onClick={requestDelete}
            disabled={deleting || confirmEmail.trim().toLowerCase() !== (email || "").toLowerCase()}
          >
            {deleting ? "Menghapus..." : "Hapus akun permanen"}
          </button>
        </div>
      </section>

      <p className="text-[11px] text-slate-400">
        Zona waktu aktif: {form.timezone}
      </p>
      {dialog}
    </div>
  );
};
