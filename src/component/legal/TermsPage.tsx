import { Link } from "react-router-dom";
import { CONTACT_EMAIL, SITE_NAME } from "../../config/siteConfig";
import LegalLayout, { LegalSection, type TocItem } from "./LegalLayout";

const TOC: TocItem[] = [
  { id: "accounts", label: "Accounts" },
  { id: "content", label: "Content" },
  { id: "billing", label: "Billing" },
  { id: "fair-use", label: "Fair use" },
  { id: "termination", label: "Termination" },
  { id: "liability", label: "Liability" },
];

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      heroTitle="Terms of"
      heroAccent="service."
      lead={`Straightforward rules for using ${SITE_NAME}.`}
      toc={TOC}
    >
      <LegalSection id="accounts" title="Accounts">
        <p>
          Keep your login credentials and API keys private, and revoke any key if you
          suspect exposure. You are responsible for activity under your account,
          including actions taken by delegated managers.
        </p>
      </LegalSection>

      <LegalSection id="content" title="Content">
        <p>
          Only upload audio and link artwork you have the rights to use. By uploading,
          you grant {SITE_NAME} permission to host, process, and stream it on the
          platform.
        </p>
        <p>
          All uploads must follow our{" "}
          <Link to="/acceptable-use">Acceptable Use Policy</Link> and{" "}
          <Link to="/copyright">Copyright &amp; Takedowns</Link> guidelines.
        </p>
      </LegalSection>

      <LegalSection id="billing" title="Billing">
        <p>
          Plans (Free, Lite, and Pro) and metered API usage are billed through Stripe.
          You can change or cancel plans anytime through the billing portal, and{" "}
          {SITE_NAME} stores no card details.
        </p>
      </LegalSection>

      <LegalSection id="fair-use" title="Fair use">
        <p>
          Respect your plan limits and API rate limits. Do not scrape the platform,
          abuse endpoints, or disrupt playback for others.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="Termination">
        <p>
          Accounts may be suspended for abuse or deleted anytime by the owner. See{" "}
          <Link to="/privacy#deletion">account deletion</Link> in the Privacy Policy
          for what gets removed.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="Liability">
        <p>
          {SITE_NAME} is provided “as is” without warranties of any kind, to the
          fullest extent permitted by law. These terms are intentionally neutral and
          do not assert exclusive jurisdiction in any specific country.
        </p>
        <p>
          Questions? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
