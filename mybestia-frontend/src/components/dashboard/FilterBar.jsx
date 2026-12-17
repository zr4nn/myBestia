import { useState } from "react";
import { Search, LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { useLookups } from "../../context/LookupsContext";

const filterSelectCls =
  "w-full shrink-0 h-10 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer lg:h-auto lg:w-auto lg:px-3.5 lg:py-2.5 lg:rounded-xl lg:text-sm";

export const FilterBar = ({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  filterEnclosure,
  setFilterEnclosure,
  enclosures,
  viewMode,
  setViewMode,
}) => {
  const lookups = useLookups();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters = [filterCategory, filterStatus, filterEnclosure].filter(
    (value) => value !== "Semua",
  ).length;

  return (
    <section className="lg:bg-white lg:rounded-2xl lg:p-5 lg:border lg:border-slate-200/80 lg:shadow-sm">
      <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center lg:gap-4 lg:justify-between">
        <div className="col-span-2 flex items-center gap-2 lg:col-span-1 lg:flex-1 lg:max-w-md">
          <div className="relative flex-1 min-w-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, spesies, atau kandang..."
              className="w-full h-10 pl-9 pr-3 py-0 bg-white lg:bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 lg:h-auto lg:pl-10 lg:pr-4 lg:py-2.5"
            />
          </div>

          <button
            onClick={() => setFiltersOpen((open) => !open)}
            aria-label="Filter hewan"
            className={`relative h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer lg:hidden ${
              filtersOpen || activeFilters > 0
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white border-slate-200 text-slate-600"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeFilters > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-amber-400 text-[10px] font-bold text-amber-950 flex items-center justify-center">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <div
          className={`${
            filtersOpen ? "grid" : "hidden"
          } col-span-2 grid-cols-2 gap-2 lg:contents`}
        >
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className={filterSelectCls}
          >
            <option value="Semua">Semua kategori</option>
            {lookups.categories.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={filterSelectCls}
          >
            <option value="Semua">Semua status</option>
            {lookups.statuses.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={filterEnclosure}
            onChange={(e) => setFilterEnclosure(e.target.value)}
            className={filterSelectCls}
          >
            <option value="Semua">Semua kandang</option>
            {enclosures.map((enc) => (
              <option key={enc.id} value={enc.id}>
                {enc.code_or_label}
              </option>
            ))}
          </select>

          <div className="flex items-center lg:ml-auto">
            <div className="bg-slate-100 p-0.5 rounded-lg lg:rounded-xl flex items-center border border-slate-200/60">
              <button
                onClick={() => setViewMode("grid")}
                aria-label="Tampilan kartu"
                className={`p-1.5 lg:p-2 rounded-md lg:rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden lg:inline text-xs">Kartu</span>
              </button>
              <button
                onClick={() => setViewMode("table")}
                aria-label="Tampilan tabel"
                className={`p-1.5 lg:p-2 rounded-md lg:rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden lg:inline text-xs">Tabel</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
