import { PROPERTY_ID } from "../units";
import {
  Wifi,
  Car,
  ParkingSquare,
  CookingPot,
  Tv,
  Snowflake,
  Brush,
  WashingMachine,
  Plane,
  ShieldCheck,
  Fence,
  BedDouble,
  Coffee,
  Utensils,
  Refrigerator,
  Microwave,
  Wind,
  ShowerHead,
  Bath,
  KeyRound,
  Lock,
  Camera,
  Monitor,
  Dumbbell,
  Waves,
  Sun,
  Trees,
  Plug,
  Accessibility,
  Dog,
  Flame,
  Phone,
  ConciergeBell,
  House,
  Star,
  Armchair,
  Bus,
  ShoppingBag,
  Briefcase,
  Heart,
  Check,
} from "lucide-react";
export const icons = {
  Wifi,
  Car,
  ParkingSquare,
  CookingPot,
  Tv,
  Snowflake,
  Brush,
  WashingMachine,
  Plane,
  ShieldCheck,
  Fence,
  BedDouble,
  Coffee,
  Utensils,
  Refrigerator,
  Microwave,
  Wind,
  ShowerHead,
  Bath,
  KeyRound,
  Lock,
  Camera,
  Monitor,
  Dumbbell,
  Waves,
  Sun,
  Trees,
  Plug,
  Accessibility,
  Dog,
  Flame,
  Phone,
  ConciergeBell,
  House,
  Star,
  Armchair,
  Bus,
  ShoppingBag,
  Briefcase,
  Heart,
  Check,
};
export const iconKeywords: Record<string, string> = {
  Wifi: "wi-fi internet wireless",
  Car: "parking transport",
  CookingPot: "kitchen",
  Tv: "television",
  Snowflake: "air conditioning cooling",
  Brush: "housekeeping cleaning",
  WashingMachine: "laundry",
  Plane: "airport transfer",
  ShieldCheck: "security",
  Fence: "balcony balconies",
  Waves: "pool swimming",
  Dumbbell: "gym fitness",
  Trees: "garden outdoor",
  Accessibility: "wheelchair",
};
export const base = "hotels/" + PROPERTY_ID + "/amenities";
export type Target = { public_id: string; name: string; category?: string };
export type Group = Target & {
  description: string | null;
  display_order: number;
};
export type Scope = "property" | "category" | "unit";
export type Assignment = { scope: Scope; target: string; included: boolean };
export type Amenity = Group & {
  group: Group;
  icon: keyof typeof icons;
  paid: boolean;
  price: string | null;
  currency: string | null;
  frequency: string | null;
  active: boolean;
  published: boolean;
  featured: boolean;
  assignments: Assignment[];
};
export type Catalog = {
  data: Amenity[];
  groups: Group[];
  categories: Target[];
  units: Target[];
};
export type Panel = {
  mode: "edit" | "group" | "toggle" | "assign" | "history";
  item?: Amenity;
  group?: Group;
};
export type Entry = {
  action: string;
  created_at: string;
  actor: string | null;
  before: Group | Amenity | null;
  after: Group | Amenity;
};
export function effective(item: Amenity, category?: string, unit?: string) {
  const rows = item.assignments;
  return (
    rows.find((r) => r.scope === "unit" && r.target === unit) ??
    rows.find((r) => r.scope === "category" && r.target === category) ??
    rows.find((r) => r.scope === "property")
  );
}
export function cost(
  item: Pick<Amenity, "paid" | "currency" | "price" | "frequency">,
) {
  return item.paid
    ? [
        item.price
          ? item.currency + " " + item.price
          : "Paid · price on request",
        item.frequency?.replaceAll("_", " "),
      ]
        .filter(Boolean)
        .join(" ")
    : "Free";
}
export function failure(e: unknown) {
  return e instanceof Error ? e.message : "Unable to complete the request.";
}
