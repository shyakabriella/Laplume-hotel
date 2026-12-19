import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import PageHero from "@/components/shared/PageHero";
import AboutStory from "@/components/about/AboutStory";
import AboutExperience from "@/components/about/AboutExperience";
import ApartmentCollection from "@/components/about/ApartmentCollection";
import AboutLocation from "@/components/about/AboutLocation";
import AboutCTA from "@/components/about/AboutCTA";
import "./about.css";

export const metadata: Metadata = {
  title: "About Us",
  description: "Discover 360 View Apartment in Kabeza, Kigali, Rwanda, offering one to five-bedroom apartments for individuals, families and groups.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="about-page">
        <PageHero
          title="About Us"
          eyebrow="Discover 360 View Apartment"
          subtitle="Discover a place to settle in, unwind and experience Kigali at your own pace."
          image="/images/about/about1.jpg"
          breadcrumbLabel="About Us"
          scrollTarget="#story"
        />
        <AboutStory />
        <AboutExperience />
        <ApartmentCollection />
        <AboutLocation />
        <AboutCTA />
      </main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
