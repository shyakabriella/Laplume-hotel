import { api, all } from "@/lib/categories";

export { api, all };

export const PROPERTY_ID =
  "01ma2ew079v5ehzkvw7dn97pz2";

export const UNIT_API =
  `hotels/${PROPERTY_ID}/apartment-units`;

export const CATEGORY_API =
  `hotels/${PROPERTY_ID}/apartment-categories`;

export type UnitStatus =
  | "active"
  | "inactive"
  | "maintenance"
  | "out_of_service";

export type UnitCategory = {
  public_id: string;
  name: string;
  category_code: string;
  bedrooms: number | null;
  bathrooms?: number | null;
  is_active?: boolean;
};

export type ApartmentUnit = {
  public_id: string;
  unit_code: string;
  unit_number: string;
  name: string | null;
  building: string | null;
  floor: string | null;
  max_guests: number | null;
  size_sqm: string | null;
  furnishing: string | null;
  operational_status: UnitStatus;
  description: string | null;
  display_order: number;
  is_archived: boolean;
  category: UnitCategory | null;
  created_at: string;
  updated_at: string;
};

export type UnitStatistics = {
  total: number;
  active: number;
  inactive: number;
  maintenance: number;
  out_of_service: number;
  archived: number;
};

export type UnitHistory = {
  public_id: string;
  action: string;
  previous_status: string | null;
  new_status: string | null;
  reason: string | null;
  performed_by: string | null;
  created_at: string;
};

export type UnitPage = {
  data: ApartmentUnit[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
  };
};

export const statusLabels: Record<UnitStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  maintenance: "Maintenance",
  out_of_service: "Out of Service",
};

export const statusColors: Record<UnitStatus, string> = {
  active: "bg-emerald-50 text-emerald-800",
  inactive: "bg-slate-100 text-slate-700",
  maintenance: "bg-amber-50 text-amber-800",
  out_of_service: "bg-red-50 text-red-800",
};

export async function initializeUnits(
  signal?: AbortSignal
) {
  const response = await api<{
    data: { permissions: string[] };
  }>(
    `auth/hotels/${PROPERTY_ID}/select`,
    "POST",
    undefined,
    signal
  );

  return response.data.permissions;
}
