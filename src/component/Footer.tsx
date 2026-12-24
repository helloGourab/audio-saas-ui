import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  CaretDown,
  EnvelopeSimple,
} from "@phosphor-icons/react";
import BrandMark from "./BrandMark";
import {
  CONTACT_EMAIL,
  COPYRIGHT_YEAR,
  FOOTER_COLUMNS,
  SITE_NAME,
} from "../config/siteConfig";
import "./Footer.css";

function handleBackToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

export default function Footer() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <div className="site-footer-brand-row">
              <BrandMark
                className="site-footer-brand-mark"
                iconWidth={40}
                iconHeight={42}
              />
              <span
                className="dock-record site-footer-vinyl"
                aria-hidden="true"
              />
            </div>

            <p className="site-footer-pitch">
              Audio streaming, creator studio, and developer APIs.
            </p>

            <div className="site-footer-meta">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="site-footer-email"
              >
                <EnvelopeSimple size={16} weight="bold" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="site-footer-columns">
            {FOOTER_COLUMNS.map((column, index) => (
              <div key={column.heading} className="site-footer-col">
                <h2 className="site-footer-heading">
                  <span>{column.heading}</span>
                  <button
                    type="button"
                    aria-expanded={openGroup === column.heading}
                    aria-controls={`footer-links-${index}`}
                    onClick={() =>
                      setOpenGroup(openGroup === column.heading ? null : column.heading)
                    }
                  >
                    {column.heading}
                    <CaretDown size={16} weight="bold" aria-hidden="true" />
                  </button>
                </h2>
                <div
                  id={`footer-links-${index}`}
                  className="disclosure-panel"
                  data-open={openGroup === column.heading}
                >
                  <div>
                    <ul className="site-footer-list">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          {"to" in link ? (
                            <Link to={link.to} className="site-footer-link">
                              {link.label}
                            </Link>
                          ) : "external" in link && link.external ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="site-footer-link site-footer-link--external"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight
                                size={14}
                                weight="bold"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            <a href={link.href} className="site-footer-link">
                              {link.label}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="site-footer-bottom">
          <p className="site-footer-copyright">
            &copy; {COPYRIGHT_YEAR} {SITE_NAME} &middot; MIT License
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="site-footer-top-btn"
          >
            <ArrowUp size={15} weight="bold" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
