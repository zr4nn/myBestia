import { STATUS_DOTS, STATUS_STYLES } from "../../constants/bestia";

export const StatusBadge = ({ code, label }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
      STATUS_STYLES[code] || "bg-slate-50 text-slate-600 border-slate-200"
    }`}
  >
    <span
      className={`w-1.5 h-1.5 rounded-full ${STATUS_DOTS[code] || "bg-slate-400"}`}
    />
    {label || code}
  </span>
);
