import { Link } from "react-router-dom";
import { CONTACT_EMAIL, SITE_NAME } from "../../config/siteConfig";
import LegalLayout, {
  LegalSection,
  LegalTable,
  type TocItem,
} from "./LegalLayout";

const TOC: TocItem[] = [
  { id: "collect", label: "Data we collect" },
  { id: "services", label: "Service providers" },
  { id: "visibility", label: "Public & private data" },
  { id: "deletion", label: "Account deletion" },
  { id: "contact", label: "Contact" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      heroTitle="Privacy"
      heroAccent="policy."
      lead={`What data ${SITE_NAME} collects, who processes it, and how to delete your account.`}
      toc={TOC}
    >
      <LegalSection id="collect" title="Data we collect">
        <ul>
          <li>
            <strong>Account info:</strong> your email address and display name.
          </li>
          <li>
            <strong>Creator &amp; library content:</strong> artist profiles, tracks,
            albums, playlists, likes, follows, and basic play counts.
          </li>
          <li>
            <strong>Billing records:</strong> subscription status and payment
            references handled via Stripe. We do not store card numbers.
          </li>
          <li>
            <strong>API keys:</strong> key labels and creation dates only. Secret
            keys are hashed and never stored in plaintext.
          </li>
          <li>
            <strong>Security logs:</strong> basic request details such as IP address
            and URL, used for security and rate limiting.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="services" title="Service providers" wide>
        <p>
          We do not use advertising trackers or third-party analytics. The providers
          below process only what is needed to run the service.
        </p>
        <LegalTable
          caption={`Third-party services used by ${SITE_NAME}`}
          headers={["Provider", "Purpose"]}
          rows={[
            [<strong>Auth0</strong>, "Account sign-in and authentication."],
            [<strong>Stripe</strong>, "Payments, checkout, and billing management."],
            [<strong>Cloud object storage</strong>, "Audio hosting and streaming delivery."],
            [<strong>Google Fonts</strong>, "Serving typography used in the interface."],
          ]}
        />
      </LegalSection>

      <LegalSection id="visibility" title="Public & private data">
        <ul>
          <li>
            <strong>Public:</strong> artist pages, published tracks and albums,
            public playlists, aggregate counts, and follower display names.
          </li>
          <li>
            <strong>Private:</strong> your email address, draft releases, private
            playlists, billing history, and API keys.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="deletion" title="Account deletion">
        <p>
          You can delete your account anytime from your profile, which removes your
          profile and personal records. Play counts may remain anonymously without
          linking back to you. To cancel billing or request removal of stored audio
          files or copies, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact">
        <p>
          See our <Link to="/cookies">Cookie &amp; Storage Policy</Link> for browser
          storage details, or contact{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with any privacy
          questions.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
