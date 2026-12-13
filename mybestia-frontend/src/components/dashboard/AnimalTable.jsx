import { Eye, Pencil, Trash2 } from "lucide-react";
import { MOLT_CATEGORIES } from "../../constants/bestia";
import { getRelativeTimeInfo } from "../../utils/dateHelpers";
import { CategoryIcon, getCategoryColors } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";

export const AnimalTable = ({
  animals,
  onQuickLog,
  onViewDetail,
  onEdit,
  onDelete,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3.5 px-4">Nama & Spesies</th>
            <th className="py-3.5 px-4">Kandang & Status</th>
            <th className="py-3.5 px-4">Terakhir Makan & Pakan</th>
            <th className="py-3.5 px-4">Ganti Substrate</th>
            <th className="py-3.5 px-4">Molt / Shedding</th>
            <th className="py-3.5 px-4 text-right">Aksi Cepat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {animals.map((animal) => {
            const fedInfo = getRelativeTimeInfo(animal.lastFed, "feed");
            const subInfo = getRelativeTimeInfo(
              animal.lastSubstrateChange,
              "substrate",
            );
            const isMoltCat = MOLT_CATEGORIES.includes(animal.category);
            const moltInfo = isMoltCat
              ? getRelativeTimeInfo(animal.lastMolted, "molt", animal.category)
              : null;

            return (
              <tr key={animal.id} className="hover:bg-slate-50/90">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg ${getCategoryColors(animal.category)} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon
                        category={animal.category}
                        className="w-4 h-4"
                      />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">
                        {animal.name}
                      </div>
                      <div className="text-xs text-slate-500 italic max-w-xs truncate">
                        {animal.species}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="mb-1">
                    <StatusBadge status={animal.status} />
                  </div>
                  <div className="text-xs text-slate-500 truncate max-w-[180px]">
                    {animal.enclosure || "-"}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${fedInfo.badgeClass}`}
                  >
                    {fedInfo.label}
                  </span>
                  <div className="text-xs font-medium text-slate-700 mt-1 max-w-xs truncate">
                    {animal.feedQuantity || "-"}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${subInfo.badgeClass}`}
                  >
                    {subInfo.label}
                  </span>
                  <div className="text-xs text-slate-500 mt-1 max-w-[180px] truncate">
                    {animal.substrateType || "-"}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  {isMoltCat ? (
                    <>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${moltInfo.badgeClass}`}
                      >
                        {moltInfo.label}
                      </span>
                      <div className="text-xs text-slate-500 mt-1 max-w-[180px] truncate">
                        {animal.moltDetail || "-"}
                      </div>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400 italic">—</span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onQuickLog(animal, "feed")}
                      className="px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                    >
                      + Makan
                    </button>
                    <button
                      onClick={() => onQuickLog(animal, "substrate")}
                      className="px-2 py-1 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 cursor-pointer"
                    >
                      Substrate
                    </button>
                    {isMoltCat && (
                      <button
                        onClick={() => onQuickLog(animal, "molt")}
                        className="px-2 py-1 rounded-lg text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 cursor-pointer"
                      >
                        {animal.category === "Reptil" ? "Shed" : "Molt"}
                      </button>
                    )}
                    <button
                      onClick={() => onViewDetail(animal.id)}
                      className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(animal)}
                      className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(animal)}
                      className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);