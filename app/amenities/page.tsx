import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import PageHero from "@/components/shared/PageHero";
import { Action, Reveal } from "@/components/about/Motion";
import AmenityEnquiry from "@/components/amenities/AmenityEnquiry";
import { PublishedIntro, PublishedAmenities, PublishedProvider } from "@/components/amenities/PublishedAmenities";
import "../about/about.css";

export const metadata: Metadata = {
  title: "Amenities",
  description: "Plan your stay at 360 View Apartment in Kabeza, Kigali. Check amenity information and prepare questions for your preferred apartment.",
};

export default function AmenitiesPage() {
  return (
    <>
      <Header />
      <main className="about-page">
        <PageHero
          title="Amenities"
          eyebrow="360 View Apartment"
          subtitle="Plan the details of your stay in Kabeza, Kigali."
          breadcrumbLabel="Amenities"
          image="/images/hero/hero1.jpg"
          scrollTarget="#facilities"
        />
        <PublishedProvider>
        <section id="facilities" className="bg-[var(--paper)]">
          <div className="wrap">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-[8%]">
              <Reveal>
                <p className="eyebrow">Facilities &amp; services</p>
                <h2>What’s <em>included?</em></h2>
                <PublishedIntro />
                <p className="copy mt-4 mb-8">
                  Our photographs are examples. The furnishings and equipment shown may differ from those in your apartment.
                </p>
                <Action href="#questions">Prepare your questions</Action>
              </Reveal>
              <Reveal className="relative mr-3 mb-3">
                <div className="absolute inset-0 translate-x-3 translate-y-3 border border-gold" />
                <figure className="group relative aspect-[5/4] overflow-hidden">
                  <img src="/images/about/about2.jpg" alt="Sample living room with a wooden staircase and blue cushions" loading="lazy" className="size-full object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105" />
                  <figcaption className="absolute right-0 bottom-0 bg-[#061F33]/85 px-3 py-2 text-xs text-white">Sample photography</figcaption>
                </figure>
              </Reveal>
            </div>
            <PublishedAmenities />
          </div>
        </section>
        </PublishedProvider>
        <section id="questions" className="wrap lg:scroll-mt-25">
          <p className="eyebrow">Before you book</p>
          <h2>What matters <em>to you?</em></h2>
          <p className="copy mt-5 max-w-2xl">
            Choose an apartment and the topics you’d like to ask about. Copy your message to use when you get in touch.
          </p>
          <AmenityEnquiry />
        </section>
        <section className="inverse relative isolate bg-[#061F33] text-center text-white">
          <img src="/images/hero/hero3.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-30" />
          <Reveal className="wrap">
            <p className="eyebrow">Stay in Kabeza</p>
            <h2 className="mb-8">Find your <em>apartment</em></h2>
            <Action href="/apartments/" variant="white">Explore Apartments</Action>
          </Reveal>
        </section>
      </main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
