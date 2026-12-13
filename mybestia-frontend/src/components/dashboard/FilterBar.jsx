import { Search, LayoutGrid, List } from "lucide-react";
import { CATEGORIES, STATUSES } from "../../constants/bestia";

export const FilterBar = ({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  viewMode,
  setViewMode,
}) => (
  <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm">
    <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
      <div className="relative flex-grow max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-400" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama hewan, spesies ilmiah, atau kode kandang..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
        >
          <option value="Semua">Semua Kategori</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer"
        >
          <option value="Semua">Semua Status</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/60 ml-auto sm:ml-0">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "grid"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="hidden sm:inline text-xs">Kartu</span>
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`p-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "table"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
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