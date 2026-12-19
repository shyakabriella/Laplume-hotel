import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import "../about/about.css";

export default function ApartmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="about-page">{children}</main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
