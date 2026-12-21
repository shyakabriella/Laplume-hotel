export const links = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about/" },
  { name: "Rooms", href: "/rooms/" },
  { name: "Amenities", href: "/amenities/" },
  { name: "Gallery", href: "/gallery/" },
  { name: "Contact", href: "/contact/" },
];

export function roomSlug(name: string) {
  return name.toLowerCase().replace(/ room$/, "").replace(/\s+/g, "-");
}

export function roomHref(name: string) {
  return `/rooms/${roomSlug(name)}/`;
}
