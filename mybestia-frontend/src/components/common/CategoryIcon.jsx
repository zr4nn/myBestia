import {
  PawPrint,
  Turtle,
  Shell,
  Droplets,
  Cat,
  Bird,
} from "lucide-react";
import { CATEGORY_META } from "../../constants/bestia";

const ICONS = {
  reptil: Turtle,
  amfibi: Droplets,
  invertebrata: Shell,
  mamalia: Cat,
  burung: Bird,
  lainnya: PawPrint,
};

export const CategoryIcon = ({ category, className = "w-5 h-5" }) => {
  const Icon = ICONS[category] || PawPrint;
  return <Icon className={className} />;
};

export const getCategoryColors = (category) =>
  CATEGORY_META[category]?.color || "bg-emerald-100 text-emerald-700";
