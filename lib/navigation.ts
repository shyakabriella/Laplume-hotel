export const links = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about/" },
  { name: "Apartments", href: "/apartments/" },
  { name: "Amenities", href: "/amenities/" },
  { name: "Gallery", href: "/gallery/" },
  { name: "Contact", href: "/contact/" },
];

export function apartmentSlug(name: string) {
  return name.toLowerCase().replace(/ apartment$/, "").replace(/\s+/g, "-");
}

export function apartmentHref(name: string) {
  return `/apartments/${apartmentSlug(name)}/`;
}
