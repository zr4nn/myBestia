import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal, btnSecondary } from "./ui";

export const useConfirm = () => {
  const [state, setState] = useState(null);

  const confirm = (options) =>
    new Promise((resolve) => setState({ ...options, resolve }));

  const finish = (result) => {
    state?.resolve(result);
    setState(null);
  };

  const dialog = (
    <Modal
      open={!!state}
      onClose={() => finish(false)}
      title={state?.title || "Konfirmasi"}
      icon={AlertTriangle}
      color="from-rose-700 to-rose-600"
      maxWidth="max-w-md"
    >
      <p className="text-sm text-slate-600">{state?.message}</p>
      <div className="mt-6 flex gap-3">
        <button className={`${btnSecondary} flex-1`} onClick={() => finish(false)}>
          Batal
        </button>
        <button
          className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer ${
            state?.variant === "emerald"
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-rose-600 hover:bg-rose-700"
          }`}
          onClick={() => finish(true)}
        >
          {state?.confirmText || "Ya, Lanjutkan"}
        </button>
      </div>
    </Modal>
  );

  return { confirm, dialog };
};
