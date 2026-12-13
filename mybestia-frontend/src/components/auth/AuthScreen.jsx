import { PawPrint } from "lucide-react";
import { ToastContainer } from "../common/ToastContainer";

export const AuthScreen = ({
  isRegisterMode,
  setIsRegisterMode,
  authForm,
  setAuthForm,
  onSubmit,
  toasts,
}) => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white text-center">
        <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
          <PawPrint className="w-6 h-6 text-emerald-200" />
        </div>
        <h1 className="text-xl font-bold">MyBestia</h1>
        <p className="text-xs text-emerald-100/90 mt-1">
          {isRegisterMode
            ? "Buat akun baru untuk koleksi satwamu"
            : "Masuk untuk mengelola catatan satwamu"}
        </p>
      </div>

      <form onSubmit={onSubmit} className="p-6 space-y-4">
        {isRegisterMode && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Nama Pengguna
            </label>
            <input
              type="text"
              required
              value={authForm.name}
              onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              placeholder="Contoh: Nazran"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
            Email
          </label>
          <input
            type="email"
            required
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            placeholder="nama@email.com"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={authForm.password}
            onChange={(e) =>
              setAuthForm({ ...authForm, password: e.target.value })
            }
            placeholder="Minimal 6 karakter"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
        >
          {isRegisterMode ? "Daftar Sekarang" : "Masuk"}
        </button>
        <p className="text-center text-xs text-slate-500 pt-2">
          {isRegisterMode ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button
            type="button"
            onClick={() => setIsRegisterMode(!isRegisterMode)}
            className="font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            {isRegisterMode ? "Masuk di sini" : "Daftar di sini"}
          </button>
        </p>
      </form>
    </div>

    <ToastContainer toasts={toasts} />
  </div>
);