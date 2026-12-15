import { useCallback, useEffect, useState } from "react";
import { PawPrint } from "lucide-react";
import { supabase } from "./api/supabase";
import { getOrCreateProfile, fetchLookups } from "./services/bestiaService";
import { LookupsProvider } from "./context/LookupsContext";
import { ToastContainer } from "./components/common/ToastContainer";
import { AppShell } from "./components/layout/AppShell";
import { AuthPage } from "./pages/AuthPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { RemindersPage } from "./pages/RemindersPage";
import { EnclosuresPage } from "./pages/EnclosuresPage";
import { ColoniesPage } from "./pages/ColoniesPage";
import { ArchivePage } from "./pages/ArchivePage";
import { SettingsPage } from "./pages/SettingsPage";
import { navigate, usePath } from "./utils/router";

const AUTH_ROUTES = {
  "/masuk": "login",
  "/daftar": "register",
  "/lupa-sandi": "forgot",
  "/reset-sandi": "reset",
};

const Splash = ({ text = "Memeriksa sesi akun..." }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
    <span className="w-12 h-12 bg-white rounded-2xl border border-slate-200 flex items-center justify-center">
      <PawPrint className="w-6 h-6 text-emerald-600" />
    </span>
    {text}
  </div>
);

export default function App() {
  const path = usePath();
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [lookups, setLookups] = useState(null);
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState("");
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const init = async (nextSession) => {
      setSession(nextSession);
      setBootError("");
      if (!nextSession) {
        setProfile(null);
        setLookups(null);
        setBooting(false);
        return;
      }
      try {
        const [nextProfile, nextLookups] = await Promise.all([
          getOrCreateProfile(nextSession.user),
          fetchLookups(),
        ]);
        if (cancelled) return;
        setProfile(nextProfile);
        setLookups(nextLookups);
      } catch (err) {
        if (!cancelled) {
          setBootError(err.message);
          showToast(err.message, "error");
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) init(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "TOKEN_REFRESHED") {
        setSession(nextSession);
        return;
      }
      if (event === "PASSWORD_RECOVERY") {
        setSession(nextSession);
        setBooting(false);
        navigate("/reset-sandi", { replace: true });
        return;
      }
      if (!cancelled) init(nextSession);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [showToast]);

  const isAuthPath = Object.hasOwn(AUTH_ROUTES, path);
  const isResetPath = path === "/reset-sandi";

  useEffect(() => {
    if (booting) return;
    if (session && isAuthPath && !isResetPath) {
      navigate(profile?.onboarding_done ? "/" : "/onboarding", { replace: true });
    } else if (session && profile?.onboarding_done && path === "/onboarding") {
      navigate("/", { replace: true });
    } else if (!session && !isAuthPath) {
      navigate("/masuk", { replace: true });
    }
  }, [booting, session, profile, isAuthPath, isResetPath, path]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setLookups(null);
    navigate("/masuk");
    showToast("Berhasil keluar akun.", "info");
  };

  const renderPage = () => {
    switch (path) {
      case "/pengingat":
        return <RemindersPage profile={profile} showToast={showToast} />;
      case "/kandang":
        return <EnclosuresPage showToast={showToast} />;
      case "/kultur-pakan":
        return <ColoniesPage showToast={showToast} />;
      case "/arsip":
        return <ArchivePage profile={profile} showToast={showToast} />;
      case "/pengaturan":
        return (
          <SettingsPage
            profile={profile}
            email={session?.user?.email}
            showToast={showToast}
            onProfileChange={setProfile}
          />
        );
      default:
        return (
          <DashboardPage
            profile={profile}
            onProfileChange={setProfile}
            showToast={showToast}
          />
        );
    }
  };

  let content;
  if (booting) {
    content = <Splash />;
  } else if (isResetPath) {
    content = <AuthPage mode="reset" session={session} showToast={showToast} />;
  } else if (isAuthPath) {
    content = (
      <AuthPage
        mode={AUTH_ROUTES[path]}
        session={session}
        showToast={showToast}
      />
    );
  } else if (!session || !profile || !lookups) {
    content = bootError ? (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md text-center shadow-sm">
          <h1 className="text-lg font-bold text-slate-800">
            Gagal memuat data akun
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-4">{bootError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
          >
            Coba lagi
          </button>
        </div>
      </div>
    ) : (
      <Splash text="Memuat data akun..." />
    );
  } else if (!profile.onboarding_done) {
    content = (
      <OnboardingPage
        profile={profile}
        onSaved={setProfile}
        showToast={showToast}
      />
    );
  } else {
    content = (
      <LookupsProvider value={lookups}>
        <AppShell path={path} profile={profile} onLogout={handleLogout}>
          {renderPage()}
        </AppShell>
      </LookupsProvider>
    );
  }

  return (
    <>
      {content}
      <ToastContainer toasts={toasts} />
    </>
  );
}
