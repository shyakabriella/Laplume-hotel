import Reservations from "@/components/reservations/Reservations";
export const metadata = {
  title: "Reservation Calendar | 360 View Apartment Kabeza",
};
export default function Page() {
  return <Reservations view="calendar" />;
}
