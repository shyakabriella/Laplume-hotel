import { PROPERTY_ID } from "@/lib/units";
export const base = "hotels/" + PROPERTY_ID + "/front-desk";
export type Row = {
  id: string | null;
  booking_id: string;
  reference: string;
  guest_name: string;
  telephone: string | null;
  unit_id: string;
  unit_number: string;
  status: "expected" | "occupied" | "departed";
  start_date: string;
  end_date: string;
  arrived_at: string | null;
  departed_at: string | null;
  expected_at: string | null;
  overdue: boolean;
  currency: string;
  total: number;
  requests: string | null;
  notes: string | null;
  companions: string[];
};
export type Catalog = {
  data: Row[];
  units: { id: string; number: string; status: string }[];
  cleaning: { id: string; number: string }[];
  today: string;
  time: string;
  arrival: string;
  departure: string;
};
export type Stay = {
  public_id: string;
  room_minor: number;
  reservation_minor: number;
  extension_minor: number;
  additional_minor: number;
  registration: {
    keys: string;
    requests: string;
    notes: string;
    arrival_unit: string;
  };
  inspection: null | {
    condition: string;
    damage: string;
    missing: string;
    keys_returned: boolean;
  };
  charges: {
    amount: number;
    reason: string;
    approved_by: string;
    type: string;
  }[];
  extensions: { from: string; to: string; total: number }[];
  guest: {
    email: string;
    telephone: string;
    nationality: string;
    address: string;
  };
  special_requests: string;
  internal_notes: string;
  has_document: boolean;
};
export type EventRow = {
  action: string;
  actor: string;
  created_at: string;
  details: Record<string, unknown>;
};
export type Can = (action: string) => boolean;
