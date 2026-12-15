import { useState } from "react";
import { Bug, Plus, Pencil, Archive, X } from "lucide-react";
import { labelOf } from "../../context/LookupsContext";
import { inputCls, selectCls, btnPrimary } from "../common/ui";

const emptyForm = {
  culture_name: "",
  organism: "",
  container_label: "",
  substrate_media: "",
  food_diet: "",
  status_code: "aktif",
  notes: "",
};

const STATUS_STYLES = {
  aktif: "bg-emerald-50 text-emerald-700 border-emerald-200",
  panen: "bg-sky-50 text-sky-700 border-sky-200",
  habis: "bg-slate-50 text-slate-600 border-slate-200",
  gagal: "bg-rose-50 text-rose-700 border-rose-200",
};

export const ColoniesSection = ({ colonies, lookups, onSave, onArchive }) => {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.culture_name.trim() || !form.organism.trim()) return;
    setSaving(true);
    try {
      await onSave({
        ...(editingId ? { id: editingId } : {}),
        culture_name: form.culture_name.trim(),
        organism: form.organism.trim(),
        container_label: form.container_label.trim() || null,
        substrate_media: form.substrate_media.trim() || null,
        food_diet: form.food_diet.trim() || null,
        status_code: form.status_code,
        notes: form.notes.trim() || null,
      });
      reset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Bug className="w-4 h-4 text-emerald-600" />
            {editingId ? "Edit kultur pakan" : "Tambah kultur pakan"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-slate-500 hover:underline cursor-pointer inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Batal edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input required value={form.culture_name} onChange={set("culture_name")} placeholder="Nama kultur (cth: Cubaris #1)" className={inputCls} />
          <input required value={form.organism} onChange={set("organism")} placeholder="Organisme (cth: Cubaris murina)" className={inputCls} />
          <input value={form.container_label} onChange={set("container_label")} placeholder="Kontainer" className={inputCls} />
          <input value={form.substrate_media} onChange={set("substrate_media")} placeholder="Media / substrat" className={inputCls} />
          <input value={form.food_diet} onChange={set("food_diet")} placeholder="Pakan" className={inputCls} />
          <select value={form.status_code} onChange={set("status_code")} className={selectCls}>
            {lookups.colonyStatuses.map((s) => (
              <option key={s.code} value={s.code}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={form.notes} onChange={set("notes")} placeholder="Catatan (opsional)" className={inputCls} />
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Plus className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>

      {colonies.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center text-sm text-slate-500">
          Belum ada kultur pakan tercatat.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {colonies.map((col) => (
            <div key={col.id} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                      STATUS_STYLES[col.status_code] || STATUS_STYLES.aktif
                    }`}
                  >
                    {labelOf(lookups.colonyStatuses, col.status_code)}
                  </span>
                  <h4 className="text-base font-bold text-slate-800 mt-1.5 truncate">{col.culture_name}</h4>
                  <p className="text-xs italic text-slate-500">{col.organism}</p>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditingId(col.id);
                      setForm({
                        culture_name: col.culture_name || "",
                        organism: col.organism || "",
                        container_label: col.container_label || "",
                        substrate_media: col.substrate_media || "",
                        food_diet: col.food_diet || "",
                        status_code: col.status_code || "aktif",
                        notes: col.notes || "",
                      });
                    }}
                    className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onArchive(col)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    title="Arsipkan"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600">Media: {col.substrate_media || "-"}</p>
              <p className="text-xs text-slate-600">Pakan: {col.food_diet || "-"}</p>
              {col.container_label && (
                <p className="text-xs text-slate-500">Kontainer: {col.container_label}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
