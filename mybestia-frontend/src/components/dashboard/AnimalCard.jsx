import { useState } from "react";
import {
  Utensils,
  Sprout,
  Sparkles,
  Plus,
  Eye,
  Pencil,
  Archive,
  Box,
} from "lucide-react";
import { PhotoLightbox } from "../common/PhotoLightbox";
import { useLookups, labelOf } from "../../context/LookupsContext";
import { buildAnimalBadges, formatDateTime } from "../../utils/dateHelpers";
import {
  MOLT_CATEGORIES,
  STATUS_DOTS,
  STATUS_STYLES,
  getMoltTerm,
} from "../../constants/bestia";
import { CategoryIcon, getCategoryColors } from "../common/CategoryIcon";
import { StatusBadge } from "../common/StatusBadge";

export const TONE_CLASSES = {
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  slate: "bg-slate-100 text-slate-500 border-slate-200",
};

const TONE_DOTS = {
  rose: "bg-rose-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  slate: "bg-slate-400",
};

const TaskBox = ({ label, icon: Icon, tone, info, text, date, color, timezone }) => (
  <div className={`${color} rounded-xl p-3 space-y-1`}>
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
        <Icon className="w-3.5 h-3.5" /> {label}
      </span>
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${TONE_CLASSES[tone]}`}>
        {info.label}
      </span>
    </div>
    <p className="text-xs font-semibold text-slate-800 truncate">
      {text || <span className="text-slate-400 font-normal italic">Belum dicatat</span>}
    </p>
    <p className="text-[11px] text-slate-400">{formatDateTime(date, timezone)}</p>
  </div>
);

export const AnimalCard = ({
  animal,
  timezone,
  schedulesByAnimal,
  onQuickLog,
  onViewDetail,
  onEdit,
  onArchive,
}) => {
  const lookups = useLookups();
  const [preview, setPreview] = useState(null);
  const badges = buildAnimalBadges(animal, schedulesByAnimal, timezone);
  const canMolt = MOLT_CATEGORIES.includes(animal.category_code);
  const statusLabel = labelOf(lookups.statuses, animal.status_code);
  const compactTasks = [
    { type: "feeding", label: "Makan", icon: Utensils, info: badges.feeding },
    { type: "substrate", label: "Substrate", icon: Sprout, info: badges.substrate },
    ...(canMolt
      ? [
          {
            type: "molt",
            label: animal.category_code === "reptil" ? "Shed" : "Molt",
            icon: Sparkles,
            info: badges.molt,
          },
        ]
      : []),
  ];

  return (
    <div
      onClick={(e) => {
        if (e.target.closest("button, a, input, select, textarea")) return;
        onViewDetail(animal.id);
      }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-emerald-300/80 transition-all flex flex-col justify-between overflow-hidden group cursor-pointer"
    >
      {animal.coverUrl && (
        <button
          onClick={() => setPreview(animal.coverUrl)}
          aria-label={`Preview foto ${animal.name}`}
          className="hidden md:block h-36 w-full overflow-hidden cursor-zoom-in"
        >
          <img
            src={animal.coverUrl}
            alt={animal.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>
      )}

      <div className="md:hidden">
        <div className="flex items-center gap-2.5 p-2.5">
        <button
          onClick={() =>
            animal.coverUrl
              ? setPreview(animal.coverUrl)
              : onViewDetail(animal.id)
          }
          aria-label={
            animal.coverUrl
              ? `Preview foto ${animal.name}`
              : `Detail ${animal.name}`
          }
          className={`w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-slate-100 ${
            animal.coverUrl ? "cursor-zoom-in" : "cursor-pointer"
          }`}
        >
          {animal.coverUrl ? (
            <img
              src={animal.coverUrl}
              alt={animal.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <span
              className={`w-full h-full flex items-center justify-center ${getCategoryColors(animal.category_code)}`}
            >
              <CategoryIcon
                category={animal.category_code}
                className="w-7 h-7"
              />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1 flex flex-col justify-center gap-1 py-0.5">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-1.5">
              <h3 className="text-sm font-bold text-slate-800 truncate">
                {animal.name}
              </h3>
              <span className="shrink-0 max-w-[32%] truncate text-[9px] font-semibold text-slate-400">
                {animal.age_or_size || "-"}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 italic truncate">
              {animal.species || "-"}
            </p>
            <span
              className={`mt-0.5 inline-flex max-w-full items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${
                STATUS_STYLES[animal.status_code] ||
                "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              <span
                className={`w-1 h-1 rounded-full shrink-0 ${
                  STATUS_DOTS[animal.status_code] || "bg-slate-400"
                }`}
              />
              <span className="truncate">{statusLabel}</span>
            </span>
          </div>
        </div>
        </div>

        <div
          className={`grid ${canMolt ? "grid-cols-4" : "grid-cols-3"} gap-1 px-2.5 pb-2.5`}
        >
          {compactTasks.map(({ type, label, icon: Icon, info }) => (
            <button
              key={type}
              onClick={() => onQuickLog(animal, type)}
              className="relative inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-700 hover:bg-emerald-50 hover:border-emerald-200 active:bg-emerald-100 transition-colors cursor-pointer touch-manipulation"
            >
              <Icon className="w-3 h-3 shrink-0" />
              <span className="truncate">{label}</span>
              <span
                className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                  TONE_DOTS[info.tone] || "bg-slate-400"
                }`}
              />
            </button>
          ))}
          <button
            onClick={() => onEdit(animal)}
            className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white text-[10px] font-semibold text-slate-700 hover:bg-amber-50 hover:border-amber-200 active:bg-amber-100 transition-colors cursor-pointer touch-manipulation"
          >
            <Pencil className="w-3 h-3 shrink-0" /> Edit
          </button>
        </div>
      </div>

      <div className="hidden md:block p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl ${getCategoryColors(animal.category_code)} flex items-center justify-center shrink-0`}
            >
              <CategoryIcon category={animal.category_code} />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block truncate">
                {labelOf(lookups.categories, animal.category_code)}
              </span>
              <h3 className="text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors truncate">
                {animal.name}
              </h3>
              <p className="text-xs text-slate-500 italic truncate">{animal.species}</p>
            </div>
          </div>
          <StatusBadge
            code={animal.status_code}
            label={labelOf(lookups.statuses, animal.status_code)}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
          <span className="flex items-center gap-1 truncate max-w-[65%]">
            <Box className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {animal.enclosure_label || "Tanpa label kandang"}
          </span>
          <span className="font-medium text-slate-600 shrink-0">
            {animal.age_or_size || "-"}
          </span>
        </div>

        <TaskBox
          label="Makan"
          icon={Utensils}
          info={badges.feeding}
          tone={badges.feeding.tone}
          text={animal.feed_summary}
          date={animal.last_fed}
          timezone={timezone}
          color="bg-emerald-50/50 border border-emerald-100"
        />
        <TaskBox
          label="Substrate"
          icon={Sprout}
          info={badges.substrate}
          tone={badges.substrate.tone}
          text={animal.substrate_summary}
          date={animal.last_substrate_change}
          timezone={timezone}
          color="bg-teal-50/40 border border-teal-100/80"
        />
        {canMolt && (
          <TaskBox
            label={`Terakhir ${getMoltTerm(animal.category_code)}`}
            icon={Sparkles}
            info={badges.molt}
            tone={badges.molt.tone}
            text={animal.molt_summary}
            date={animal.last_molted}
            timezone={timezone}
            color="bg-purple-50/50 border border-purple-100"
          />
        )}
      </div>

      <div className="hidden md:flex px-4 py-3 bg-slate-50/90 border-t border-slate-100 items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onQuickLog(animal, "feeding")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Makan
          </button>
          <button
            onClick={() => onQuickLog(animal, "substrate")}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 transition-colors cursor-pointer"
          >
            Substrate
          </button>
          {canMolt && (
            <button
              onClick={() => onQuickLog(animal, "molt")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200/80 transition-colors cursor-pointer"
            >
              {animal.category_code === "reptil" ? "Shed" : "Molt"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => onViewDetail(animal.id)}
            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
            title="Detail & riwayat"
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
            onClick={() => onArchive(animal)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
            title="Arsipkan"
          >
            <Archive className="w-4 h-4" />
          </button>
        </div>
      </div>

      <PhotoLightbox
        src={preview}
        alt={animal.name}
        onClose={() => setPreview(null)}
      />
    </div>
  );
};
