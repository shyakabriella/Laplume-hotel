export type Summary = {
  total_businesses: number;
  active_businesses: number;
  suspended_businesses: number;
  pending_onboarding: number;
  completed_onboarding: number;
  total_locations: number;
  total_users: number;
};
type Counts = { total: number; new_this_month: number };
export type Stats = {
  businesses: Counts & { active: number; suspended: number; new_today: number };
  locations: Counts;
  users: Counts & { active: number; not_active: number; new_today: number };
  onboarding: { pending: number; completed: number };
  generated_at: string;
};
export type Month = {
  month: string;
  label: string;
  businesses: number;
  locations: number;
  users: number;
};
export type Business = {
  public_id: string;
  business_reference: string;
  display_name: string;
  business_type: string;
  structure: string;
  onboarding_status: string;
  created_at: string;
};
export type Activity = {
  event: string;
  successful: boolean | 0 | 1;
  created_at: string;
};
export type Data = {
  summary: Summary;
  statistics: Stats;
  charts: { period: string; timezone: string; monthly_growth: Month[] };
  businesses: Business[];
  activities: Activity[];
  profile: {
    name?: string;
    email?: string;
    role?: string;
    photo?: string;
    must_change_password?: boolean;
    workspace?: { businesses?: { name: string }[] };
  };
};
export type Key = keyof Data;
