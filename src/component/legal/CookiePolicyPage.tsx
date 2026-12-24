import { Link } from "react-router-dom";
import { SITE_NAME } from "../../config/siteConfig";
import LegalLayout, {
  CodeChip,
  LegalSection,
  LegalTable,
  type TocItem,
} from "./LegalLayout";

const TOC: TocItem[] = [
  { id: "essential", label: "Essential storage" },
  { id: "third-party", label: "Third-party services" },
  { id: "manage", label: "Managing storage" },
];

export default function CookiePolicyPage() {
  return (
    <LegalLayout
      title="Cookie & Storage Policy"
      heroTitle="Cookies &"
      heroAccent="storage."
      lead={`${SITE_NAME} uses no advertising or analytics cookies—only essential storage required to keep you signed in.`}
      toc={TOC}
    >
      <LegalSection id="essential" title="Essential storage" wide>
        <p>
          The app relies solely on essential authentication cookies, browser storage,
          and one optional preference key.
        </p>
        <LegalTable
          caption={`Essential cookies and browser storage used by ${SITE_NAME}`}
          headers={["Name", "Type", "Purpose"]}
          rows={[
            [
              <CodeChip>auth0.*.is.authenticated</CodeChip>,
              "Cookie",
              "Tracks active sign-in state.",
            ],
            [
              <CodeChip>_legacy_auth0.*.is.authenticated</CodeChip>,
              "Cookie",
              "Browser compatibility flag for sign-in state.",
            ],
            [
              "Auth0 browser storage",
              "Local storage",
              "Keeps you signed in across page reloads.",
            ],
            [
              <CodeChip>API_BASE_URL</CodeChip>,
              "Local storage",
              "Optional preference for a custom API server URL.",
            ],
          ]}
        />
      </LegalSection>

      <LegalSection id="third-party" title="Third-party services">
        <p>
          When you sign in through Auth0 or manage billing on Stripe, those services
          may set their own cookies needed for login, checkout, and fraud prevention.
          Requests for Google Fonts, hosted audio streams, and creator-supplied cover
          images also share standard browser request metadata with those hosts.
        </p>
      </LegalSection>

      <LegalSection id="manage" title="Managing storage">
        <p>
          You can inspect or clear cookies and site data anytime in your browser
          settings; clearing sign-in storage will log you out. For more about how we
          handle data, read the <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
