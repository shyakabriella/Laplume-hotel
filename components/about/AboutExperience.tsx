import { Armchair, Users, Clock, Compass } from "lucide-react";
import { Reveal } from "./Motion";

const experiences = [
  { Icon: Armchair, title: "A Choice of Spaces", text: "Choose from hotel rooms according to your needs." },
  { Icon: Users, title: "Time Together", text: "Find a place where family and friends can stay together during their visit to Kigali." },
  { Icon: Clock, title: "Your Own Pace", text: "Start the day exploring Kigali and return to your room to unwind." },
  { Icon: Compass, title: "Discover Kigali", text: "Find us on KG 621 St near Noble Family Church." },
];

export default function AboutExperience() {
  return (
    <section className="inverse relative isolate overflow-hidden bg-[#030164] text-center text-white">
      <img src="/images/hero/hero2.jpg" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-9" />
      <span aria-hidden="true" className="absolute -top-14 -right-4 -z-10 font-serif text-[32vw] leading-none text-white/4">La Plume Hotel</span>
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">The La Plume Hotel Experience</p>
          <h2>Space for <em>Every Stay</em></h2>
        </Reveal>
        <div className="mt-14 grid gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {experiences.map(({ Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 0.1} className="group border-white/20 px-4 sm:even:border-l lg:not-first:border-l xl:px-8">
              <Icon size={42} strokeWidth={1.2} className="mx-auto text-[#E8E085] transition-transform duration-500 motion-safe:group-hover:-translate-y-1" />
              <h3 className="mt-6 mb-3 text-[1.75rem] leading-tight font-medium">{title}</h3>
              <p className="mx-auto max-w-68 leading-7 text-white/85">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
