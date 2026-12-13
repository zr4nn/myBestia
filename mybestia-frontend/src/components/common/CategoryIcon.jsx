import {
  PawPrint,
  Bug,
  Turtle,
  Shell,
  Droplets,
  Cat,
  Bird,
} from "lucide-react";

export const CategoryIcon = ({ category, className = "w-5 h-5" }) => {
  switch (category) {
    case "Tarantula / Arachnid":
      return <Bug className={className} />;
    case "Reptil":
      return <Turtle className={className} />;
    case "Isopod / Invertebrata":
      return <Shell className={className} />;
    case "Amfibi":
      return <Droplets className={className} />;
    case "Hewan Rumahan":
      return <Cat className={className} />;
    case "Burung / Lainnya":
      return <Bird className={className} />;
    default:
      return <PawPrint className={className} />;
  }
};

export const getCategoryColors = (category) => {
  const map = {
    "Tarantula / Arachnid": "bg-amber-100 text-amber-700",
    Reptil: "bg-lime-100 text-lime-700",
    "Isopod / Invertebrata": "bg-teal-100 text-teal-700",
    Amfibi: "bg-cyan-100 text-cyan-700",
    "Hewan Rumahan": "bg-emerald-100 text-emerald-700",
    "Burung / Lainnya": "bg-sky-100 text-sky-700",
  };
  return map[category] || "bg-emerald-100 text-emerald-700";
};