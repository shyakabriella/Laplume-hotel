import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, MapPin } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PhotoGallery from "@/components/apartments/PhotoGallery";
import { Action } from "@/components/about/Motion";
import apartments from "@/content/apartments.json";
import contact from "@/content/contact.json";
import { apartmentHref, apartmentSlug } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return apartments.map(({ name }) => ({ slug: apartmentSlug(name) }));
}

async function getApartment(params: Props["params"]) {
  const { slug } = await params;
  const apartment = apartments.find(item => apartmentSlug(item.name) === slug);
  if (!apartment) notFound();
  return apartment;
}

export async function generateMetadata({ params }: Props) {
  const item = await getApartment(params);
  return { title: item.name, description: item.description };
}

export default async function ApartmentPage({ params }: Props) {
  const item = await getApartment(params);
  return (
    <>
      <PageHero
        eyebrow="Our collection"
        title={item.name}
        subtitle={contact.location}
        image={item.images[1] || item.images[0]}
        breadcrumbLabel={item.name.replace(" Apartment", "")}
        parent={{ href: "/apartments/", label: "Apartments" }}
        scrollTarget="#overview"
      />
      <section id="overview" className="wrap grid items-center gap-10 lg:grid-cols-[54%_1fr] lg:gap-[7%]">
        <PhotoGallery key={item.id} images={item.images} name={item.name} />
        <div>
          <p className="eyebrow">Apartment overview</p>
          <h2>Your stay <em>in Kigali</em></h2>
          <p className="copy my-6">{item.description}</p>
          <ul className="space-y-4 border-y border-gold/40 py-6">
            <li className="flex items-center gap-4"><BedDouble className="text-gold" />{item.bedrooms} {item.bedrooms === 1 ? "Bedroom" : "Bedrooms"}</li>
            <li className="flex items-center gap-4"><MapPin className="text-gold" />{contact.location}</li>
          </ul>
          <p className="copy my-6">For availability and rates, share your travel dates and preferred apartment with us.</p>
          <Action href={contact.bookingUrl || `/contact/?apartment=${apartmentSlug(item.name)}#enquiry`}>{contact.bookingUrl ? "Book Your Stay" : "Contact Us"}</Action>
        </div>
      </section>
      <section className="bg-[var(--paper)]">
        <div className="wrap">
          <p className="eyebrow">More apartments</p>
          <h2>Explore <em>other spaces</em></h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {apartments.filter(other => other.id !== item.id).map(other => (
              <Link key={other.id} href={apartmentHref(other.name)} className="group">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={other.images[0]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
                </div>
                <h3 className="mt-4 text-2xl underline-offset-4 group-hover:underline">{other.name}</h3>
              </Link>
            ))}
          </div>
          <div className="mt-10"><Action href="/apartments/">All Apartments</Action></div>
        </div>
      </section>
    </>
  );
}
