import Link from "next/link";
import PageHero from "@/components/shared/PageHero";
import { Action, Reveal } from "@/components/about/Motion";
import rooms from "@/content/rooms.json";
import { roomHref } from "@/lib/navigation";

export const metadata = {
  title: "Rooms",
  description: "Explore hotel rooms at La Plume Hotel in Kigali. Compare spaces for solo travel, couples, families and groups.",
};

export default function RoomsPage() {
  return (
    <>
      <PageHero
        title="Rooms"
        eyebrow="La Plume Hotel"
        subtitle="From a quiet retreat for two to space for the whole family, find your place in Kigali."
        breadcrumbLabel="Rooms"
        image="/images/hero/hero2.jpg"
        scrollTarget="#collection"
      />
      <section id="collection" className="bg-[var(--paper)]">
        <div className="wrap">
          <p className="eyebrow">Our collection</p>
          <h2>Choose <em>your space</em></h2>
          <nav aria-label="Choose a stay" className="mt-8 flex flex-wrap gap-x-6 border-y border-gold/40 py-2">
            {rooms.map(({ id, name }) => (
              <a key={id} href={`#suite-${id}`} className="py-3 text-sm underline-offset-4 hover:underline">
                {name}
              </a>
            ))}
          </nav>
          {rooms.map((item, index) => (
            <article id={`suite-${item.id}`} key={item.id} className="scroll-mt-24 border-b border-gold/30 py-12 last:border-0 last:pb-0 lg:py-20">
              <Reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
                <Link href={roomHref(item.name)} aria-label={item.name}
                  className={`group relative aspect-[4/3] overflow-hidden ${index % 2 ? "lg:order-last" : ""}`}>
                  <img src={item.images[0]} alt={`Sample interior for the ${item.name}`} loading="lazy"
                    className="size-full object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105" />
                  <small className="absolute right-0 bottom-0 bg-[#030164]/80 px-3 py-2 text-xs text-white">Sample photography</small>
                </Link>
                <div>
                  <p className="eyebrow">0{index + 1} / 0{rooms.length}</p>
                  <h3 className="text-[clamp(2rem,4vw,4rem)] leading-[1.05] font-medium">
                    {item.name}
                  </h3>
                  <p className="copy my-6 max-w-md">{item.description}</p>
                  <Action href={roomHref(item.name)}>View stay details</Action>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </section>
      <section className="inverse bg-primary text-center text-white">
        <div className="wrap">
          <p className="eyebrow">Planning your stay</p>
          <h2 className="mb-8">Need help <em>choosing?</em></h2>
          <Action href="/contact/" variant="white">Contact Us</Action>
        </div>
      </section>
    </>
  );
}
