import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import PageHero from "@/components/shared/PageHero";
import PhotoCollection from "@/components/gallery/PhotoCollection";
import { Action, Reveal } from "@/components/about/Motion";
import "../about/about.css";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse sample photographs of living rooms, bedrooms and interiors while planning your stay at 360 View Apartment in Kabeza, Kigali.",
};

export default function GalleryPage() {
  return (
    <>
      <Header />
      <main className="about-page">
        <PageHero
          title="Gallery"
          eyebrow="360 View Apartment"
          subtitle="Explore living rooms, bedrooms and the details in between."
          image="/images/about/about1.jpg"
          breadcrumbLabel="Gallery"
          scrollTarget="#photographs"
        />
        <section id="photographs" className="bg-[var(--paper)] lg:scroll-mt-25">
          <div className="wrap">
            <Reveal className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Photo collection</p>
                <h2>A look <em>inside</em></h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-slate-600">
                These sample photographs illustrate interior styles. They do not show the actual apartments in Kabeza.
              </p>
            </Reveal>
            <PhotoCollection />
          </div>
        </section>
        <section className="inverse bg-[#0B3553] text-center text-white">
          <Reveal className="wrap">
            <p className="eyebrow">Your stay in Kigali</p>
            <h2>Find a space <em>of your own</em></h2>
            <p className="mx-auto mt-5 mb-8 max-w-md text-lg text-balance">
              Explore our one to five-bedroom apartments in Kabeza.
            </p>
            <Action href="/apartments/" variant="white">Explore Apartments</Action>
          </Reveal>
        </section>
      </main>
      <Footer showBanner={false} />
      <FloatingActions />
    </>
  );
}
