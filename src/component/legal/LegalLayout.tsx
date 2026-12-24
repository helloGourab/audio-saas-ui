import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { CaretDown } from "@phosphor-icons/react";
import PublicHeader from "../PublicHeader";
import Vinyl from "../landing/Vinyl";
import {
  LAST_UPDATED_SHORT,
  LEGAL_NAV_ITEMS,
  SITE_NAME,
  type LegalNavItem,
} from "../../config/siteConfig";
import "../landing/Vinyl.css";
import "./legal.css";

export interface TocItem {
  id: string;
  label: string;
}

interface LegalLayoutProps {
  title: string;
  heroTitle: string;
  heroAccent: string;
  lead: string;
  toc: TocItem[];
  lastUpdated?: string;
  children: ReactNode;
}

function Sections({
  toc,
  activeId,
  onNavigate,
}: {
  toc: TocItem[];
  activeId: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="legal-sidebar-group">
      <p className="legal-sidebar-label">On this page</p>
      <nav aria-label="Page sections" className="legal-sidebar-list">
        {toc.map((item) => (
          <Link
            key={item.id}
            to={`#${item.id}`}
            aria-current={activeId === item.id ? "location" : undefined}
            className="legal-toc-link"
            onClick={onNavigate}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Directory({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const infoItems = LEGAL_NAV_ITEMS.filter((i) => i.group === "info");
  const legalItems = LEGAL_NAV_ITEMS.filter((i) => i.group === "legal");

  const renderItem = (item: LegalNavItem) => {
    const isCurrent = pathname === item.path;
    return (
      <Link
        key={item.path}
        to={item.path}
        aria-current={isCurrent ? "page" : undefined}
        className="legal-sidebar-link"
        onClick={onNavigate}
      >
        <span>{item.shortLabel ?? item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <div className="legal-sidebar-group">
        <p className="legal-sidebar-label">Information</p>
        <nav aria-label="Information pages" className="legal-sidebar-list">
          {infoItems.map(renderItem)}
        </nav>
      </div>

      <div className="legal-sidebar-group">
        <p className="legal-sidebar-label">Legal</p>
        <nav
          aria-label="Legal and compliance pages"
          className="legal-sidebar-list"
        >
          {legalItems.map(renderItem)}
        </nav>
      </div>
    </>
  );
}

function Sidebar({
  label,
  children,
  activeId,
}: {
  label: string;
  children: ReactNode;
  activeId?: string;
}) {
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    const panel = sidebar.current!;
    function updateEdges() {
      panel.toggleAttribute("data-above", panel.scrollTop > 1);
      panel.toggleAttribute(
        "data-below",
        panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1,
      );
    }
    function revealCurrent() {
      const link = panel.querySelector<HTMLElement>("[aria-current]");
      if (link && panel.clientHeight) {
        const bounds = panel.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < bounds.top + 20)
          panel.scrollTop += item.top - bounds.top - 20;
        else if (item.bottom > bounds.bottom - 20)
          panel.scrollTop += item.bottom - bounds.bottom + 20;
      }
      updateEdges();
    }
    const observer = new ResizeObserver(revealCurrent);
    observer.observe(panel);
    panel.addEventListener("scroll", updateEdges);
    const directory = panel.querySelector(".legal-directory");
    const edges = new ResizeObserver(updateEdges);
    if (directory) edges.observe(directory);
    return () => {
      observer.disconnect();
      edges.disconnect();
      panel.removeEventListener("scroll", updateEdges);
    };
  }, [activeId]);

  return (
    <aside ref={sidebar} className="legal-sidebar" aria-label={label}>
      {children}
    </aside>
  );
}

export default function LegalLayout({
  title,
  heroTitle,
  heroAccent,
  lead,
  toc,
  lastUpdated = LAST_UPDATED_SHORT,
  children,
}: LegalLayoutProps) {
  const { pathname, hash, key } = useLocation();
  const [observedId, setObservedId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [directoryOpen, setDirectoryOpen] = useState(false);
  const mobilePanel = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const activeId = observedId || toc[0]?.id;

  useEffect(() => {
    document.title = `${title} — ${SITE_NAME}`;
  }, [title]);

  useEffect(() => {
    const container = grid.current!;
    const sections = toc
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;
    const player = document.querySelector<HTMLElement>(".audio-player");

    function measure() {
      // Motion transforms the frame while it expands. Use its final layout position.
      const usable = player?.offsetHeight ? player.offsetTop : window.innerHeight;
      const top = Math.max(24, container.getBoundingClientRect().top);
      const positions = sections.map(
        (el) => el.getBoundingClientRect().top + window.scrollY,
      );
      const limit = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const line = Math.min(usable * 0.25, positions[0]);
      // Compress the reading positions on tall screens so each section
      // has a distinct interval even when its heading can't reach the top.
      const last = positions[positions.length - 1] - line;
      const scale = last > limit ? limit / last : 1;
      const starts = positions.map((y) => (y - line) * scale);
      container.style.setProperty("--sidebar-height", `${usable - top - 16}px`);

      return { positions, starts, limit };
    }

    function trackSection() {
      const { starts, limit } = measure();
      const y = window.scrollY;
      let index = 0;
      if (!limit)
        index = Math.max(
          0,
          sections.findIndex((el) => el.id === hash.slice(1)),
        );
      else if (y >= limit - 1) index = sections.length - 1;
      else
        for (let i = 1; i < starts.length; i++) {
          if (y >= starts[i] - 1) index = i;
        }
      setObservedId(sections[index].id);
    }

    const target = sections.findIndex((el) => el.id === hash.slice(1));
    // Let the browser restore its history entry before positioning the hash.
    function navigateToSection() {
      const { positions, starts, limit } = measure();
      // Keep the destination inside its own interval for closely spaced headings.
      const next = starts[target + 1];
      const end = next === undefined ? limit : (starts[target] + next) / 2;
      window.scrollTo({
        top: Math.min(positions[target] - 36, end),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
    // The mobile directory sits above the article. Measure after it folds away.
    let cancelled = false;
    async function afterCollapse() {
      const animations = mobilePanel.current?.getAnimations() ?? [];
      await Promise.allSettled(
        animations.map((animation) => animation.finished),
      );
      if (!cancelled) navigateToSection();
    }
    const frame = target >= 0 ? requestAnimationFrame(afterCollapse) : null;
    trackSection();
    window.addEventListener("scroll", trackSection);
    window.addEventListener("resize", trackSection);
    const observer = new ResizeObserver(trackSection);
    observer.observe(document.body);
    observer.observe(container);
    if (player) observer.observe(player);
    return () => {
      observer.disconnect();
      cancelled = true;
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
    };
  }, [toc, hash, key]);

  const currentIndex = LEGAL_NAV_ITEMS.findIndex((i) => i.path === pathname);
  const prevItem = currentIndex > 0 ? LEGAL_NAV_ITEMS[currentIndex - 1] : null;
  const nextItem =
    currentIndex >= 0 && currentIndex < LEGAL_NAV_ITEMS.length - 1
      ? LEGAL_NAV_ITEMS[currentIndex + 1]
      : null;

  return (
    <div className="legal-shell vinyl-surface">
      <div className="vinyl-backdrop" aria-hidden="true">
        <Vinyl />
      </div>

      <PublicHeader />
      <div className="legal-sleeve">
        <div className="legal-grid" ref={grid}>
          <Sidebar label="Documentation navigation" activeId={activeId}>
            <Sections toc={toc} activeId={activeId} />
            <div className="legal-directory">
              <button
                type="button"
                aria-expanded={directoryOpen}
                aria-controls="legal-pages"
                onClick={() => setDirectoryOpen(!directoryOpen)}
              >
                All pages <CaretDown size={16} weight="bold" aria-hidden />
              </button>
              <div
                id="legal-pages"
                className="disclosure-panel"
                data-open={directoryOpen}
              >
                <div>
                  <Directory />
                </div>
              </div>
            </div>
          </Sidebar>

          <div className="legal-content">
            <section className="legal-hero" aria-labelledby="legal-page-title">
              <h1 id="legal-page-title">
                {heroTitle} <span className="legal-accent">{heroAccent}</span>
              </h1>
              <p className="legal-lead">{lead}</p>
              <p className="legal-updated">Updated {lastUpdated}</p>
            </section>

            <div className="legal-mobile-nav">
              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-controls="legal-mobile-pages"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                <span>Pages &amp; sections</span>
                <CaretDown size={18} weight="bold" aria-hidden />
              </button>
              <div
                id="legal-mobile-pages"
                className="disclosure-panel"
                data-open={mobileOpen}
                ref={mobilePanel}
              >
                <div>
                  <div className="legal-mobile-nav-body">
                    <Sections
                      toc={toc}
                      activeId={activeId}
                      onNavigate={() => setMobileOpen(false)}
                    />
                    <Directory onNavigate={() => setMobileOpen(false)} />
                  </div>
                </div>
              </div>
            </div>
            <main className="legal-article">
              {children}

              {(prevItem || nextItem) && (
                <nav
                  className="legal-pager"
                  aria-label="Previous and next pages"
                >
                  {prevItem && (
                    <Link to={prevItem.path} className="legal-pager-link">
                      <span className="legal-pager-dir">← Previous</span>
                      <span className="legal-pager-title">
                        {prevItem.label}
                      </span>
                    </Link>
                  )}
                  {nextItem && (
                    <Link to={nextItem.path} className="legal-pager-link next">
                      <span className="legal-pager-dir">Next →</span>
                      <span className="legal-pager-title">
                        {nextItem.label}
                      </span>
                    </Link>
                  )}
                </nav>
              )}
            </main>
          </div>
          <Sidebar label="Site directory">
            <Directory />
          </Sidebar>
        </div>
      </div>
    </div>
  );
}

/* Reusable semantic building blocks */

export function LegalSection({
  id,
  title,
  wide = false,
  children,
}: {
  id: string;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={wide ? "legal-section legal-section-wide" : "legal-section"}
    >
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}

export function LegalTable({
  headers,
  rows,
  caption,
}: {
  headers: string[];
  rows: ReactNode[][];
  caption: string;
}) {
  return (
    <div className="legal-table-wrap">
      <table className="legal-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CodeChip({ children }: { children: ReactNode }) {
  return <code className="legal-code">{children}</code>;
}
