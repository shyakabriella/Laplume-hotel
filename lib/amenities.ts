import {
  Wifi,
  Car,
  CookingPot,
  Tv,
  ShieldCheck,
  Sparkles,
  Plane,
  WashingMachine,
  Waves,
  Utensils,
  Snowflake,
  Sun,
  Dumbbell,
  Trees,
  Wine,
  ShowerHead,
  CircleHelp,
} from "lucide-react";

import amenities from "@/content/amenities.json";

const icons = {
  Wifi,
  Car,
  CookingPot,
  Tv,
  ShieldCheck,
  Sparkles,
  Plane,
  WashingMachine,
  Waves,
  Utensils,
  Snowflake,
  Sun,
  Dumbbell,
  Trees,
  Wine,
  ShowerHead,
};

export const availableAmenities = amenities.filter(item => item.available);

export function amenityIcon(name: string) {
  return icons[name as keyof typeof icons] || CircleHelp;
}
