"use client";
import {
  useState,
  useEffect,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { request } from "@/lib/auth";
import { availableAmenities as existing, amenityIcon } from "@/lib/amenities";
import { icons, base, cost, type Amenity } from "@/lib/dashboard/amenities";

type PublicAmenity = Omit<Amenity, "active" | "published" | "assignments">;
type Listing = {
  name: string;
  icon: string;
  charge?: string;
  description?: string | null;
  featured?: boolean;
};

export function usePublishedAmenities() {
  const [items, setItems] = useState<Listing[]>(existing);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await request(
          "public/" + base,
          undefined,
          controller.signal,
        );
        if (!response.ok) return;
        const { data }: { data: PublicAmenity[] } = await response.json();
        if (!controller.signal.aborted)
          setItems(
            data.map((a) => ({ ...a, charge: a.paid ? cost(a) : undefined })),
          );
      } catch {
        // Keep the existing enquiry fallback when the public API is offline.
      }
    }
    load();
    return () => controller.abort();
  }, []);
  return items;
}
export function publishedIcon(name: string) {
  return icons[name as keyof typeof icons] ?? amenityIcon(name);
}
const PublishedContext = createContext<Listing[]>(existing);
export function PublishedProvider({ children }: { children: ReactNode }) {
  const items = usePublishedAmenities();
  return (
    <PublishedContext.Provider value={items}>
      {children}
    </PublishedContext.Provider>
  );
}
export function PublishedIntro() {
  const items = useContext(PublishedContext);
  return (
    <p className="copy mt-7">
      {items.length
        ? "Explore the amenities listed below. For details about a particular apartment, ask about your preferred dates and any additional charges."
        : "We haven’t published a confirmed list of amenities yet. If a particular facility is essential for your stay, please check that it’s available in your chosen apartment before booking."}
    </p>
  );
}
export function PublishedAmenities() {
  const items = useContext(PublishedContext);
  if (!items.length) return null;
  return (
    <ul
      aria-label="Confirmed amenities"
      className="mt-14 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = publishedIcon(item.icon);
        return (
          <li
            key={item.name}
            className="flex items-center gap-4 border-t border-gold/40 py-6"
          >
            <Icon
              size={30}
              strokeWidth={1.3}
              className="shrink-0 text-[#796748]"
            />
            <div className="min-w-0 wrap-anywhere">
              {item.name}
              {item.description && (
                <p className="text-sm">{item.description}</p>
              )}
              {item.charge && <small>{item.charge}</small>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
