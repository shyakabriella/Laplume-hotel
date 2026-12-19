import { MapPin } from "lucide-react";
import contact from "@/content/contact.json";
import { Action, Reveal } from "./Motion";

export default function AboutLocation() {
  const query = encodeURIComponent(contact.location);
  const label = contact.mapEmbed ? contact.name : "Kabeza neighborhood map";

  return (
    <section className="bg-[var(--paper)]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[52%_1fr] lg:gap-[8%]">
        <Reveal className="lg:col-start-2">
          <p className="eyebrow">Our Location</p>
          <h2>Discover <em>Kabeza, Kigali</em></h2>
          <p className="mt-7 flex items-center gap-3">
            <MapPin size={21} strokeWidth={1.5} className="text-gold" />
            {contact.location}
          </p>
          <p className="copy my-7">Make Kabeza your starting point for a day in Kigali. Explore the neighborhood on the map and plan your route to the places you’d like to visit.</p>
          <Action href={contact.googleMaps || `https://www.google.com/maps/search/?api=1&query=${query}`}>Open Google Maps</Action>
        </Reveal>
        <figure className="lg:col-start-1 lg:row-start-1">
          <div className="border border-gold/60 p-2 lg:p-3">
            <iframe
              title={label}
              src={contact.mapEmbed || `https://www.google.com/maps?q=${query}&z=14&output=embed`}
              loading="lazy"
              allowFullScreen
              className="h-[clamp(18rem,32vw,30rem)] w-full"
            />
          </div>
          <figcaption className="mt-3 text-sm text-slate-600">{label}</figcaption>
        </figure>
      </div>
    </section>
  );
}
