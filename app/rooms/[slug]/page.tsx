import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, MapPin } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PhotoGallery from "@/components/rooms/PhotoGallery";
import { Action } from "@/components/about/Motion";
import rooms from "@/content/rooms.json";
import contact from "@/content/contact.json";
import { roomHref, roomSlug } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return rooms.map(({ name }) => ({ slug: roomSlug(name) }));
}

async function getRoom(params: Props["params"]) {
  const { slug } = await params;
  const room = rooms.find(item => roomSlug(item.name) === slug);
  if (!room) notFound();
  return room;
}

export async function generateMetadata({ params }: Props) {
  const item = await getRoom(params);
  return { title: item.name, description: item.description };
}

export default async function RoomPage({ params }: Props) {
  const item = await getRoom(params);
  return (
    <>
      <PageHero
        eyebrow="Our collection"
        title={item.name}
        subtitle={contact.address}
        image={item.images[1] || item.images[0]}
        breadcrumbLabel={item.name}
        parent={{ href: "/rooms/", label: "Rooms" }}
        scrollTarget="#overview"
      />
      <section id="overview" className="wrap grid items-center gap-10 lg:grid-cols-[54%_1fr] lg:gap-[7%]">
        <PhotoGallery key={item.id} images={item.images} name={item.name} />
        <div>
          <p className="eyebrow">Room overview</p>
          <h2>Your stay <em>in Kigali</em></h2>
          <p className="copy my-6">{item.description}</p>
          <ul className="space-y-4 border-y border-gold/40 py-6">
            <li className="flex items-center gap-4"><BedDouble className="text-gold" />{item.name}</li>
            <li className="flex items-center gap-4"><MapPin className="text-gold" />{contact.address}</li>
          </ul>
          <p className="copy my-6">For availability and rates, share your travel dates and preferred room with us.</p>
          <Action href={contact.bookingUrl || `/contact/?room=${roomSlug(item.name)}#enquiry`}>{contact.bookingUrl ? "Book Your Stay" : "Contact Us"}</Action>
        </div>
      </section>
      <section className="bg-[var(--paper)]">
        <div className="wrap">
          <p className="eyebrow">More rooms</p>
          <h2>Explore <em>other spaces</em></h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-2">
            {rooms.filter(other => other.id !== item.id).map(other => (
              <Link key={other.id} href={roomHref(other.name)} className="group">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={other.images[0]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
                </div>
                <h3 className="mt-4 text-2xl underline-offset-4 group-hover:underline">{other.name}</h3>
              </Link>
            ))}
          </div>
          <div className="mt-10"><Action href="/rooms/">All Rooms</Action></div>
        </div>
      </section>
    </>
  );
}
