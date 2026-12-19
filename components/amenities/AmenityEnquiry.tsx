"use client";

import { useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import apartments from "@/content/apartments.json";
import contact from "@/content/contact.json";

const topics = [
  ["Internet access", "Is internet access available in the apartment?"],
  ["Cooking & dining", "What cooking equipment and dining utensils are provided?"],
  ["Parking & arrival", "Where can I park, and how do I arrange my arrival?"],
  ["Laundry & cleaning", "What laundry and cleaning options are available?"],
  ["Step-free access", "Is there a step-free route from the entrance to the apartment?"],
];

export default function AmenityEnquiry() {
  const [apartment, setApartment] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const preview = useRef<HTMLTextAreaElement>(null);
  const message = [
    `Hello ${contact.name},`,
    `I’m interested in ${apartment ? "the " + apartment : "a stay in Kabeza"}. Could you confirm which amenities are included and whether any cost extra?`,
    ...selected,
    "Thank you.",
  ].join("\n\n");

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("Message copied.");
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setStatus("Use your device’s Copy command to copy the selected message.");
    }
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-[8%]">
      <div>
        <label htmlFor="apartment" className="font-medium">Preferred apartment</label>
        <select id="apartment" value={apartment}
          onChange={event => { setApartment(event.target.value); setStatus(""); }}
          className="mt-3 block w-full min-w-0 border border-gold bg-white p-4">
          <option value="">Still deciding</option>
          {apartments.map(item => <option key={item.id}>{item.name}</option>)}
        </select>
        <fieldset className="mt-8">
          <legend className="mb-3 font-medium">Questions to include</legend>
          {topics.map(([label, question]) => (
            <label key={label} className="flex cursor-pointer items-center gap-4 border-t border-gold/30 py-4">
              <input type="checkbox" className="size-5 accent-primary"
                checked={selected.includes(question)}
                onChange={event => {
                  setSelected(event.target.checked ? [...selected, question] : selected.filter(q => q !== question));
                  setStatus("");
                }} />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="min-w-0 bg-[#061F33] p-5 text-white sm:p-10">
        <label htmlFor="message" className="text-xs uppercase tracking-[.2em] text-[#D5BF98]">Your message</label>
        <textarea ref={preview} id="message" readOnly value={message} rows={9}
          className="my-5 block w-full resize-y border-y border-white/25 py-4 text-base leading-7" />
        <button type="button" onClick={copyMessage} className="stay-action white">
          Copy message {status === "Message copied." ? <Check size={18} /> : <Copy size={18} />}
        </button>
        <p role="status" className="mt-4 text-sm text-white/85">{status || "This message stays on your device until you share it."}</p>
        {(contact.phone || contact.email || contact.whatsapp) && (
          <a href="/#contact" className="mt-5 inline-block underline underline-offset-4">Contact us</a>
        )}
      </div>
    </div>
  );
}
