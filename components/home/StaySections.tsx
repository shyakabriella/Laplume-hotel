import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import StayEnquiry from "@/components/contact/StayEnquiry";
import contact from "@/content/contact.json";
import gallery from "@/content/gallery.json";


const questions = [
  ["Where is La Plume Hotel located?", `The hotel is at ${contact.address}, near ${contact.landmarks}. The main hub is at ${contact.hub}.`],
  ["Can our group stay together?", "Ask about rooms close together. Include the number of adults and children in your enquiry so the team can confirm sleeping arrangements."],
  ["What’s included in the rate?", "Ask for a quote for your dates and room size. Mention any essentials, such as parking or Wi-Fi, so the team can confirm availability and any additional costs."],
  ["Do I need exact dates to enquire?", "You can leave the dates blank. Add your preferred month and approximate length of stay in the requests box."],
  ["Does an enquiry reserve a room?", "No. An enquiry helps you check rates and availability. Wait for booking confirmation before making travel plans."],
];

export default function StaySections() {
  return (
    <>
      <section className="bg-primary text-white">
        <div className="collection grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="kicker text-[var(--sun)]!">Group stays</p>
            <h2>Space for <em className="text-[var(--sun)]!">everyone</em></h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-white/80">
              Travelling for a gathering in Kigali? Share your dates, guest count and preferred room arrangements to check availability.
            </p>
          </div>
          <div className="divide-y divide-white/25 border-y border-white/25">
            {[{name: "Group enquiries", href: "/contact/?room=rooms-for-groups#enquiry"}, {name: "Hotel directions", href: "/contact/#contact"}].map(item => (
              <a key={item.href} href={item.href}
                className="group flex items-center justify-between gap-4 py-7 hover:text-[var(--sun)]">
                <h3 className="text-3xl sm:text-4xl">{item.name}</h3>
                <ArrowUpRight className="size-11 shrink-0 rounded-full border p-2 group-hover:bg-white/10"/>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="collection">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="kicker">Photo gallery</p>
            <h2>Sample <em>interiors</em></h2>
          </div>
          <a className="more" href="/gallery/">See all photos <ArrowRight size={19}/></a>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-3 md:grid-cols-[1.6fr_1fr_1fr] md:gap-6">
          {gallery.slice(1, 4).map(({id, image, alt, title}, index) => (
            <figure key={id} className={index === 0 ? "col-span-2 md:col-span-1" : ""}>
              <img src={image} alt={alt} loading="lazy" className="h-[clamp(220px,30vw,520px)] w-full rounded-2xl object-cover"/>
              <figcaption className="mt-3 text-sm tracking-wide text-slate-600">{title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-[#eef3fb]">
        <div className="collection grid gap-8 lg:grid-cols-[2fr_3fr]">
          <div>
            <p className="kicker">Guest questions</p>
            <h2>Before <em>you arrive</em></h2>
          </div>
          <div className="divide-y divide-primary/20 border-y border-primary/20">
            {questions.map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium">
                  {question}<Plus className="shrink-0 transition-transform group-open:rotate-45"/>
                </summary>
                <p className="max-w-xl pb-6 leading-7 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="enquiry" className="collection">
        <p className="kicker">Stay enquiry</p>
        <h2>Plan your <em>visit</em></h2>
        <p className="mt-5 text-lg text-slate-600">Choose a room and add your dates to prepare a message about rates and availability.</p>
        <StayEnquiry />
      </section>
    </>
  );
}
