import { Search, LayoutGrid, List } from "lucide-react";
import { useLookups } from "../../context/LookupsContext";

const filterSelectCls =
  "shrink-0 h-9 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer sm:h-auto sm:px-3.5 sm:py-2.5 sm:rounded-xl sm:text-sm";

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
  return (
    <section className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-4 lg:p-5 border border-slate-200/80 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-2 sm:gap-3 lg:gap-4 lg:justify-between lg:items-center">
        <div className="relative w-full lg:flex-grow lg:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-2.5 sm:pl-3.5 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, spesies, atau kandang..."
            className="w-full h-9 pl-9 pr-3 py-0 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 sm:h-auto sm:pl-10 sm:pr-4 sm:py-2.5 sm:rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 lg:flex-wrap lg:gap-3">
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5 min-w-0 sm:gap-2 lg:contents">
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
          </div>

          <div className="bg-slate-100 p-0.5 sm:p-1 rounded-lg sm:rounded-xl flex items-center border border-slate-200/60 shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Kartu</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Tabel</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
