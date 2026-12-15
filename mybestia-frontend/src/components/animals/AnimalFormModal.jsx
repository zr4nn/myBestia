import { useEffect, useState } from "react";
import { Save, FilePlus2, Camera } from "lucide-react";
import { useLookups, labelOf } from "../../context/LookupsContext";
import { createAnimal, updateAnimal, uploadAnimalPhoto } from "../../services/bestiaService";
import { inputCls, selectCls, btnPrimary, btnSecondary, Modal } from "../common/ui";

const emptyForm = {
  name: "",
  category_code: "reptil",
  species: "",
  age_or_size: "",
  gender_code: "unsexed",
  status_code: "sehat",
  enclosure_id: "",
  notes: "",
};

export const AnimalFormModal = ({
  open,
  animal,
  enclosures,
  onClose,
  onSaved,
  showToast,
}) => {
  const lookups = useLookups();
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFiles([]);
    setForm(
      animal
        ? {
            name: animal.name || "",
            category_code: animal.category_code || "reptil",
            species: animal.species || "",
            age_or_size: animal.age_or_size || "",
            gender_code: animal.gender_code || "unsexed",
            status_code: animal.status_code || "sehat",
            enclosure_id: animal.enclosure_id ? String(animal.enclosure_id) : "",
            notes: animal.notes || "",
          }
        : emptyForm,
    );
  }, [open, animal]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.species.trim()) {
      showToast("Nama dan spesies wajib diisi.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category_code: form.category_code,
        species: form.species.trim(),
        age_or_size: form.age_or_size.trim() || null,
        gender_code: form.gender_code,
        status_code: form.status_code,
        enclosure_id: form.enclosure_id ? Number(form.enclosure_id) : null,
        notes: form.notes.trim() || null,
      };

      let animalId = animal?.id;
      if (animalId) {
        await updateAnimal(animalId, payload);
      } else {
        const created = await createAnimal(payload);
        animalId = created.id;
      }

      if (files.length) {
        let failed = 0;
        for (const file of files.slice(0, 5)) {
          try {
            await uploadAnimalPhoto(animalId, file);
          } catch {
            failed += 1;
          }
        }
        if (failed) {
          showToast(`${failed} foto gagal diunggah.`, "error");
        }
      }

      showToast(
        animal ? `Profil "${payload.name}" diperbarui.` : `"${payload.name}" ditambahkan.`,
      );
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={animal ? `Edit: ${animal.name}` : "Tambah Hewan"}
      subtitle="Data identitas dan penempatan"
      icon={FilePlus2}
      footer={
        <>
          <button className={btnSecondary} onClick={onClose} type="button">
            Batal
          </button>
          <button
            className={btnPrimary}
            onClick={submit}
            disabled={saving}
            type="button"
          >
            <Save className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Nama panggilan *
            </span>
            <input className={inputCls} required value={form.name} onChange={set("name")} placeholder="Contoh: Chaco" />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Spesies *
            </span>
            <input className={inputCls} required value={form.species} onChange={set("species")} placeholder="Nama ilmiah" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Kategori
            </span>
            <select className={selectCls} value={form.category_code} onChange={set("category_code")}>
              {lookups.categories.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Kandang (opsional)
            </span>
            <select className={selectCls} value={form.enclosure_id} onChange={set("enclosure_id")}>
              <option value="">Belum ditempatkan</option>
              {enclosures.map((enc) => (
                <option key={enc.id} value={enc.id}>
                  {enc.code_or_label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Usia / ukuran
            </span>
            <input className={inputCls} value={form.age_or_size} onChange={set("age_or_size")} placeholder="Contoh: 8 cm DLS" />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Gender
            </span>
            <select className={selectCls} value={form.gender_code} onChange={set("gender_code")}>
              {lookups.genders.map((g) => (
                <option key={g.code} value={g.code}>{g.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Status
            </span>
            <select className={selectCls} value={form.status_code} onChange={set("status_code")}>
              {lookups.statuses.map((s) => (
                <option key={s.code} value={s.code}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
            Catatan perawatan
          </span>
          <textarea
            className={inputCls}
            rows={3}
            value={form.notes}
            onChange={set("notes")}
            placeholder="Misting, kelembapan, pantangan makan, dll."
          />
        </label>

        {!animal && (
          <label className="block bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 cursor-pointer">
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Camera className="w-4 h-4 text-emerald-600" />
              Foto hewan (maks 5, JPG/PNG/WebP, 5 MB)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="mt-2 block w-full text-xs text-slate-500"
              onChange={(e) => setFiles([...e.target.files].slice(0, 5))}
            />
            {files.length > 0 && (
              <span className="block mt-1 text-[11px] text-slate-500">
                {files.length} foto dipilih. Foto pertama jadi cover.
              </span>
            )}
          </label>
        )}

        <p className="text-[11px] text-slate-400">
          {labelOf(lookups.categories, form.category_code)} ·{" "}
          {labelOf(lookups.statuses, form.status_code)}
        </p>
      </form>
    </Modal>
  );
};
