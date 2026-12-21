import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import PageHero from "@/components/shared/PageHero";
import AboutStory from "@/components/about/AboutStory";
import AboutExperience from "@/components/about/AboutExperience";
import RoomCollection from "@/components/about/RoomCollection";
import AboutLocation from "@/components/about/AboutLocation";
import AboutCTA from "@/components/about/AboutCTA";
import "./about.css";

export const metadata: Metadata = {
  title: "About Us",
  description: "Discover La Plume Hotel in Kigali, Rwanda, offering hotel rooms for individuals, families and groups.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="about-page">
        <PageHero
          title="About Us"
          eyebrow="Discover La Plume Hotel"
          subtitle="Discover a place to settle in, unwind and experience Kigali at your own pace."
          image="/images/about/about1.jpg"
          breadcrumbLabel="About Us"
          scrollTarget="#story"
        />
        <AboutStory />
        <AboutExperience />
        <RoomCollection />
        <AboutLocation />
        <AboutCTA />
      </main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
