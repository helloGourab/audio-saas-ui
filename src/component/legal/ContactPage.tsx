import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowSquareOut } from "@phosphor-icons/react";
import LegalLayout, { LegalSection, type TocItem } from "./LegalLayout";
import { CONTACT_EMAIL, REPO_URLS, SITE_NAME } from "../../config/siteConfig";

const TOC: TocItem[] = [
  { id: "email", label: "Email" },
  { id: "topics", label: "Topics" },
  { id: "links", label: "GitHub" },
];

export default function ContactPage() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      } else {
        const input = document.createElement("textarea");
        input.value = CONTACT_EMAIL;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <LegalLayout
      title="Contact"
      heroTitle="Get in"
      heroAccent="touch."
      lead={`Reach ${SITE_NAME} directly by email or browse the source repositories on GitHub.`}
      toc={TOC}
    >
      <LegalSection id="email" title="Direct email" wide>
        <div className="legal-email">
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <p>Privacy, copyright, security, and general inquiries.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="legal-btn legal-btn-primary"
              aria-live="polite"
            >
              {copied ? "Copied" : "Copy email"}
            </button>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="legal-btn legal-btn-outline"
            >
              <span>Open mail app</span>
            </a>
          </div>
        </div>
      </LegalSection>

      <LegalSection id="topics" title="Topics" wide>
        <div className="legal-rows">
          <Link to="/privacy#deletion" className="legal-row">
            <h3>
              <span>Privacy &amp; deletion</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>Data requests and account deletion details.</p>
          </Link>

          <Link to="/copyright" className="legal-row">
            <h3>
              <span>Copyright &amp; takedowns</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>Submit a takedown notice or counter-notice.</p>
          </Link>

          <Link to="/security" className="legal-row">
            <h3>
              <span>Security reports</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>Privately disclose vulnerabilities or bugs.</p>
          </Link>

          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME} Inquiry`)}`}
            className="legal-row"
          >
            <h3>
              <span>General &amp; bugs</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>Questions, feedback, or broken features.</p>
          </a>
        </div>
      </LegalSection>

      <LegalSection id="links" title="GitHub" wide>
        <div className="legal-rows">
          <a
            href={REPO_URLS.frontend}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-row"
          >
            <h3>
              <span>Frontend UI</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>helloGourab/audio-saas-ui</p>
          </a>

          <a
            href={REPO_URLS.backend}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-row"
          >
            <h3>
              <span>Backend API</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>assignment-sets/audio-saas-backend</p>
          </a>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
