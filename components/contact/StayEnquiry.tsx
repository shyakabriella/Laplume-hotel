"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import apartments from "@/content/apartments.json";
import contact from "@/content/contact.json";
import { apartmentSlug } from "@/lib/navigation";

const whatsapp = contact.whatsapp.replace(/\D/g, "");
const field = "mt-2 block w-full min-w-0 rounded-none border border-gold/60 bg-white p-3 font-normal";

function formatDate(value: string) {
  return new Date(value + "T12:00:00").toLocaleDateString("en-GB", { dateStyle: "long" });
}

export default function StayEnquiry() {
  const [apartment, setApartment] = useState("");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [notes, setNotes] = useState("");
  const [today, setToday] = useState("");
  const [status, setStatus] = useState("");
  const preview = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("apartment");
    const match = apartments.find(item => apartmentSlug(item.name) === slug);
    if (match) setApartment(match.name);
    setToday(new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Kigali" }));
  }, []);

  const error = (arrival && arrival < today) || (departure && departure < today)
    ? "Please choose dates from today onwards."
    : arrival && departure && departure <= arrival
      ? "Departure must be after arrival."
      : "";

  const message = [
    `Hello ${contact.name},`,
    `Could you confirm availability and rates for ${apartment ? "the " + apartment : "a stay in Kabeza"}?`,
    [arrival && "Arrival: " + formatDate(arrival), departure && "Departure: " + formatDate(departure)].filter(Boolean).join("\n"),
    notes.trim(),
    "Thank you.",
  ].filter(Boolean).join("\n\n");
  const encoded = encodeURIComponent(message);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("Message copied. Paste it into your preferred messaging app.");
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setStatus("Use your device’s Copy command to copy the selected text.");
    }
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-[7%]">
      <div className="min-w-0 space-y-6 font-medium" onChange={() => setStatus("")}>
        <label className="block">
          Preferred apartment
          <select className={field} value={apartment} onChange={e => setApartment(e.target.value)}>
            <option value="">Still deciding</option>
            {apartments.map(item => <option key={item.id}>{item.name}</option>)}
          </select>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="min-w-0">
            Arrival
            <input type="date" className={field} min={today} value={arrival} onChange={e => setArrival(e.target.value)}
              aria-invalid={!!error} aria-describedby="date-error" />
          </label>
          <label className="min-w-0">
            Departure
            <input type="date" className={field} min={arrival || today} value={departure} onChange={e => setDeparture(e.target.value)}
              aria-invalid={!!error} aria-describedby="date-error" />
          </label>
        </div>
        <p id="date-error" role="alert" className="text-sm text-red-800 empty:hidden">{error}</p>
        <label className="block">
          Questions or requests
          <textarea rows={5} maxLength={600} className={field} value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="What would you like to know before your visit?" />
        </label>
      </div>
      <div className="min-w-0 bg-[#061F33] p-5 text-white sm:p-9">
        <label htmlFor="draft" className="text-xs uppercase tracking-[.2em] text-[#D5BF98]">Your enquiry</label>
        <textarea id="draft" ref={preview} rows={8} readOnly value={message}
          className="my-5 block w-full resize-y border-y border-white/25 py-4 leading-7" />
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" disabled={!!error} onClick={copyMessage}
            className="stay-action white disabled:cursor-not-allowed disabled:opacity-50">
            Copy message <Copy size={17} />
          </button>
          {!error && contact.email && (
            <a className="stay-action outline" href={`mailto:${contact.email}?subject=Apartment%20enquiry&body=${encoded}`}>
              Open email <Mail size={17} />
            </a>
          )}
          {!error && whatsapp && (
            <a className="stay-action outline" href={`https://wa.me/${whatsapp}?text=${encoded}`} target="_blank" rel="noopener noreferrer">
              Open WhatsApp <MessageCircle size={17} />
            </a>
          )}
        </div>
        <p role="status" className="mt-5 text-sm leading-6 text-white/85">
          {status || (contact.email || whatsapp
            ? "Review and send the message in your chosen app."
            : "Direct messaging is currently unavailable. You can copy this draft for later. Nothing is sent from this page.")}
        </p>
      </div>
    </div>
  );
}
