import { Link } from "react-router-dom";
import { EnvelopeSimple } from "@phosphor-icons/react";
import LegalLayout, { LegalSection, type TocItem } from "./LegalLayout";
import { CONTACT_EMAIL, SITE_NAME } from "../../config/siteConfig";

const TOC: TocItem[] = [
  { id: "responsibility", label: "Creator responsibility" },
  { id: "report", label: "Takedown notices" },
  { id: "response", label: "Our response" },
  { id: "counter", label: "Removed in error" },
];

export default function CopyrightPolicyPage() {
  return (
    <LegalLayout
      title="Copyright & Takedowns"
      heroTitle="Copyright &"
      heroAccent="takedowns."
      lead={`Creators must hold the rights to audio and artwork they share on ${SITE_NAME}. Rights holders can request removal by email.`}
      toc={TOC}
    >
      <LegalSection id="responsibility" title="Creator responsibility">
        <p>
          You must own or hold permission to upload and stream any audio files
          and linked artwork you publish on {SITE_NAME}. Uploading does not
          transfer ownership to us — it only grants permission to process and
          play your content through the service.
        </p>
      </LegalSection>

      <LegalSection id="report" title="Send a takedown notice">
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the
          subject <strong>Copyright Takedown Notice</strong> and include:
        </p>
        <ol>
          <li>
            <strong>The work:</strong> Identify or link to the copyrighted
            audio, artwork, or material.
          </li>
          <li>
            <strong>The link or ID:</strong> Provide the track, album, artist,
            or playlist URL or ID on {SITE_NAME}.
          </li>
          <li>
            <strong>Your contact info:</strong> Your full name, relationship to
            the rights holder, and reply email address.
          </li>
          <li>
            <strong>Good-faith statement:</strong> A statement that the use is
            unauthorized and your notice is accurate, signed with your full
            name.
          </li>
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Copyright Takedown Notice")}`}
            className="legal-btn legal-btn-primary"
          >
            <EnvelopeSimple size={18} weight="bold" className="shrink-0" aria-hidden />
            <span>Email takedown notice</span>
          </a>
          <Link to="/contact" className="legal-btn legal-btn-outline">
            Contact
          </Link>
        </div>
      </LegalSection>

      <LegalSection id="response" title="Our response">
        <p>
          Valid notices are reviewed promptly and infringing content is removed
          from catalog listings and playback. Accounts with repeated copyright
          violations may be suspended.
        </p>
      </LegalSection>

      <LegalSection id="counter" title="Removed in error">
        <p>
          If your content was removed by mistake or misidentification, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the
          affected link or ID and proof that you have permission to share it.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
