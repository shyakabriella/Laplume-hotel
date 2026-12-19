import { PROPERTY_ID } from "./units";
export const pricingPath = "hotels/" + PROPERTY_ID + "/pricing-rates";
export const periods = ["nightly", "weekly", "monthly", "yearly"];
export const kinds = {
  base: "Standard",
  weekend: "Weekend",
  seasonal: "Seasonal",
  promotion: "Promotion",
  extended: "Extended stay",
};
export type Kind = keyof typeof kinds;
export function discount(kind: Kind) {
  return kind === "promotion" || kind === "extended";
}
export type Target = { public_id: string; name: string; category?: string };
export type Rate = {
  public_id: string;
  name: string;
  scope: "category" | "unit";
  label: string;
  target: string;
  kind: Kind;
  currency: string;
  amount: string;
  period: string;
  minimum_nights: number;
  start_date: string | null;
  end_date: string | null;
  active: boolean;
};
export type Catalog = { data: Rate[]; categories: Target[]; units: Target[] };
export type Quote = {
  currency: string;
  minor_units: number;
  nights: number;
  subtotal: number;
  discount: number;
  total: number;
  lines: {
    from: string;
    to: string;
    scope: string;
    kind: Kind;
    rate: string;
    amount: number;
    offer: string | null;
    basis_points: number | null;
    discount: number;
    total: number;
  }[];
};
export type Change = {
  action: string;
  created_at: string;
  actor: string | null;
  before: Rate | null;
  after: Rate;
};
export function price(rate: Rate) {
  return discount(rate.kind)
    ? rate.amount + "% · " + rate.currency
    : rate.currency +
        " " +
        Number(rate.amount).toLocaleString("en-US", {
          minimumFractionDigits: rate.currency === "USD" ? 2 : 0,
        });
}
export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Unable to complete this request.";
}
