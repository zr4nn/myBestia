import { Layers, Utensils, Sparkles, Sprout } from "lucide-react";

export const StatsSection = ({ stats }) => (
  <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">
          Total Koleksi Bestia
        </p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{stats.total}</p>
        <p className="text-xs text-slate-400 mt-1">
          {stats.categoriesCount} kategori aktif
        </p>
      </div>
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
        <Layers className="w-6 h-6" />
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">Makan Hari Ini</p>
        <p className="text-3xl font-bold text-emerald-600 mt-1">
          {stats.fedToday}
        </p>
        <p className="text-xs text-emerald-600/80 font-medium mt-1">
          Jadwal pakan terpenuhi
        </p>
      </div>
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
        <Utensils className="w-6 h-6" />
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">
          Premolt / Puasa / Khusus
        </p>
        <p className="text-3xl font-bold text-amber-600 mt-1">
          {stats.specialStatus}
        </p>
        <p className="text-xs text-slate-400 mt-1">Butuh pemantauan ekstra</p>
      </div>
      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
        <Sparkles className="w-6 h-6" />
      </div>
    </div>

    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">
          Substrate &gt; 30 Hari
        </p>
        <p className="text-3xl font-bold text-teal-700 mt-1">
          {stats.substrateDue}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Waktunya cek kebersihan alas
        </p>
      </div>
      <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
        <Sprout className="w-6 h-6" />
      </div>
    </div>
  </section>
);