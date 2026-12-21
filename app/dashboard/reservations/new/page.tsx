import Reservations from "@/components/reservations/Reservations";
export const metadata = {
  title: "New Reservation | La Plume Hotel",
};
export default function Page() {
  return <Reservations view="new" />;
}
