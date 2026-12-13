import { AlertCircle, CheckCircle2 } from "lucide-react";

export const ToastContainer = ({ toasts }) => (
  <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
    {toasts.map((t) => (
      <div
        key={t.id}
        className={`${
          t.type === "error"
            ? "bg-red-600"
            : t.type === "info"
              ? "bg-slate-800"
              : "bg-emerald-800"
        } text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium pointer-events-auto`}
      >
        {t.type === "error" ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span>{t.message}</span>
      </div>
    ))}
  </div>
);