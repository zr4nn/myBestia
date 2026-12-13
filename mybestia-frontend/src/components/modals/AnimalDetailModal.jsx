import {
  Utensils,
  Sprout,
  Sparkles,
  FileText,
  History,
  Pencil,
  X,
} from "lucide-react";
import { MOLT_CATEGORIES } from "../../constants/bestia";
import {
  getRelativeTimeInfo,
  formatDateTimeIndo,
} from "../../utils/dateHelpers";
import { CategoryIcon } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";

export const AnimalDetailModal = ({
  animal,
  onClose,
  onQuickLog,
  onEdit,
}) => {
  if (!animal) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-800 to-teal-700 px-6 py-5 text-white flex items-start justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center border border-white/25">
                <CategoryIcon
                  category={animal.category}
                  className="w-6 h-6 text-white"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-medium bg-white/20 px-2.5 py-0.5 rounded-full">
                    {animal.category}
                  </span>
                  <span className="text-xs font-medium bg-emerald-950/40 text-emerald-100 px-2.5 py-0.5 rounded-full border border-white/15">
                    {animal.enclosure || "Tanpa label kandang"}
                  </span>
                </div>
                <h3 className="text-xl font-bold">{animal.name}</h3>
                <p className="text-sm text-emerald-100 italic">
                  {animal.species}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  Status:
                </span>
                <StatusBadge status={animal.status} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onQuickLog(animal, "feed")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>+ Catat Makan</span>
                </button>
                <button
                  onClick={() => onQuickLog(animal, "substrate")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                >
                  <Sprout className="w-3.5 h-3.5" />
                  <span>Ganti Substrate</span>
                </button>
                {MOLT_CATEGORIES.includes(animal.category) && (
                  <button
                    onClick={() => onQuickLog(animal, "molt")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      + Catat{" "}
                      {animal.category === "Reptil" ? "Shedding" : "Molting"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div
              className={`grid grid-cols-1 ${
                MOLT_CATEGORIES.includes(animal.category)
                  ? "sm:grid-cols-3"
                  : "sm:grid-cols-2"
              } gap-3.5`}
            >
              <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                    Terakhir Makan
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getRelativeTimeInfo(animal.lastFed, "feed").badgeClass}`}
                  >
                    {getRelativeTimeInfo(animal.lastFed, "feed").label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-1">
                  {formatDateTimeIndo(animal.lastFed)}
                </p>
                <p className="text-sm font-bold text-slate-800">
                  {animal.feedQuantity || "Belum ada catatan pakan"}
                </p>
              </div>

              <div className="bg-teal-50/60 border border-teal-200/70 rounded-xl p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-teal-800 uppercase flex items-center gap-1.5">
                    <Sprout className="w-3.5 h-3.5 text-teal-600" />
                    Ganti Substrate
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getRelativeTimeInfo(animal.lastSubstrateChange, "substrate").badgeClass}`}
                  >
                    {
                      getRelativeTimeInfo(
                        animal.lastSubstrateChange,
                        "substrate",
                      ).label
                    }
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-1">
                  {animal.lastSubstrateChange
                    ? formatDateTimeIndo(animal.lastSubstrateChange)
                    : "Belum pernah dicatat"}
                </p>
                <p className="text-sm font-bold text-slate-800">
                  {animal.substrateType || "Media alas belum dicatat"}
                </p>
              </div>

              {MOLT_CATEGORIES.includes(animal.category) && (
                <div className="bg-purple-50/60 border border-purple-200/70 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-purple-800 uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      {animal.category === "Reptil" ? "Shedding" : "Molting"}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        getRelativeTimeInfo(
                          animal.lastMolted,
                          "molt",
                          animal.category,
                        ).badgeClass
                      }`}
                    >
                      {
                        getRelativeTimeInfo(
                          animal.lastMolted,
                          "molt",
                          animal.category,
                        ).label
                      }
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">
                    {animal.lastMolted
                      ? formatDateTimeIndo(animal.lastMolted)
                      : "Belum pernah dicatat"}
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {animal.moltDetail || "Belum ada keterangan"}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-[11px] text-slate-400">Usia / Ukuran</p>
                <p className="text-sm font-semibold text-slate-800">
                  {animal.age || "-"}
                </p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <p className="text-[11px] text-slate-400">Jenis Kelamin</p>
                <p className="text-sm font-semibold text-slate-800">
                  {animal.gender || "-"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                <span>Catatan Khusus</span>
              </h4>
              <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5 text-sm text-slate-700">
                {animal.notes || "Tidak ada catatan khusus."}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Riwayat Aktivitas Pakan, Substrate & Molt</span>
                </h4>
                <span className="text-xs text-slate-400">
                  {animal.history?.length || 0} catatan
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {!animal.history || animal.history.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center bg-slate-50 rounded-xl">
                    Belum ada riwayat aktivitas tercatat.
                  </p>
                ) : (
                  animal.history.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div
                        className={`w-7 h-7 rounded-lg ${
                          log.type === "feed"
                            ? "bg-emerald-100 text-emerald-700"
                            : log.type === "substrate"
                              ? "bg-teal-100 text-teal-700"
                              : "bg-purple-100 text-purple-700"
                        } flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        {log.type === "feed" ? (
                          <Utensils className="w-3.5 h-3.5" />
                        ) : log.type === "substrate" ? (
                          <Sprout className="w-3.5 h-3.5" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-bold ${
                              log.type === "feed"
                                ? "text-emerald-800"
                                : log.type === "substrate"
                                  ? "text-teal-800"
                                  : "text-purple-800"
                            }`}
                          >
                            {log.type === "feed"
                              ? "Pemberian Pakan"
                              : log.type === "substrate"
                                ? "Ganti Substrate"
                                : animal.category === "Reptil"
                                  ? "Shedding (Ganti Kulit)"
                                  : "Molting (Ganti Eksoskeleton)"}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatDateTimeIndo(log.date)}
                          </span>
                        </div>
                        <p className="font-semibold text-slate-800 mt-0.5">
                          {log.detail}
                        </p>
                        {log.note && (
                          <p className="text-slate-500 mt-0.5">{log.note}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-100">
              <button
                onClick={() => {
                  const target = animal;
                  onClose();
                  onEdit(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/60 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit Profil</span>
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};