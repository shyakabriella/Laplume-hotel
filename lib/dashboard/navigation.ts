import {
  Users,
  CalendarDays,
  Building2,
  KeyRound,
  Wallet,
  Wrench,
  Globe,
  ChartColumn,
  Shield,
  Settings,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";
type Destination =
  | { label: string; enabled: false }
  | { label: string; enabled: true; href: string };
type Group = { title: string; icon: LucideIcon; items: Destination[] };
function future(title: string, icon: LucideIcon, labels: string[]): Group {
  return {
    title,
    icon,
    items: labels.map((label) => ({ label, enabled: false })),
  };
}
export const navigation: Group[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    items: [{ label: "Overview", enabled: true, href: "/dashboard/" }],
  },
  future("CRM", Users, [
    "Customers",
    "Leads & Enquiries",
    "Sales Pipeline",
    "Communications",
    "Follow-ups",
  ]),
  {
    title: "Reservations",
    icon: CalendarDays,
    items: [
      {
        label: "All Reservations",
        enabled: true,
        href: "/dashboard/reservations/",
      },
      {
        label: "New Reservation",
        enabled: true,
        href: "/dashboard/reservations/new/",
      },
      {
        label: "Reservation Calendar",
        enabled: true,
        href: "/dashboard/reservations/calendar/",
      },
      {
        label: "Arrivals",
        enabled: true,
        href: "/dashboard/reservations/arrivals/",
      },
      {
        label: "Departures",
        enabled: true,
        href: "/dashboard/reservations/departures/",
      },
      {
        label: "Cancelled Reservations",
        enabled: true,
        href: "/dashboard/reservations/cancelled/",
      },
    ],
  },
  {
    title: "Front Desk",
    icon: KeyRound,
    items: [
      {
        label: "Front Desk Overview",
        enabled: true,
        href: "/dashboard/front-desk/",
      },
      {
        label: "Expected Arrivals",
        enabled: true,
        href: "/dashboard/front-desk/arrivals/",
      },
      {
        label: "Check-in",
        enabled: true,
        href: "/dashboard/front-desk/check-in/",
      },
      {
        label: "In-House Guests",
        enabled: true,
        href: "/dashboard/front-desk/in-house/",
      },
      {
        label: "Expected Departures",
        enabled: true,
        href: "/dashboard/front-desk/departures/",
      },
      {
        label: "Check-out",
        enabled: true,
        href: "/dashboard/front-desk/check-out/",
      },
      {
        label: "Stay History",
        enabled: true,
        href: "/dashboard/front-desk/history/",
      },
    ],
  },
  {
    title: "Apartments",
    icon: Building2,
    items: [
      {
        label: "Apartment Categories",
        enabled: true,
        href: "/dashboard/apartment-categories/",
      },
      {
        label: "Apartment Units",
        enabled: true,
        href: "/dashboard/apartment-units/",
      },
      {
        label: "Availability",
        enabled: true,
        href: "/dashboard/availability/",
      },
      {
        label: "Pricing & Rates",
        enabled: true,
        href: "/dashboard/pricing-rates/",
      },
      { label: "Amenities", enabled: true, href: "/dashboard/amenities/" },
      { label: "Maintenance", enabled: true, href: "/dashboard/maintenance/" },
    ],
  },
  future("Long-term Rentals", KeyRound, [
    "Tenants",
    "Contracts",
    "Renewals",
    "Deposits",
  ]),
  future("Finance", Wallet, [
    "Invoices",
    "Payments",
    "Receipts",
    "Expenses",
    "Refunds",
  ]),
  future("Operations", Wrench, ["Housekeeping", "Inventory"]),
  future("Website Management", Globe, [
    "Homepage",
    "About Us",
    "Apartments",
    "Amenities",
    "Gallery",
    "Contact Information",
    "Media Library",
    "SEO Settings",
  ]),
  future("Reports", ChartColumn, [
    "Financial Reports",
    "Reservation Reports",
    "Customer Reports",
    "Operational Reports",
  ]),
  future("Administration", Shield, [
    "Businesses",
    "Locations",
    "Users",
    "Roles & Permissions",
    "Audit Logs",
  ]),
  future("Settings", Settings, [
    "General Settings",
    "Notifications",
    "Integrations",
  ]),
];
