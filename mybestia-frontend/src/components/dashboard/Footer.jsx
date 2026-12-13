import { Database } from "lucide-react";

export const Footer = () => (
  <footer className="bg-white border-t border-slate-200/80 py-5 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
      <p>
        &copy; 2026{" "}
        <span className="font-semibold text-emerald-700">MyBestia</span> —
        Catatan Harian Pakan, Substrate & Perawatan Satwa.
      </p>
      <p className="flex items-center gap-1">
        <Database className="w-3.5 h-3.5 text-emerald-600" />
        <span>Terhubung ke Supabase Cloud</span>
      </p>
    </div>
  </footer>
);