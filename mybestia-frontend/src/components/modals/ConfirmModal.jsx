import { AlertTriangle } from "lucide-react";

export const ConfirmModal = ({ modal, onClose }) => {
  if (!modal.open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-200 p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">{modal.title}</h3>
          <p className="text-sm text-slate-500 mt-2 mb-6">{modal.message}</p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={modal.onConfirm}
              className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer ${
                modal.variant === "emerald"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {modal.confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};