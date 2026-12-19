import { PROPERTY_ID } from "@/lib/units";
export const base = "hotels/" + PROPERTY_ID + "/maintenance";
export const labels = {
  pending: "Pending",
  assigned: "Assigned",
  in_progress: "In Progress",
  on_hold: "On Hold",
  completed: "Completed",
  cancelled: "Cancelled",
};
export type Status = keyof typeof labels;
export const statuses = Object.keys(labels) as Status[];
export const transitions: Record<Status, Status[]> = {
  pending: ["assigned", "in_progress", "cancelled"],
  assigned: ["assigned", "in_progress", "on_hold", "cancelled"],
  in_progress: ["assigned", "on_hold", "completed", "cancelled"],
  on_hold: ["assigned", "in_progress", "cancelled"],
  completed: ["pending"],
  cancelled: ["pending"],
};
export const priorities = ["low", "normal", "high", "emergency"];
export type Evidence = {
  public_id: string;
  kind: string;
  name: string;
  mime: string;
};
export type Ticket = {
  public_id: string;
  reference: string;
  title: string;
  description: string | null;
  category: string;
  type: string;
  priority: string;
  status: Status;
  unit_id: string | null;
  unit_number: string | null;
  common_area: string | null;
  blocks_unit: boolean;
  block_id: string | null;
  start_date: string | null;
  end_date: string | null;
  series: string | null;
  recurrence: string | null;
  staff_id: string | null;
  staff_name: string | null;
  contractor: string | null;
  contact: string | null;
  estimated: string | null;
  materials: string | null;
  labour: string | null;
  other_cost: string | null;
  actual: string | null;
  currency: string;
  completed_at: string | null;
  created_at: string;
  overdue: boolean;
  files: Evidence[];
};
export type Catalog = {
  data: Ticket[];
  staff: { public_id: string; name: string }[];
  units: { public_id: string; unit_number: string }[];
};
export type Entry = {
  before: Ticket | null;
  after: Ticket;
  note: string | null;
  action: string;
  actor: string | null;
  created_at: string;
};
export type Mode = "edit" | "details" | "status" | "entry" | "history";
export type Panel = { mode: Mode; ticket?: Ticket };
export function closed(t: Ticket) {
  return ["completed", "cancelled"].includes(t.status);
}
export function place(t: Ticket) {
  return t.unit_number ? "Apartment " + t.unit_number : t.common_area;
}
export function money(currency: string, value: string | null) {
  return value === null
    ? "—"
    : currency +
        " " +
        Number(value).toLocaleString("en-US", {
          minimumFractionDigits: currency === "USD" ? 2 : 0,
          maximumFractionDigits: 2,
        });
}
export function total(
  data: Ticket[],
  field: "estimated" | "actual",
  currency: string,
) {
  const values = data.filter(
    (t) => t.currency === currency && t[field] != null,
  );
  if (!values.length) return "—";
  const cents = values.reduce(
    (n, t) => n + BigInt(t[field]!.replace(".", "")),
    BigInt(0),
  );
  return (
    (cents / BigInt(100)).toLocaleString("en-US") +
    (currency === "USD"
      ? "." + String(cents % BigInt(100)).padStart(2, "0")
      : "")
  );
}
export function failure(e: unknown) {
  return e instanceof Error ? e.message : "Unable to load maintenance.";
}
