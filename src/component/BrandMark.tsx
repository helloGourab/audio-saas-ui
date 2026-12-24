import { Link } from "react-router-dom";
import { SITE_NAME } from "../config/siteConfig";

interface BrandMarkProps {
  className?: string;
  iconWidth?: number;
  iconHeight?: number;
}

export default function BrandMark({
  className = "flex items-center gap-2 text-spotify-green text-xl sm:text-2xl font-extrabold tracking-tighter",
  iconWidth = 34,
  iconHeight = 36,
}: BrandMarkProps) {
  return (
    <Link to="/" className={className}>
      <svg
        aria-hidden="true"
        width={iconWidth}
        height={iconHeight}
        viewBox="0 0 34 36"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        className="shrink-0"
      >
        <path d="M3 16v5M10 10v17M17 3v30M24 8v18M31 14v7" />
      </svg>
      <span>{SITE_NAME}</span>
    </Link>
  );
}
