import { PROPERTY_ID } from "@/lib/units";
import type { Quote } from "@/lib/pricing";
export const base = "hotels/" + PROPERTY_ID + "/reservations";
export const home = "/dashboard/reservations/";
export const sources = {
  direct: "Direct booking",
  website: "Website",
  walk_in: "Walk-in",
  telephone: "Telephone",
  whatsapp: "WhatsApp",
  booking_com: "Booking.com",
  airbnb: "Airbnb",
  travel_agency: "Travel agency",
  other: "Other",
};
export const statuses = {
  checked_in: "Checked-in",
  checked_out: "Checked-out",
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  no_show: "No-show",
};
export const views = {
  all: "All Reservations",
  new: "New Reservation",
  calendar: "Reservation Calendar",
  arrivals: "Arrivals",
  departures: "Departures",
  cancelled: "Cancelled Reservations",
};
export type View = keyof typeof views;
export type Room = {
  public_id: string;
  category: string;
  category_id: string;
  unit_number: string;
  capacity: number | null;
  stay_status?: string;
  stay_start?: string;
  stay_end?: string;
};
export type StayQuote = Quote & { unit: Room };
export type Booking = {
  public_id: string;
  reference: string;
  guest_name: string;
  start_date: string;
  end_date: string;
  adults: number;
  children: number;
  currency: string;
  period: string;
  total_minor: number;
  calculated_minor: number;
  source: keyof typeof sources;
  status: keyof typeof statuses;
  hold_until: string | null;
  confirmed_at: string | null;
  units: Room[];
};
export type Guest = {
  guest_name: string;
  email?: string;
  telephone?: string;
  nationality?: string;
  address?: string;
};
export type Details = Booking & {
  guest: Guest;
  guest_id: string;
  special_requests: string | null;
  internal_notes: string | null;
  override_reason: string | null;
  quotes: StayQuote[];
};
export type Revision = {
  snapshot: Details;
  actor: string | null;
  action: string;
  created_at: string;
  reason: string | null;
};
export type Access = (permission: string) => boolean;
export function amount(currency: string, n: number) {
  return (
    currency +
    " " +
    (n / (currency === "USD" ? 100 : 1)).toLocaleString("en-US", {
      minimumFractionDigits: currency === "USD" ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}
export function stamp(s: string) {
  return (
    new Date(s).toLocaleString("en-GB", { timeZone: "Africa/Kigali" }) +
    " Kigali"
  );
}
export function rooms(b: Booking) {
  return b.units.map((u) => u.unit_number).join(", ");
}
export function failure(e: unknown) {
  return e instanceof Error ? e.message : "Reservation request failed.";
}
