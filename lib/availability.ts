import {
  api,
  all,
  PROPERTY_ID,
  CATEGORY_API,
  initializeUnits,
} from "@/lib/units";

export { api, all, CATEGORY_API };

export const AVAILABILITY_API =
  `hotels/${PROPERTY_ID}/availability`;

export const initializeAvailability = initializeUnits;

export type BlockType =
  | "maintenance"
  | "renovation"
  | "owner_use"
  | "administrative"
  | "other";

export type OperationalStatus =
  | "active"
  | "inactive"
  | "maintenance"
  | "out_of_service";

export type CalendarBlock = {
  public_id: string;
  title: string;
  block_type: BlockType | "occupied" | "reserved" | "hold";
  start_date: string;
  end_date: string;
  status: "active" | "cancelled";
};

export type AvailabilityBlock = CalendarBlock & {
  block_type: BlockType;
  maintenance_reference?: string | null;
  reason: string;
  internal_notes: string | null;
  duration_days: number;
  created_by?: string | null;
  updated_by?: string | null;
  cancelled_by?: string | null;
  cancellation_reason?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  updated_at: string;
  unit: {
    public_id: string;
    unit_number: string;
    unit_code: string;
    name: string | null;
    category: string | null;
  };
};

export type CalendarUnit = {
  public_id: string;
  unit_number: string;
  unit_code: string;
  name: string | null;
  building: string | null;
  floor: string | null;
  max_guests: number | null;
  operational_status: OperationalStatus;
  available_for_period: boolean;
  category: {
    public_id: string | null;
    name: string | null;
    bedrooms: number | null;
  };
  blocks: CalendarBlock[];
};

export type AvailabilityCategory = {
  public_id: string;
  name: string;
};

export type AvailabilityStatistics = {
  start_date: string;
  end_date: string;
  total_units: number;
  active_units: number;
  available_units: number;
  blocked_units: number;
  maintenance_units: number;
  inactive_units: number;
  out_of_service_units: number;
  unavailable_units: number;
  availability_percentage: number;
};

export type AvailabilityHistory = {
  public_id: string;
  action: string;
  previous_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  reason: string | null;
  performed_by: string | null;
  created_at: string;
};

export const blockLabels: Record<BlockType, string> = {
  maintenance: "Maintenance",
  renovation: "Renovation",
  owner_use: "Owner use",
  administrative: "Administrative",
  other: "Other",
};

export const statusLabels: Record<string, string> = {
  available: "Available",
  occupied:"Occupied",reserved: "Reserved",
  hold: "Temporary hold",
  maintenance: "Maintenance",
  renovation: "Renovation",
  owner_use: "Owner use",
  administrative: "Administrative",
  other: "Other block",
  inactive: "Inactive",
  out_of_service: "Out of service",
};

export const blockOptions = Object.entries(blockLabels) as [
  BlockType,
  string,
][];

export function kigaliToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Kigali",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dateObject(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export function dateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number): string {
  const date = dateObject(value);

  date.setUTCDate(date.getUTCDate() + days);

  return dateString(date);
}

export function startOfMonth(value: string): string {
  return value.slice(0, 7) + "-01";
}

export function addMonths(value: string, months: number): string {
  const date = dateObject(startOfMonth(value));

  date.setUTCMonth(date.getUTCMonth() + months);

  return dateString(date);
}

export function startOfWeek(value: string): string {
  const day = dateObject(value).getUTCDay();

  return addDays(value, day === 0 ? -6 : 1 - day);
}

export function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
): string {
  return dateObject(value).toLocaleDateString("en-GB", {
    ...options,
    timeZone: "UTC",
  });
}

export function calendarDays(
  start: string,
  end: string,
): string[] {
  const days: string[] = [];

  for (
    let day = start;
    day < end && days.length < 366;
    day = addDays(day, 1)
  ) {
    days.push(day);
  }

  return days;
}

export function blockForDay(
  unit: CalendarUnit,
  day: string,
): CalendarBlock | undefined {
  return unit.blocks.find(
    (block) =>
      block.status === "active" &&
      block.start_date <= day &&
      block.end_date > day,
  );
}

export function dayStatus(
  unit: CalendarUnit,
  day: string,
): string {
  if (unit.operational_status !== "active") {
    return unit.operational_status;
  }

  return blockForDay(unit, day)?.block_type ?? "available";
}

export async function saveBlock(
  values: Record<string, string>,
  blockId?: string,
) {
  const body = new FormData();

  Object.entries(values).forEach(([key, value]) => {
    body.set(key, value);
  });

  if (blockId) {
    body.set("_method", "PATCH");
  }

  return api<{
    data: AvailabilityBlock;
    message: string;
  }>(
    blockId
      ? `${AVAILABILITY_API}/blocks/${blockId}`
      : `${AVAILABILITY_API}/blocks`,
    "POST",
    body,
  );
}

export async function cancelBlock(
  blockId: string,
  reason: string,
) {
  const body = new FormData();

  body.set("_method", "PATCH");
  body.set("reason", reason);

  return api<{
    data: AvailabilityBlock;
    message: string;
  }>(
    `${AVAILABILITY_API}/blocks/${blockId}/cancel`,
    "POST",
    body,
  );
}
