import { useEffect, useState } from "react";
import { PawPrint, MailCheck, ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabase } from "../api/supabase";
import { authErrorMessage } from "../services/bestiaService";
import { navigate } from "../utils/router";
import { inputCls, btnPrimary } from "../components/common/ui";

const LAYOUT = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white text-center">
        <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20">
          <PawPrint className="w-6 h-6 text-emerald-200" />
        </div>
        <h1 className="text-xl font-bold">MyBestia</h1>
        <p className="text-sm font-medium mt-2">{title}</p>
        <p className="text-xs text-emerald-100/90 mt-1">{subtitle}</p>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const Field = ({ label, ...props }) => (
  <label className="block">
    <span className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
      {label}
    </span>
    <input className={inputCls} {...props} />
  </label>
);

export const AuthPage = ({ mode, session, showToast }) => {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifyEmail, setVerifyEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const redirectTo = `${window.location.origin}/masuk`;

  const handleError = (err) => setError(authErrorMessage(err));

  const submitLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      });
      if (err) throw err;
    } catch (err) {
      if ((err?.message || "").toLowerCase().includes("email not confirmed")) {
        setVerifyEmail(form.email.trim());
        setCooldown(0);
      } else {
        handleError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    setLoading(true);
    try {
      const { data, error: err } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: { display_name: form.name.trim() },
          emailRedirectTo: redirectTo,
        },
      });
      if (err) throw err;
      if (!data.session) {
        setVerifyEmail(form.email.trim());
        setCooldown(60);
      }
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    if (cooldown) return;
    try {
      const { error: err } = await supabase.auth.resend({
        type: "signup",
        email: verifyEmail,
        options: { emailRedirectTo: redirectTo },
      });
      if (err) throw err;
      setCooldown(60);
      showToast("Email verifikasi dikirim ulang.");
    } catch (err) {
      showToast(authErrorMessage(err), "error");
    }
  };

  const submitForgot = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(
        form.email.trim(),
        { redirectTo: `${window.location.origin}/reset-sandi` },
      );
      if (err) throw err;
      setSent(true);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.updateUser({
        password: form.password,
      });
      if (err) throw err;
      await supabase.auth.signOut();
      showToast("Sandi berhasil diperbarui. Silakan masuk.");
      navigate("/masuk");
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const oauthGoogle = async () => {
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (err) showToast(authErrorMessage(err), "error");
  };

  if (mode === "reset" && !session) {
    return (
      <LAYOUT title="Tautan reset kedaluwarsa" subtitle="Minta tautan baru untuk melanjutkan">
        <button className={`${btnPrimary} w-full`} onClick={() => navigate("/lupa-sandi")}>
          Kembali ke lupa sandi
        </button>
      </LAYOUT>
    );
  }

  if (verifyEmail) {
    return (
      <LAYOUT
        title="Cek email untuk verifikasi"
        subtitle={`Kami mengirim tautan verifikasi ke ${verifyEmail}`}
      >
        <div className="text-center space-y-4">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
            <MailCheck className="w-7 h-7" />
          </div>
          <p className="text-sm text-slate-600">
            Buka tautan di email tersebut, lalu masuk ke MyBestia. Cek folder spam
            bila belum terlihat.
          </p>
          <button
            onClick={resendVerification}
            disabled={cooldown > 0}
            className={`${btnPrimary} w-full`}
          >
            {cooldown > 0 ? `Kirim ulang dalam ${cooldown} detik` : "Kirim ulang email"}
          </button>
          <button
            onClick={() => navigate("/masuk")}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Sudah verifikasi? Masuk
          </button>
        </div>
      </LAYOUT>
    );
  }

  const titles = {
    login: ["Masuk", "Kelola catatan perawatan satwamu"],
    register: ["Daftar", "Buat akun baru untuk koleksi satwamu"],
    forgot: ["Lupa sandi", "Masukkan email untuk menerima tautan reset"],
    reset: ["Sandi baru", "Buat kata sandi baru untuk akunmu"],
  };
  const [title, subtitle] = titles[mode] || titles.login;

  return (
    <LAYOUT title={title} subtitle={subtitle}>
      {error && (
        <p className="mb-4 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
          {error}
        </p>
      )}

      {mode === "login" && (
        <form onSubmit={submitLogin} className="space-y-4">
          <Field
            label="Email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Field
            label="Kata sandi"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Kata sandi"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => navigate("/lupa-sandi")}
              className="font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              Lupa sandi?
            </button>
            <button
              type="button"
              onClick={() => navigate("/daftar")}
              className="font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Daftar
            </button>
          </div>
        </form>
      )}

      {mode === "register" && (
        <form onSubmit={submitRegister} className="space-y-4">
          <Field
            label="Nama tampilan"
            required
            placeholder="Contoh: Nazran"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Field
            label="Email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Field
            label="Kata sandi"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
            {loading ? "Memproses..." : "Daftar sekarang"}
          </button>
          <p className="text-center text-xs text-slate-500">
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => navigate("/masuk")}
              className="font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Masuk
            </button>
          </p>
        </form>
      )}

      {mode === "forgot" && (
        <form onSubmit={submitForgot} className="space-y-4">
          {sent ? (
            <div className="text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <p className="text-sm text-slate-600">
                Jika email terdaftar, tautan reset sudah dikirim. Periksa kotak
                masuk dan folder spam.
              </p>
            </div>
          ) : (
            <>
              <Field
                label="Email"
                type="email"
                required
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
                {loading ? "Mengirim..." : "Kirim tautan reset"}
              </button>
            </>
          )}
          <p className="text-center">
            <button
              type="button"
              onClick={() => navigate("/masuk")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke masuk
            </button>
          </p>
        </form>
      )}

      {mode === "reset" && (
        <form onSubmit={submitReset} className="space-y-4">
          <Field
            label="Sandi baru"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <Field
            label="Konfirmasi sandi"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Ulangi sandi baru"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          />
          <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
            {loading ? "Menyimpan..." : "Simpan sandi baru"}
          </button>
        </form>
      )}

      {(mode === "login" || mode === "register") && (
        <>
          <div className="my-4 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-px flex-1 bg-slate-200" /> atau{" "}
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <button
            type="button"
            onClick={oauthGoogle}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold flex items-center justify-center">
              G
            </span>
            Lanjutkan dengan Google
          </button>
        </>
      )}
    </LAYOUT>
  );
};
