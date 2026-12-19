import contact from "@/content/contact.json";
import { Action, Reveal } from "./Motion";

export default function AboutStory() {
  return (
    <section id="story" className="bg-[var(--paper)] lg:scroll-mt-25">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-[8%]">
        <Reveal className="relative mx-auto aspect-[10/9] w-full max-w-xl lg:aspect-[10/11] lg:max-w-none">
          <div className="absolute top-[4%] left-[4%] h-[86%] w-[84%] border border-gold" />
          <div className="group absolute h-[85%] w-[83%] overflow-hidden">
            <img src="/images/about/about2.jpg" alt="Light-filled lounge with a wooden staircase and blue cushions" loading="lazy"
              className="size-full object-cover object-[35%_center] transition-transform duration-1000 motion-safe:group-hover:scale-105" />
          </div>
          <div className="group absolute right-0 bottom-0 aspect-square w-[47%] overflow-hidden border-8 border-[var(--paper)] lg:border-12">
            <img src="/images/hero/hero3.jpg" alt="Bedroom with a grey upholstered bed and tall windows" loading="lazy"
              className="size-full object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105" />
          </div>
        </Reveal>
        <Reveal>
          <p className="eyebrow">Our Story</p>
          <h2>A Place to <em className="block">Feel at Home</em></h2>
          <div className="copy my-8 space-y-5">
            <p>At {contact.name} in {contact.location}, we believe a good stay leaves room for the little routines that make a place feel familiar.</p>
            <p>Our apartments range from one to five bedrooms. Individuals and couples can settle into a quiet space of their own, while families and groups have room to spend time together.</p>
            <p>Take your time over breakfast, head out to explore Kigali and come back to unwind. How you spend the day is up to you.</p>
          </div>
          <Action href="/apartments/">Explore Our Apartments</Action>
        </Reveal>
      </div>
    </section>
  );
}
