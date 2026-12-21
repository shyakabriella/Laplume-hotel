import { MapPin } from "lucide-react";
import contact from "@/content/contact.json";
import { Action, Reveal } from "./Motion";

export default function AboutLocation() {
  const query = encodeURIComponent(contact.address);
  const label = contact.mapEmbed ? contact.name : "La Plume Hotel location";

  return (
    <section className="bg-[var(--paper)]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[52%_1fr] lg:gap-[8%]">
        <Reveal className="lg:col-start-2">
          <p className="eyebrow">Our Location</p>
          <h2>Discover <em>Kigali</em></h2>
          <p className="mt-7 flex items-center gap-3">
            <MapPin size={21} strokeWidth={1.5} className="text-gold" />
            {contact.address}
          </p>
          <p className="copy my-7">La Plume Hotel is near {contact.landmarks}. The main hub is at {contact.hub}.</p>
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
