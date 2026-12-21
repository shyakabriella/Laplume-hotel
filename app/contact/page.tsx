import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import PageHero from "@/components/shared/PageHero";
import ContactSection from "@/components/home/ContactSection";
import StayEnquiry from "@/components/contact/StayEnquiry";
import { Action } from "@/components/about/Motion";
import "../about/about.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Find La Plume Hotel in Kigali, Rwanda. Explore the neighborhood and prepare an enquiry about room availability, rates and directions.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="about-page">
        <PageHero
          title="Contact Us"
          eyebrow="La Plume Hotel"
          subtitle="Find La Plume Hotel at 4 KG 621 St, Kigali."
          image="/images/hero/hero2.jpg"
          breadcrumbLabel="Contact Us"
          scrollTarget="#contact"
        />
        <ContactSection standalone />
        <section id="enquiry" className="bg-[var(--paper)] lg:scroll-mt-25">
          <div className="wrap">
            <p className="eyebrow">Stay enquiries</p>
            <h2>Tell us about <em>your plans</em></h2>
            <p className="copy mt-5 max-w-2xl">
              Choose a room, add your dates if you know them and include any questions.
              Preparing a message does not reserve a room.
            </p>
            <StayEnquiry />
          </div>
        </section>
        <section className="inverse relative isolate bg-[#030164] text-center text-white">
          <img src="/images/hero/hero1.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-30" />
          <div className="wrap">
            <p className="eyebrow">Our collection</p>
            <h2 className="mb-8">Still <em>deciding?</em></h2>
            <Action href="/rooms/" variant="white">Explore Rooms</Action>
          </div>
        </section>
      </main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
