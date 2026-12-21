import contact from "@/content/contact.json";
import StaySections from "@/components/home/StaySections";
import { ArrowRight } from "lucide-react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import RoomsSection from "@/components/home/RoomsSection";
import HeroSection from "@/components/home/HeroSection";
import "./home.css";

export default function Home() {
  return (
    <>
      <Header />
      <main className="laplume">
        <HeroSection />
        <RoomsSection />
        <section className="grid bg-[#eef3fb] md:grid-cols-2">
          <img src="/images/about/about2.jpg" alt="Sample lounge interior" loading="lazy" className="h-full w-full object-cover"/>
          <div className="self-center p-[12%]">
            <p className="kicker">Our location</p>
            <h2>Stay in <em>Kigali</em></h2>
            <p className="my-6 max-w-md text-lg leading-8 text-slate-600">Find La Plume Hotel at {contact.address}, near {contact.landmarks}. The main hub is at {contact.hub}.</p>
            <div className="flex flex-wrap gap-7">
              <a className="more" href="/contact/#contact">Get directions <ArrowRight size={18}/></a>
              <a className="more" href="/amenities/">Amenities <ArrowRight size={18}/></a>
            </div>
          </div>
        </section>
        <StaySections />
      </main>
      <Footer showBanner={false} />
    </>
  );
}
