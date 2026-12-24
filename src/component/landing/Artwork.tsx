import "./listen.css";
import { useState } from "react";
import { VinylRecord } from "@phosphor-icons/react";

interface ArtworkProps {
  name: string;
  src?: string | null;
  artist?: boolean;
  className?: string;
}

export default function Artwork({
  name,
  src,
  artist,
  className = "",
}: ArtworkProps) {
  const [failed, setFailed] = useState<string>();
  const hue = Array.from(name).reduce(
    (h, c) => (h * 31 + c.charCodeAt(0)) % 360,
    0,
  );
  const style =
    "aspect-square object-cover outline outline-white/10 -outline-offset-1 " +
    className;
  if (src && src !== failed)
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className={"block " + style}
        onError={() => setFailed(src)}
      />
    );
  return (
    <span
      aria-hidden
      className={style + " grid place-items-center text-white font-black"}
      style={{
        background: `linear-gradient(${hue}deg,hsl(${hue} 45% 19%),hsl(${hue + 36} 50% 41%))`,
      }}
    >
      {artist ? (
        Array.from(name.trim().toUpperCase()).slice(0, 2).join("")
      ) : (
        <VinylRecord size="60%" weight="duotone" />
      )}
    </span>
  );
}
