import { X } from "lucide-react";

export const inputCls =
  "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500";
export const selectCls = `${inputCls} cursor-pointer`;
export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";
export const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer disabled:opacity-60";
export const btnDanger =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer disabled:opacity-60";

export const Modal = ({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  color = "from-emerald-800 to-teal-700",
  maxWidth = "max-w-2xl",
  children,
  footer,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        <div
          className={`relative bg-white rounded-2xl shadow-xl w-full ${maxWidth} border border-slate-200 overflow-hidden`}
        >
          <div
            className={`bg-gradient-to-r ${color} px-5 sm:px-6 py-4 text-white flex items-start justify-between gap-3`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {Icon && <Icon className="w-5 h-5 shrink-0 text-white/80" />}
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-white/80 truncate">{subtitle}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto">{children}</div>
          {footer && (
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
