import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import contact from "@/content/contact.json";
import Image from "next/image";
export default function AuthLayout({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-svh bg-[#FAF9F6] md:grid-cols-[45%_55%] lg:grid-cols-[52%_48%]">
      <div className="relative isolate flex min-h-44 flex-col justify-between overflow-hidden bg-[#061F33] p-6 text-white sm:p-10 md:min-h-svh lg:p-14">
        <Image
          fill
          src="/images/hero/hero1.jpg"
          alt="Sunlit lounge with a leather sofa and framed artwork"
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[55%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#061F33]/90 via-[#061F33]/10 to-[#061F33]/55" />
        <Link
          href="/"
          className="flex min-h-11 w-fit items-center gap-3 text-sm underline-offset-4 hover:underline"
        >
          <ArrowLeft size={18} /> Back to home
        </Link>
        <div className="pb-3 md:pb-10">
          <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[.22em] text-[#F1DCB6] lg:text-xs">
            <MapPin size={16} /> {contact.location}
          </p>
          <p className="mt-6 hidden text-[clamp(3.5rem,5.5vw,7rem)] leading-none [font-family:'Cormorant_Garamond',Georgia,serif] md:block">
            360 View <em className="block text-[#D5BF98]">Apartment</em>
          </p>
        </div>
        <small className="absolute right-4 bottom-2 text-[10px] text-white/80">
          Sample photography
        </small>
      </div>
      <section
        aria-labelledby="login-heading"
        className="grid min-w-0 place-items-center px-5 py-8 sm:px-10 md:py-14 lg:px-16"
      >
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-7 block w-fit md:mb-12">
            <Image
              width={176}
              height={96}
              src="/images/brand/logo.png"
              alt={contact.fullName}
              className="h-20 w-36 object-cover md:h-24 md:w-44"
            />
          </Link>
          <div aria-hidden="true" className="mb-5 h-px w-14 bg-gold" />
          <h1
            id="login-heading"
            className="text-[clamp(2.6rem,4.3vw,4rem)] leading-tight font-medium"
          >
            {title}
          </h1>
          <p className="mt-2 mb-8 text-slate-600">Platform administration</p>
          {children}
          <p className="mt-7 text-center text-sm text-slate-600">
            Need help?{" "}
            <Link
              className="font-medium text-primary underline decoration-gold underline-offset-4"
              href="/contact/"
            >
              Contact us
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
