import FloatingActions from "@/components/layout/FloatingActions";
import Footer from "@/components/layout/Footer";
import ContactSection from "@/components/home/ContactSection";
import GallerySection from "@/components/home/GallerySection";
import AmenitiesSection from "@/components/home/AmenitiesSection";
import ApartmentsSection from "@/components/home/ApartmentsSection";
import IntroductionSection from "@/components/home/IntroductionSection";
import Header from "@/components/layout/Header";
import HeroSection from "@/components/home/HeroSection";

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <HeroSection />

        <IntroductionSection />

        <ApartmentsSection />

        <AmenitiesSection />

        <GallerySection />

        <ContactSection />
      </main>

      <Footer />

      <FloatingActions />
    </>
  );
}
