import Reservations from "@/components/reservations/Reservations";
export const metadata = {
  title: "Cancelled Reservations | 360 View Apartment Kabeza",
};
export default function Page() {
  return <Reservations view="cancelled" />;
}
