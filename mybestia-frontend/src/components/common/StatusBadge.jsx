export const StatusBadge = ({ status }) => {
  const styles = {
    Sehat: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Premolt / Shedding": "bg-purple-50 text-purple-700 border-purple-200",
    "Puasa / Fasting": "bg-amber-50 text-amber-700 border-amber-200",
    "Butuh Perawatan": "bg-rose-50 text-rose-700 border-rose-200",
  };
  const dots = {
    Sehat: "bg-emerald-500",
    "Premolt / Shedding": "bg-purple-500",
    "Puasa / Fasting": "bg-amber-500",
    "Butuh Perawatan": "bg-rose-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[status] || styles["Sehat"]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${dots[status] || dots["Sehat"]}`}
      />
      {status}
    </span>
  );
};