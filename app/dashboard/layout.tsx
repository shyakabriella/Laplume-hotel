import DashboardShell from "@/components/dashboard/DashboardShell";
import "./dashboard.css";
export const metadata = { title: "Administration" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
