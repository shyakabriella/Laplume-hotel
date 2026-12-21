import { ArrowRight, ArrowUpRight } from "lucide-react";
import rooms from "@/content/rooms.json";
import { roomHref } from "@/lib/navigation";

export default function RoomsSection() {
  return (
    <section id="rooms" className="collection">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="kicker">The rooms</p>
          <h2>Find your <em>room</em></h2>
        </div>
        <a href="/rooms/" className="more">View all rooms <ArrowRight size={19}/></a>
      </div>
      <div className="mt-9 grid gap-7 md:grid-cols-3">
        {rooms.slice(0,3).map(({name, images, description}) => (
          <a key={name} href={roomHref(name)} className="group">
            <div className="overflow-hidden rounded-2xl">
              <img className="aspect-[1.32] w-full object-cover transition duration-500 group-hover:scale-105" src={images[0]} alt="" />
            </div>
            <h3 className="mt-5 flex items-center justify-between text-3xl font-semibold">
              {name} <ArrowUpRight size={23}/>
            </h3>
            <p className="mt-2 leading-7 text-slate-600">{description}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
