import { Utensils, Sprout, Sparkles, X, Check } from "lucide-react";

export const QuickLogModal = ({
  modal,
  form,
  setForm,
  onClose,
  onSubmit,
}) => {
  if (!modal.open || !modal.animal) return null;

  const { animal, type } = modal;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 overflow-hidden">
          <div
            className={`${
              type === "feed"
                ? "bg-emerald-700"
                : type === "substrate"
                  ? "bg-teal-700"
                  : "bg-purple-700"
            } px-6 py-4 text-white flex items-center justify-between`}
          >
            <div className="flex items-center gap-2.5">
              {type === "feed" ? (
                <Utensils className="w-5 h-5 text-emerald-200" />
              ) : type === "substrate" ? (
                <Sprout className="w-5 h-5 text-teal-200" />
              ) : (
                <Sparkles className="w-5 h-5 text-purple-200" />
              )}
              <div>
                <h3 className="text-base font-bold">
                  {type === "feed"
                    ? "Catat Pemberian Pakan"
                    : type === "substrate"
                      ? "Catat Ganti Substrate / Alas"
                      : animal.category === "Reptil"
                        ? "Catat Shedding (Ganti Kulit)"
                        : "Catat Molting (Ganti Eksoskeleton)"}
                </h3>
                <p className="text-xs text-white/85">
                  {animal.name} ({animal.species})
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={onSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Tanggal & Waktu *
              </label>
              <input
                type="datetime-local"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            {type === "feed" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Jumlah & Jenis Pakan *
                </label>
                <input
                  type="text"
                  required
                  value={form.detail}
                  onChange={(e) => setForm({ ...form, detail: e.target.value })}
                  placeholder="Contoh: 2 ekor ulat hongkong"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    "2 ekor ulat hongkong",
                    "1 ekor kecoa dubia",
                    "3 ekor jangkrik",
                    "1 porsi wet food",
                  ].map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setForm({ ...form, detail: sug })}
                      className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 cursor-pointer"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>
            ) : type === "substrate" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Jenis Media / Substrate Baru *
                </label>
                <input
                  type="text"
                  required
                  value={form.detail}
                  onChange={(e) => setForm({ ...form, detail: e.target.value })}
                  placeholder="Contoh: Cocopeat lembap, Tanah humus + daun kering"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    {animal.category === "Reptil"
                      ? "Kondisi Hasil Shedding *"
                      : "Kondisi Hasil Molting *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.detail}
                    onChange={(e) =>
                      setForm({ ...form, detail: e.target.value })
                    }
                    placeholder={
                      animal.category === "Reptil"
                        ? "Contoh: Shedding utuh & bersih"
                        : "Contoh: Molt sukses, exuvium utuh"
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(animal.category === "Reptil"
                      ? [
                          "Shedding utuh / lengkap",
                          "Shedding dibantu rendam air hangat",
                          "Sisa shed di ujung jari / ekor",
                        ]
                      : [
                          "Molt sukses, exuvium utuh",
                          "Molt di dalam liang / web",
                          "Teridentifikasi Betina (Female)",
                          "Teridentifikasi Jantan (Male)",
                        ]
                    ).map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setForm({ ...form, detail: sug })}
                        className="text-[11px] px-2 py-1 rounded-md bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-600 cursor-pointer"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Perbarui Ukuran / Usia Setelahnya (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.newSize}
                    onChange={(e) =>
                      setForm({ ...form, newSize: e.target.value })
                    }
                    placeholder={
                      animal.category === "Reptil"
                        ? "Contoh: 15 cm"
                        : "Contoh: Juvenile (~8 cm DLS)"
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                {animal.status === "Premolt / Shedding" && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 bg-purple-50/70 p-3 rounded-xl border border-purple-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.setHealthy}
                      onChange={(e) =>
                        setForm({ ...form, setHealthy: e.target.checked })
                      }
                      className="rounded text-purple-600"
                    />
                    <span>
                      Ubah status hewan dari <strong>Premolt / Shedding</strong>{" "}
                      kembali menjadi <strong>Sehat</strong>
                    </span>
                  </label>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Catatan Tambahan (Opsional)
              </label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder={
                  type === "molt"
                    ? animal.category === "Reptil"
                      ? "Contoh: Nafsu makan langsung kembali normal..."
                      : "Contoh: Puasa pakan 7-10 hari sampai taring mengeras..."
                    : "Contoh: Lahap dimakan, sekalian misting..."
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer ${
                  type === "feed"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : type === "substrate"
                      ? "bg-teal-600 hover:bg-teal-700"
                      : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Simpan Catatan</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};