import { useEffect, useState } from "react";
import { Utensils, Sprout, Sparkles, Save } from "lucide-react";
import { useLookups } from "../../context/LookupsContext";
import {
  addFeedingLog,
  addSubstrateLog,
  addMoltLog,
} from "../../services/bestiaService";
import { getCurrentLocalDateTimeInput, toIso } from "../../utils/dateHelpers";
import { MOLT_OUTCOMES } from "../../constants/bestia";
import {
  inputCls,
  selectCls,
  btnPrimary,
  btnSecondary,
  Modal,
} from "../common/ui";

const TITLES = {
  feeding: { title: "Catat Makan", subtitle: "Pakan & respons", icon: Utensils, color: "from-emerald-800 to-emerald-700" },
  substrate: { title: "Catat Substrate", subtitle: "Ganti / top up / spot clean", icon: Sprout, color: "from-teal-800 to-teal-700" },
  molt: { title: "Catat Molting / Shedding", subtitle: "Hasil dan ukuran", icon: Sparkles, color: "from-purple-800 to-purple-700" },
};

export const QuickLogModal = ({
  open,
  animal,
  type,
  enclosures,
  onClose,
  onSaved,
  showToast,
}) => {
  const lookups = useLookups();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!open) return;
    const now = getCurrentLocalDateTimeInput();
    setForm(
      type === "feeding"
        ? {
            fed_at: now,
            prey_type: "",
            quantity_text: "",
            supplement: "",
            response_code: "lahap",
            note: "",
          }
        : type === "substrate"
          ? {
              changed_at: now,
              substrate_mix: "",
              action_type_code: "ganti_total",
              enclosure_id: animal?.enclosure_id ? String(animal.enclosure_id) : "",
              note: "",
            }
          : {
              molted_at: now,
              event_type_code: animal?.category_code === "reptil" ? "shed" : "molt",
              outcome: "utuh",
              size_before: "",
              size_after: "",
              sex_result: "",
              note: "",
            },
    );
  }, [open, type, animal]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const meta = TITLES[type] || TITLES.feeding;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (type === "feeding") {
        if (!form.prey_type.trim()) throw new Error("Jenis pakan wajib diisi.");
        await addFeedingLog({
          animal_id: animal.id,
          fed_at: toIso(form.fed_at) || new Date().toISOString(),
          prey_type: form.prey_type.trim(),
          quantity_text: form.quantity_text.trim() || null,
          supplement: form.supplement.trim() || null,
          response_code: form.response_code,
          note: form.note.trim() || null,
        });
      } else if (type === "substrate") {
        if (!form.substrate_mix.trim())
          throw new Error("Campuran substrate wajib diisi.");
        await addSubstrateLog({
          animal_id: animal.id,
          changed_at: toIso(form.changed_at) || new Date().toISOString(),
          substrate_mix: form.substrate_mix.trim(),
          action_type_code: form.action_type_code,
          enclosure_id: form.enclosure_id ? Number(form.enclosure_id) : null,
          note: form.note.trim() || null,
        });
      } else {
        await addMoltLog({
          animal_id: animal.id,
          molted_at: toIso(form.molted_at) || new Date().toISOString(),
          event_type_code: form.event_type_code,
          outcome: form.outcome,
          size_before: form.size_before.trim() || null,
          size_after: form.size_after.trim() || null,
          sex_result: form.sex_result.trim() || null,
          note: form.note.trim() || null,
        });
      }
      showToast("Catatan perawatan tersimpan.");
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (!animal) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={meta.title}
      subtitle={`${animal.name} · ${animal.species}`}
      icon={meta.icon}
      color={meta.color}
      maxWidth="max-w-md"
      footer={
        <>
          <button className={btnSecondary} onClick={onClose} type="button">
            Batal
          </button>
          <button className={btnPrimary} onClick={submit} disabled={saving} type="button">
            <Save className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
            Tanggal & jam
          </span>
          <input
            type="datetime-local"
            required
            className={inputCls}
            value={form[type === "feeding" ? "fed_at" : type === "substrate" ? "changed_at" : "molted_at"] || ""}
            onChange={set(type === "feeding" ? "fed_at" : type === "substrate" ? "changed_at" : "molted_at")}
          />
        </label>

        {type === "feeding" && (
          <>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Jenis pakan *
              </span>
              <input className={inputCls} required value={form.prey_type} onChange={set("prey_type")} placeholder="Contoh: Ulat hongkong" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Jumlah</span>
                <input className={inputCls} value={form.quantity_text} onChange={set("quantity_text")} placeholder="2 ekor" />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Suplemen</span>
                <input className={inputCls} value={form.supplement} onChange={set("supplement")} placeholder="CalciNut" />
              </label>
            </div>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Respons</span>
              <select className={selectCls} value={form.response_code} onChange={set("response_code")}>
                {lookups.feedingResponses.map((r) => (
                  <option key={r.code} value={r.code}>{r.label}</option>
                ))}
              </select>
            </label>
          </>
        )}

        {type === "substrate" && (
          <>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Campuran substrate *
              </span>
              <input className={inputCls} required value={form.substrate_mix} onChange={set("substrate_mix")} placeholder="Cocopeat + sphagnum" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Tindakan</span>
                <select className={selectCls} value={form.action_type_code} onChange={set("action_type_code")}>
                  {lookups.substrateActions.map((a) => (
                    <option key={a.code} value={a.code}>{a.label}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Kandang</span>
                <select className={selectCls} value={form.enclosure_id} onChange={set("enclosure_id")}>
                  <option value="">Tanpa kandang</option>
                  {enclosures.map((enc) => (
                    <option key={enc.id} value={enc.id}>{enc.code_or_label}</option>
                  ))}
                </select>
              </label>
            </div>
          </>
        )}

        {type === "molt" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Jenis</span>
                <select className={selectCls} value={form.event_type_code} onChange={set("event_type_code")}>
                  {lookups.moltEvents.map((e) => (
                    <option key={e.code} value={e.code}>{e.label}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Hasil</span>
                <select className={selectCls} value={form.outcome} onChange={set("outcome")}>
                  {MOLT_OUTCOMES.map((o) => (
                    <option key={o.code} value={o.code}>{o.label}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Ukuran sebelum</span>
                <input className={inputCls} value={form.size_before} onChange={set("size_before")} placeholder="8 cm" />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Ukuran sesudah</span>
                <input className={inputCls} value={form.size_after} onChange={set("size_after")} placeholder="9,5 cm" />
              </label>
            </div>
            <label className="block">
              <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">Hasil sexing</span>
              <input className={inputCls} value={form.sex_result} onChange={set("sex_result")} placeholder="Jantan / betina / belum" />
            </label>
          </>
        )}

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
            Catatan (opsional)
          </span>
          <input className={inputCls} value={form.note} onChange={set("note")} placeholder="Kondisi, perilaku, dll." />
        </label>
      </form>
    </Modal>
  );
};
