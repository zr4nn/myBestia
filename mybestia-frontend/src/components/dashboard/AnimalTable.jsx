import { Eye, Pencil, Archive } from "lucide-react";
import { useLookups, labelOf } from "../../context/LookupsContext";
import { buildAnimalBadges } from "../../utils/dateHelpers";
import { MOLT_CATEGORIES, getMoltTerm } from "../../constants/bestia";
import { CategoryIcon, getCategoryColors } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";
import { TONE_CLASSES } from "./AnimalCard";

const Badge = ({ info }) => (
  <span
    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${TONE_CLASSES[info.tone]}`}
  >
    {info.label}
  </span>
);

export const AnimalTable = ({
  animals,
  timezone,
  schedulesByAnimal,
  onQuickLog,
  onViewDetail,
  onEdit,
  onArchive,
}) => {
  const lookups = useLookups();
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Nama & spesies</th>
              <th className="py-3.5 px-4">Kandang & status</th>
              <th className="py-3.5 px-4">Pakan</th>
              <th className="py-3.5 px-4">Substrate</th>
              <th className="py-3.5 px-4">Molt/Shed</th>
              <th className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {animals.map((animal) => {
              const badges = buildAnimalBadges(animal, schedulesByAnimal, timezone);
              const canMolt = MOLT_CATEGORIES.includes(animal.category_code);
              return (
                <tr key={animal.id} className="hover:bg-slate-50/90">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg ${getCategoryColors(animal.category_code)} flex items-center justify-center shrink-0 overflow-hidden`}
                      >
                        {animal.coverUrl ? (
                          <img src={animal.coverUrl} alt="" loading="lazy" className="w-full h-full object-cover" />
                        ) : (
                          <CategoryIcon category={animal.category_code} className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{animal.name}</div>
                        <div className="text-xs text-slate-500 italic max-w-xs truncate">
                          {animal.species}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="mb-1">
                      <StatusBadge
                        code={animal.status_code}
                        label={labelOf(lookups.statuses, animal.status_code)}
                      />
                    </div>
                    <div className="text-xs text-slate-500 truncate max-w-[180px]">
                      {animal.enclosure_label || "-"}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge info={badges.feeding} />
                    <div className="text-xs text-slate-700 mt-1 max-w-[180px] truncate">
                      {animal.feed_summary || "-"}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge info={badges.substrate} />
                    <div className="text-xs text-slate-500 mt-1 max-w-[180px] truncate">
                      {animal.substrate_summary || "-"}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    {canMolt ? (
                      <>
                        <Badge info={badges.molt} />
                        <div className="text-xs text-slate-500 mt-1 max-w-[160px] truncate">
                          {animal.molt_summary || getMoltTerm(animal.category_code)}
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onQuickLog(animal, "feeding")}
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
                      <button
                        onClick={() => onViewDetail(animal.id)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg cursor-pointer"
                        title="Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(animal)}
                        className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onArchive(animal)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg cursor-pointer"
                        title="Arsipkan"
                      >
                        <Archive className="w-4 h-4" />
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
};
