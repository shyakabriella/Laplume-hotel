import Image from "next/image";
import type { Data } from "@/lib/dashboard/types";
export default function Avatar({
  profile,
  large = false,
}: {
  profile?: Data["profile"];
  large?: boolean;
}) {
  const size = large ? 88 : 36;
  return (
    <span
      className="grid place-items-center rounded-full shrink-0 bg-cream font-medium overflow-hidden"
      style={{ width: size, height: size, fontSize: large ? 26 : 14 }}
    >
      {profile?.photo ? (
        <Image
          alt="Profile"
          width={size}
          height={size}
          unoptimized
          src={profile.photo}
        />
      ) : (
        (profile?.name || "Administrator")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
