import Reservations from "@/components/reservations/Reservations";
export const metadata = {
  title: "All Reservations | La Plume Hotel",
};
export default function Page() {
  return <Reservations view="all" />;
}
