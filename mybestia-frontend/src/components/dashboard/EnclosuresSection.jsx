import { useState } from "react";
import { Box, Plus, Pencil, Archive, X } from "lucide-react";
import { labelOf } from "../../context/LookupsContext";
import { inputCls, selectCls, btnPrimary } from "../common/ui";

const emptyForm = {
  code_or_label: "",
  location_zone: "",
  dimensions: "",
  setup_type_code: "",
  target_humidity: "",
  notes: "",
};

export const EnclosuresSection = ({
  enclosures,
  animals,
  lookups,
  onSave,
  onArchive,
}) => {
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
    if (!form.code_or_label.trim()) return;
    setSaving(true);
    try {
      await onSave({
        ...(editingId ? { id: editingId } : {}),
        code_or_label: form.code_or_label.trim(),
        location_zone: form.location_zone.trim() || null,
        dimensions: form.dimensions.trim() || null,
        setup_type_code: form.setup_type_code || null,
        target_humidity: form.target_humidity.trim() || null,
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
            <Box className="w-4 h-4 text-emerald-600" />
            {editingId ? "Edit kandang" : "Tambah kandang"}
          </h3>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-slate-500 hover:underline cursor-pointer inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Batal edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input required value={form.code_or_label} onChange={set("code_or_label")} placeholder="Label / kode (cth: Rak 1 - A1)" className={inputCls} />
          <input value={form.location_zone} onChange={set("location_zone")} placeholder="Lokasi / rak" className={inputCls} />
          <input value={form.dimensions} onChange={set("dimensions")} placeholder="Ukuran (cth: 30x15x15 cm)" className={inputCls} />
          <select value={form.setup_type_code} onChange={set("setup_type_code")} className={selectCls}>
            <option value="">Pilih setup</option>
            {lookups.enclosureSetups.map((s) => (
              <option key={s.code} value={s.code}>{s.label}</option>
            ))}
          </select>
          <input value={form.target_humidity} onChange={set("target_humidity")} placeholder="Target kelembapan (cth: 70-80%)" className={inputCls} />
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Plus className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
        <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Catatan kandang (opsional)" className={inputCls} />
      </form>

      {enclosures.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200/80 text-center text-sm text-slate-500">
          Belum ada kandang tercatat. Tambahkan enclosure pertamamu di atas.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {enclosures.map((enc) => {
            const occupants = animals.filter((a) => a.enclosure_id === enc.id);
            return (
              <div key={enc.id} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full">
                      {labelOf(lookups.enclosureSetups, enc.setup_type_code) || "Enclosure"}
                    </span>
                    <h4 className="text-base font-bold text-slate-800 mt-1.5 truncate">{enc.code_or_label}</h4>
                    <p className="text-xs text-slate-500">
                      {enc.location_zone || "-"} • {enc.dimensions || "-"}
                    </p>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    <button
                      onClick={() => {
                        setEditingId(enc.id);
                        setForm({
                          code_or_label: enc.code_or_label || "",
                          location_zone: enc.location_zone || "",
                          dimensions: enc.dimensions || "",
                          setup_type_code: enc.setup_type_code || "",
                          target_humidity: enc.target_humidity || "",
                          notes: enc.notes || "",
                        });
                      }}
                      className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onArchive(enc)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                      title="Arsipkan"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-medium text-emerald-700">
                  {occupants.length} hewan
                  {occupants.length > 0 && (
                    <span className="font-normal text-slate-500">
                      {" "}· {occupants.map((a) => a.name).join(", ")}
                    </span>
                  )}
                </p>
                {enc.target_humidity && (
                  <p className="text-xs text-slate-500">Kelembapan: {enc.target_humidity}</p>
                )}
                {enc.notes && <p className="text-xs text-slate-500 italic">{enc.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
