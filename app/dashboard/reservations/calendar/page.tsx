import Reservations from "@/components/reservations/Reservations";
export const metadata = {
  title: "Reservation Calendar | La Plume Hotel",
};
export default function Page() {
  return <Reservations view="calendar" />;
}
