import { Link } from "react-router-dom";
import { EnvelopeSimple } from "@phosphor-icons/react";
import LegalLayout, { LegalSection, type TocItem } from "./LegalLayout";
import { CONTACT_EMAIL, SITE_NAME } from "../../config/siteConfig";

const TOC: TocItem[] = [
  { id: "content", label: "Prohibited content" },
  { id: "conduct", label: "Prohibited conduct" },
  { id: "enforcement", label: "Enforcement" },
];

export default function AcceptableUsePage() {
  return (
    <LegalLayout
      title="Acceptable Use"
      heroTitle="Acceptable"
      heroAccent="use."
      lead={`Guidelines for streaming, uploading, and using the ${SITE_NAME} API responsibly.`}
      toc={TOC}
    >
      <LegalSection id="content" title="Prohibited content">
        <p>Do not upload, publish, or link any of the following:</p>
        <ul>
          <li>
            <strong>Infringing audio or artwork:</strong> Recordings, samples,
            or images you do not own or have permission to share. See{" "}
            <Link to="/copyright">Copyright &amp; Takedowns</Link>.
          </li>
          <li>
            <strong>Malware or spoofed files:</strong> Executables, scripts, or
            non-audio payloads disguised as media uploads.
          </li>
          <li>
            <strong>Illegal or abusive material:</strong> Content involving
            harassment, fraud, hate, exploitation, or unlawful activity.
          </li>
          <li>
            <strong>Impersonation:</strong> Pretending to be another artist,
            label, or organization.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="conduct" title="Prohibited conduct">
        <p>Do not misuse the platform, player, or API:</p>
        <ul>
          <li>
            <strong>Scraping:</strong> Automated bulk collection of catalog
            data or audio streams without permission.
          </li>
          <li>
            <strong>Bypassing rate limits:</strong> Flooding requests or
            rotating accounts to evade usage limits.
          </li>
          <li>
            <strong>Fake engagement:</strong> Artificially inflating play
            counts, likes, or search activity.
          </li>
          <li>
            <strong>Unauthorized probing:</strong> Attempting to access other
            users’ accounts, private content, or API keys.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="enforcement" title="Enforcement">
        <p>
          Content that violates these rules may be removed, and accounts or API
          keys involved in severe or repeated abuse may be suspended.
        </p>
        <p>
          To report a violation, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the
          relevant link or ID.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME} Abuse Report`)}`}
            className="legal-btn legal-btn-primary"
          >
            <EnvelopeSimple size={18} weight="bold" className="shrink-0" aria-hidden />
            <span>Report via email</span>
          </a>
          <Link to="/contact" className="legal-btn legal-btn-outline">
            Contact
          </Link>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
