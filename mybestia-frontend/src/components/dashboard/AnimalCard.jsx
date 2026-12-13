import {
  Utensils,
  Sprout,
  Sparkles,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Box,
} from "lucide-react";
import { MOLT_CATEGORIES, getMoltTerm } from "../../constants/bestia";
import {
  getRelativeTimeInfo,
  formatDateTimeIndo,
} from "../../utils/dateHelpers";
import { CategoryIcon, getCategoryColors } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";

export const AnimalCard = ({
  animal,
  onQuickLog,
  onViewDetail,
  onEdit,
  onDelete,
}) => {
  const fedInfo = getRelativeTimeInfo(animal.lastFed, "feed");
  const subInfo = getRelativeTimeInfo(animal.lastSubstrateChange, "substrate");
  const isMoltCat = MOLT_CATEGORIES.includes(animal.category);
  const moltInfo = isMoltCat
    ? getRelativeTimeInfo(animal.lastMolted, "molt", animal.category)
    : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-emerald-300/80 transition-all flex flex-col justify-between overflow-hidden group">
      <div className="p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl ${getCategoryColors(animal.category)} flex items-center justify-center shrink-0`}
            >
              <CategoryIcon category={animal.category} />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block truncate">
                {animal.category}
              </span>
              <h3 className="text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors truncate">
                {animal.name}
              </h3>
              <p className="text-xs text-slate-500 italic truncate">
                {animal.species}
              </p>
            </div>
          </div>
          <StatusBadge status={animal.status} />
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
          <span className="flex items-center gap-1 truncate max-w-[65%]">
            <Box className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {animal.enclosure || "Tanpa label kandang"}
            </span>
          </span>
          <span className="font-medium text-slate-600 shrink-0">
            {animal.age || "-"}
          </span>
        </div>

        {/* Box Pakan */}
        <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
              <Utensils className="w-3.5 h-3.5 text-emerald-600" />
              Terakhir Makan
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${fedInfo.badgeClass}`}
            >
              {fedInfo.label}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-800 truncate">
            {animal.feedQuantity || (
              <span className="text-slate-400 font-normal italic">
                Belum ada catatan pakan
              </span>
            )}
          </p>
          <p className="text-[11px] text-slate-400">
            {formatDateTimeIndo(animal.lastFed)}
          </p>
        </div>

        {/* Box Substrate */}
        <div className="bg-teal-50/40 border border-teal-100/80 rounded-xl p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1">
              <Sprout className="w-3.5 h-3.5 text-teal-600" />
              Ganti Substrate
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${subInfo.badgeClass}`}
            >
              {subInfo.label}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-700 truncate">
            {animal.substrateType || (
              <span className="text-slate-400 font-normal italic">
                Media alas belum dicatat
              </span>
            )}
          </p>
          <p className="text-[11px] text-slate-400">
            {animal.lastSubstrateChange
              ? formatDateTimeIndo(animal.lastSubstrateChange)
              : "Belum pernah dicatat"}
          </p>
        </div>

        {/* Box Molting / Shedding */}
        {isMoltCat && (
          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-purple-800 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                {animal.category === "Reptil"
                  ? "Terakhir Shedding"
                  : "Terakhir Molting"}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${moltInfo.badgeClass}`}
              >
                {moltInfo.label}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-700 truncate">
              {animal.moltDetail || (
                <span className="text-slate-400 font-normal italic">
                  Belum ada catatan {getMoltTerm(animal.category).toLowerCase()}
                </span>
              )}
            </p>
            <p className="text-[11px] text-slate-400">
              {animal.lastMolted
                ? formatDateTimeIndo(animal.lastMolted)
                : "Belum pernah dicatat"}
            </p>
          </div>
        )}
      </div>

      <div className="px-4 py-3 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onQuickLog(animal, "feed")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Makan</span>
          </button>
          <button
            onClick={() => onQuickLog(animal, "substrate")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Substrate</span>
          </button>
          {isMoltCat && (
            <button
              onClick={() => onQuickLog(animal, "molt")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200/80 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{animal.category === "Reptil" ? "Shed" : "Molt"}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => onViewDetail(animal.id)}
            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
            title="Detail & Riwayat"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onEdit(animal)}
            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(animal)}
            className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
            title="Hapus"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};