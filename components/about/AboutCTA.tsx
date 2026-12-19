import { Action, Reveal } from "./Motion";

export default function AboutCTA() {
  return (
    <section className="inverse relative isolate bg-[#061F33] text-center text-white">
      <img src="/images/hero/hero1.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-30" />
      <Reveal className="wrap">
        <p className="eyebrow">Your Next Stay in Kigali</p>
        <h2>Make Yourself <em>at Home</em></h2>
        <p className="mx-auto mt-6 max-w-md text-lg text-balance">Explore our apartments and find the right space for your stay in Kabeza.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Action href="/apartments/" variant="white">Explore Apartments</Action>
          <Action href="/contact/" variant="outline">Contact Us</Action>
        </div>
      </Reveal>
    </section>
  );
}
