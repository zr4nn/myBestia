import { useState } from "react";
import { PawPrint, ArrowRight } from "lucide-react";
import { updateProfile } from "../services/bestiaService";
import { TIMEZONES } from "../constants/bestia";
import { inputCls, selectCls, btnPrimary, btnSecondary } from "../components/common/ui";
import { navigate } from "../utils/router";

const detectTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta";
  } catch {
    return "Asia/Jakarta";
  }
};

export const OnboardingPage = ({ profile, onSaved, showToast }) => {
  const [form, setForm] = useState({
    display_name: profile.display_name || "",
    city: profile.city || "",
    timezone: profile.timezone || detectTimezone(),
    preferred_view: profile.preferred_view || "grid",
  });
  const [saving, setSaving] = useState(false);

  const save = async (skip = false) => {
    setSaving(true);
    try {
      const patch = skip
        ? { onboarding_done: true }
        : { ...form, onboarding_done: true };
      if (!skip && !form.display_name.trim()) {
        patch.display_name = profile.display_name || "Kolektor";
      }
      const updated = await updateProfile(patch);
      onSaved(updated);
      navigate("/");
      if (!skip) showToast("Profil awal tersimpan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white">
          <div className="flex items-center gap-2.5">
            <PawPrint className="w-7 h-7 text-emerald-200" />
            <div>
              <h1 className="text-lg font-bold">Selamat datang di MyBestia</h1>
              <p className="text-xs text-emerald-100/90">
                Lengkapi profil agar pengingat dan tampilan sesuai kebutuhanmu.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Nama tampilan
            </span>
            <input
              className={inputCls}
              required
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              placeholder="Nama yang tampil di aplikasi"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Kota (opsional)
            </span>
            <input
              className={inputCls}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Contoh: Bandung"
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
              {[...new Set([...TIMEZONES, form.timezone])].map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Tampilan koleksi
            </span>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["grid", "Kartu", "Cocok untuk foto dan ringkasan"],
                ["table", "Tabel", "Cocok untuk banyak hewan"],
              ].map(([value, label, hint]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, preferred_view: value })}
                  className={`text-left px-4 py-3 rounded-xl border text-sm cursor-pointer ${
                    form.preferred_view === value
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-[11px] opacity-80">{hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              className={`${btnSecondary} sm:flex-1`}
              disabled={saving}
              onClick={() => save(true)}
            >
              Lewati
            </button>
            <button
              className={`${btnPrimary} sm:flex-1`}
              disabled={saving}
              onClick={() => save(false)}
            >
              Simpan & mulai <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
