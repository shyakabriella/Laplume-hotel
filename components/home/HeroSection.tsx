"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Images, MapPin } from "lucide-react";

const scenes = [
  ["/images/hero/hero3.jpg", "Sample hotel bedroom"],
  ["/images/hero/hero1.jpg", "Sample sunlit lounge"],
  ["/images/about/about2.jpg", "Open living area beside a floating staircase"],
];

export default function HeroSection() {
  const [index, setIndex] = useState(0);
  function move(step: number) {
    setIndex(i => (i + step + scenes.length) % scenes.length);
  }

  return (
    <section className="welcome">
      <svg className="waves" viewBox="0 0 800 300" fill="none" aria-hidden="true">
        {Array.from({length: 23}, (_, i) => (
          <path key={i} stroke="currentColor" strokeWidth=".8"
            d={`M-5 ${40+i*9} C260 ${410-i*5} 520 ${80+i*14} 810 ${280-i*10}`} />
        ))}
      </svg>
      <div className="welcome-copy">
        <p className="kicker"><MapPin size={17}/> 4 KG 621 St, Kigali</p>
        <h1>La Plume<br/><em>Hotel</em></h1>
        <p className="intro">Stay in Kigali near Women Foundation Ministries (WFM) and Noble Family Church. Explore room options for your visit.</p>
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <a className="stay-link" href="#rooms">Explore rooms <ArrowRight size={19}/></a>
          <a className="inline-flex items-center gap-2 hover:underline" href="/gallery/"><Images size={19}/> Gallery</a>
        </div>
      </div>
      <div className="scene">
        <img key={index} src={scenes[index][0]} alt={scenes[index][1]} fetchPriority="high"/>
        <div className="controls">
          <span aria-live="polite" className="flex items-center gap-4 text-sm tracking-widest">
            0{index+1}<span className="meter"><span style={{width: ((index+1)/scenes.length)*100+'%'}}/></span>0{scenes.length}
          </span>
          <div className="flex gap-3">
            <button aria-label="Previous photo" onClick={() => move(-1)}><ArrowLeft/></button>
            <button aria-label="Next photo" onClick={() => move(1)}><ArrowRight/></button>
          </div>
        </div>
      </div>
    </section>
  );
}
