import { Eye, Pencil, Archive, Utensils, Sprout, Sparkles } from "lucide-react";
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

const TASK_BTN_CLASS = {
  feeding:
    "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
  substrate: "bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100",
  molt: "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100",
};

const TaskActions = ({ animal, canMolt, onQuickLog, grow = false }) => {
  const tasks = [
    { type: "feeding", label: "Makan", icon: Utensils },
    { type: "substrate", label: "Substrate", icon: Sprout },
    ...(canMolt
      ? [
          {
            type: "molt",
            label: getMoltTerm(animal.category_code),
            icon: Sparkles,
          },
        ]
      : []),
  ];

  return (
    <div className={`flex items-center gap-1.5 ${grow ? "w-full" : ""}`}>
      {tasks.map(({ type, label, icon: Icon }) => (
        <button
          key={type}
          onClick={() => onQuickLog(animal, type)}
          className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer touch-manipulation ${TASK_BTN_CLASS[type]} ${
            grow ? "flex-1 py-1.5" : ""
          }`}
        >
          <Icon className="w-3.5 h-3.5" /> {label}
        </button>
      ))}
    </div>
  );
};

const RowActions = ({ animal, onViewDetail, onEdit, onArchive }) => (
  <div className="flex items-center gap-0.5 shrink-0">
    <button
      onClick={() => onViewDetail(animal.id)}
      className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
      title="Detail"
      aria-label={`Detail ${animal.name}`}
    >
      <Eye className="w-4 h-4" />
    </button>
    <button
      onClick={() => onEdit(animal)}
      className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
      title="Edit"
      aria-label={`Edit ${animal.name}`}
    >
      <Pencil className="w-4 h-4" />
    </button>
    <button
      onClick={() => onArchive(animal)}
      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
      title="Arsipkan"
      aria-label={`Arsipkan ${animal.name}`}
    >
      <Archive className="w-4 h-4" />
    </button>
  </div>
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
      <div className="md:hidden divide-y divide-slate-100">
        {animals.map((animal) => {
          const badges = buildAnimalBadges(
            animal,
            schedulesByAnimal,
            timezone,
          );
          const canMolt = MOLT_CATEGORIES.includes(animal.category_code);
          return (
            <div key={animal.id} className="p-3 space-y-2.5">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => onViewDetail(animal.id)}
                  className={`w-12 h-12 rounded-xl ${getCategoryColors(animal.category_code)} flex items-center justify-center shrink-0 overflow-hidden cursor-pointer`}
                  aria-label={`Lihat ${animal.name}`}
                >
                  {animal.coverUrl ? (
                    <img
                      src={animal.coverUrl}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <CategoryIcon
                      category={animal.category_code}
                      className="w-5 h-5"
                    />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-800 truncate">
                        {animal.name}
                      </p>
                      <p className="text-[11px] text-slate-500 italic truncate">
                        {animal.species}
                      </p>
                    </div>
                    <RowActions
                      animal={animal}
                      onViewDetail={onViewDetail}
                      onEdit={onEdit}
                      onArchive={onArchive}
                    />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      code={animal.status_code}
                      label={labelOf(lookups.statuses, animal.status_code)}
                    />
                    <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                      {animal.enclosure_label || "-"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                <Badge info={badges.feeding} />
                <Badge info={badges.substrate} />
                {canMolt && <Badge info={badges.molt} />}
              </div>

              <TaskActions
                animal={animal}
                canMolt={canMolt}
                onQuickLog={onQuickLog}
                grow
              />
            </div>
          );
        })}
      </div>

      <div className="hidden md:block overflow-x-auto">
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
              const badges = buildAnimalBadges(
                animal,
                schedulesByAnimal,
                timezone,
              );
              const canMolt = MOLT_CATEGORIES.includes(animal.category_code);
              return (
                <tr key={animal.id} className="hover:bg-slate-50/90">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg ${getCategoryColors(animal.category_code)} flex items-center justify-center shrink-0 overflow-hidden`}
                      >
                        {animal.coverUrl ? (
                          <img
                            src={animal.coverUrl}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <CategoryIcon
                            category={animal.category_code}
                            className="w-4 h-4"
                          />
                        )}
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
                          {animal.molt_summary ||
                            getMoltTerm(animal.category_code)}
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <TaskActions
                        animal={animal}
                        canMolt={canMolt}
                        onQuickLog={onQuickLog}
                      />
                      <RowActions
                        animal={animal}
                        onViewDetail={onViewDetail}
                        onEdit={onEdit}
                        onArchive={onArchive}
                      />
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
