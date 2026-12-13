import { FilePlus2, ClipboardCheck, Sparkles, Save, X } from "lucide-react";
import {
  CATEGORIES,
  MOLT_CATEGORIES,
  STATUSES,
} from "../../constants/bestia";

export const AnimalFormModal = ({
  modal,
  form,
  setForm,
  onClose,
  onSubmit,
}) => {
  if (!modal.open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-200 overflow-hidden">
          <div className="bg-emerald-800 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FilePlus2 className="w-5 h-5 text-emerald-200" />
              <h3 className="text-lg font-semibold">
                {modal.editId
                  ? `Edit Profil: ${form.name}`
                  : "Tambah Hewan Baru ke MyBestia"}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={onSubmit}
            className="p-6 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Nama Panggilan *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Chaco, Leo, Mochi"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Kategori *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Spesies / Nama Ilmiah *
                </label>
                <input
                  type="text"
                  required
                  value={form.species}
                  onChange={(e) =>
                    setForm({ ...form, species: e.target.value })
                  }
                  placeholder="Contoh: Grammostola pulchripes"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Label Kandang
                </label>
                <input
                  type="text"
                  value={form.enclosure}
                  onChange={(e) =>
                    setForm({ ...form, enclosure: e.target.value })
                  }
                  placeholder="Contoh: Rak A1 • Terarium 20x20"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Usia / Ukuran
                </label>
                <input
                  type="text"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  placeholder="Contoh: 8 cm DLS"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Kelamin
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="Unsexed">Unsexed</option>
                  <option value="Jantan (Male)">Jantan (Male)</option>
                  <option value="Betina (Female)">Betina (Female)</option>
                  <option value="Koloni">Koloni</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                  Status Kondisi
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-4 space-y-4">
              <h4 className="text-xs font-bold text-emerald-900 uppercase flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                <span>Data Pakan & Substrate Terakhir</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Terakhir Kali Makan
                  </label>
                  <input
                    type="datetime-local"
                    value={form.lastFed}
                    onChange={(e) =>
                      setForm({ ...form, lastFed: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis & Jumlah Pakan
                  </label>
                  <input
                    type="text"
                    value={form.feedQuantity}
                    onChange={(e) =>
                      setForm({ ...form, feedQuantity: e.target.value })
                    }
                    placeholder="Contoh: 3 ekor ulat hongkong"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Ganti Substrate
                  </label>
                  <input
                    type="date"
                    value={form.lastSubstrateChange}
                    onChange={(e) =>
                      setForm({ ...form, lastSubstrateChange: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Substrate / Alas
                  </label>
                  <input
                    type="text"
                    value={form.substrateType}
                    onChange={(e) =>
                      setForm({ ...form, substrateType: e.target.value })
                    }
                    placeholder="Contoh: Cocopeat, Tanah Humus"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>

            {MOLT_CATEGORIES.includes(form.category) && (
              <div className="bg-purple-50/60 border border-purple-200/70 rounded-xl p-4 space-y-4">
                <h4 className="text-xs font-bold text-purple-900 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>
                    Data{" "}
                    {form.category === "Reptil"
                      ? "Shedding (Ganti Kulit)"
                      : "Molting (Ganti Eksoskeleton)"}{" "}
                    Terakhir
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tanggal Terakhir{" "}
                      {form.category === "Reptil" ? "Shedding" : "Molting"}
                    </label>
                    <input
                      type="date"
                      value={form.lastMolted}
                      onChange={(e) =>
                        setForm({ ...form, lastMolted: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Keterangan Hasil
                    </label>
                    <input
                      type="text"
                      value={form.moltDetail}
                      onChange={(e) =>
                        setForm({ ...form, moltDetail: e.target.value })
                      }
                      placeholder={
                        form.category === "Reptil"
                          ? "Contoh: Shedding utuh / lengkap"
                          : "Contoh: Molt sukses, exuvium utuh"
                      }
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Catatan Perawatan
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Contoh: Misting 2x seminggu, kelembapan dijaga 75%..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Data Bestia</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};