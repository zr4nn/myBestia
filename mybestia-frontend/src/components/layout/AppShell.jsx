import {
  Home,
  Bell,
  Boxes,
  Bug,
  Archive,
  Settings,
  PawPrint,
  LogOut,
} from "lucide-react";
import { navigate } from "../../utils/router";

const NAV = [
  { to: "/", label: "Koleksi", icon: Home },
  { to: "/pengingat", label: "Pengingat", icon: Bell },
  { to: "/kandang", label: "Kandang", icon: Boxes },
  { to: "/kultur-pakan", label: "Kultur", icon: Bug },
  { to: "/arsip", label: "Arsip", icon: Archive },
  { to: "/pengaturan", label: "Atur", icon: Settings },
];

export const AppShell = ({ path, profile, onLogout, children }) => (
  <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
    <header className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 text-white shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-3 text-left cursor-pointer"
        >
          <span className="bg-white/15 p-2 rounded-xl border border-white/20">
            <PawPrint className="w-6 h-6 text-emerald-200" />
          </span>
          <span>
            <span className="block text-lg font-bold leading-tight">MyBestia</span>
            <span className="block text-[11px] text-emerald-100/90">
              Halo, {profile.display_name || "Kolektor"}
            </span>
          </span>
        </button>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/20 border border-white/20 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>

    <div className="max-w-7xl mx-auto flex">
      <aside className="hidden lg:block w-56 shrink-0 py-6 pr-4">
        <nav className="space-y-1 sticky top-24">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = path === to;
            return (
              <button
                key={to}
                onClick={() => navigate(to)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-emerald-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-2 py-6 pb-24 lg:pb-10">
        {children}
      </main>
    </div>

    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200">
      <div className="grid grid-cols-6">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = path === to;
          return (
            <button
              key={to}
              onClick={() => navigate(to)}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium cursor-pointer ${
                active ? "text-emerald-700" : "text-slate-500"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-emerald-600" : ""}`} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  </div>
);
