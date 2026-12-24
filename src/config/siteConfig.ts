// Centralized site & compliance metadata.
// When deploying to a real domain, update SITE_URL (and public/sitemap.xml,
// public/robots.txt, public/.well-known/security.txt) in one place.

export const SITE_NAME = "AudioSaaS";
export const CONTACT_EMAIL = "mondalgourab140@gmail.com";
export const SITE_URL = "http://localhost:5173";
export const LAST_UPDATED = "December 21, 2026";
export const LAST_UPDATED_SHORT = "Dec 21, 2026";
export const COPYRIGHT_YEAR = 2026;

export const REPO_URLS = {
  frontend: "https://github.com/helloGourab/audio-saas-ui",
  backend: "https://github.com/assignment-sets/audio-saas-backend",
} as const;

export type NavGroupId = "info" | "legal";

export interface LegalNavItem {
  label: string;
  shortLabel?: string;
  path: string;
  description: string;
  group: NavGroupId;
  icon:
    | "info"
    | "mail"
    | "map"
    | "shield-check"
    | "cookie"
    | "file-text"
    | "prohibit"
    | "copyright"
    | "lock";
}

export const LEGAL_NAV_ITEMS: readonly LegalNavItem[] = [
  {
    label: "About",
    path: "/about",
    description: "What AudioSaaS offers, plans, and source code.",
    group: "info",
    icon: "info",
  },
  {
    label: "Contact",
    path: "/contact",
    description: "Reach out by email or GitHub.",
    group: "info",
    icon: "mail",
  },
  {
    label: "Site Map",
    path: "/sitemap",
    description: "Directory of all pages and links.",
    group: "info",
    icon: "map",
  },
  {
    label: "Privacy Policy",
    path: "/privacy",
    description: "What data we collect, how it is used, and your choices.",
    group: "legal",
    icon: "shield-check",
  },
  {
    label: "Cookie & Storage Policy",
    shortLabel: "Cookies & Storage",
    path: "/cookies",
    description: "Essential sign-in cookies and browser storage.",
    group: "legal",
    icon: "cookie",
  },
  {
    label: "Terms of Service",
    path: "/terms",
    description: "Account rules, uploads, plans, and API usage.",
    group: "legal",
    icon: "file-text",
  },
  {
    label: "Acceptable Use",
    path: "/acceptable-use",
    description: "Content guidelines and fair use rules.",
    group: "legal",
    icon: "prohibit",
  },
  {
    label: "Copyright & Takedowns",
    path: "/copyright",
    description: "Rights ownership and how to report infringement.",
    group: "legal",
    icon: "copyright",
  },
  {
    label: "Security",
    shortLabel: "Security",
    path: "/security",
    description: "How accounts and data are protected and how to report issues.",
    group: "legal",
    icon: "lock",
  },
] as const;

export const HEADER_LINKS = [
  { label: "Explore", path: "/" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { label: "Explore & Search", to: "/" },
      { label: "Plans & Pricing", to: "/pricing" },
      { label: "About AudioSaaS", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Site Map", to: "/sitemap" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Cookie & Storage Policy", to: "/cookies" },
      { label: "Terms of Service", to: "/terms" },
      { label: "Acceptable Use", to: "/acceptable-use" },
    ],
  },
  {
    heading: "Trust & Rights",
    links: [
      { label: "Copyright & Takedowns", to: "/copyright" },
      { label: "Security", to: "/security" },
      { label: "security.txt", href: "/.well-known/security.txt" },
      { label: "Account Deletion", to: "/privacy#deletion" },
    ],
  },
  {
    heading: "Developers",
    links: [
      { label: "llms.txt", href: "/llms.txt" },
      { label: "llms-full.txt", href: "/llms-full.txt" },
      { label: "XML Sitemap", href: "/sitemap.xml" },
      { label: "robots.txt", href: "/robots.txt" },
      { label: "UI Source (GitHub)", href: REPO_URLS.frontend, external: true },
      {
        label: "Backend Source (GitHub)",
        href: REPO_URLS.backend,
        external: true,
      },
      { label: "API Docs & Specs", to: "/about#api" },
    ],
  },
] as const;
