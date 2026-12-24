import { EnvelopeSimple } from "@phosphor-icons/react";
import LegalLayout, { LegalSection, type TocItem } from "./LegalLayout";
import { CONTACT_EMAIL, SITE_NAME } from "../../config/siteConfig";

const TOC: TocItem[] = [
  { id: "measures", label: "Security measures" },
  { id: "report", label: "Report a vulnerability" },
];

export default function SecurityPage() {
  return (
    <LegalLayout
      title="Security"
      heroTitle="Security"
      heroAccent="practices."
      lead={`How ${SITE_NAME} protects accounts, API keys, and payments — and how to report security issues privately.`}
      toc={TOC}
    >
      <LegalSection id="measures" title="Security measures" wide>
        <div className="legal-rows">
          <div className="legal-row">
            <h3>
              <span>Account access</span>
            </h3>
            <p>
              OAuth sign-in with scoped permissions across artists, albums,
              tracks, and playlists.
            </p>
          </div>

          <div className="legal-row">
            <h3>
              <span>API keys</span>
            </h3>
            <p>
              Shown once when created and stored securely as one-way hashes,
              never in plain text.
            </p>
          </div>

          <div className="legal-row">
            <h3>
              <span>Payments</span>
            </h3>
            <p>
              Handled directly by Stripe. {SITE_NAME} never sees or stores your
              card details.
            </p>
          </div>

          <div className="legal-row">
            <h3>
              <span>Abuse protection</span>
            </h3>
            <p>
              Rate limiting and strict input validation protect endpoints from
              automated abuse and malformed requests.
            </p>
          </div>
        </div>
      </LegalSection>

      <LegalSection id="report" title="Report a vulnerability">
        <p>
          If you discover a security issue, please report it privately to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with steps to
          reproduce before disclosing publicly. Security contact details are
          also published at{" "}
          <a href="/.well-known/security.txt">/.well-known/security.txt</a>.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME} Security Report`)}`}
            className="legal-btn legal-btn-primary"
          >
            <EnvelopeSimple
              size={18}
              weight="bold"
              className="shrink-0"
              aria-hidden
            />
            <span>Report via email</span>
          </a>
          <a
            href="/.well-known/security.txt"
            className="legal-btn legal-btn-outline"
          >
            View security.txt
          </a>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
