import { Link } from "react-router-dom";
import { ArrowRight, ArrowSquareOut } from "@phosphor-icons/react";
import LegalLayout, {
  CodeChip,
  LegalSection,
  type TocItem,
} from "./LegalLayout";
import { LEGAL_NAV_ITEMS, REPO_URLS, SITE_NAME } from "../../config/siteConfig";

const TOC: TocItem[] = [
  { id: "public", label: "Public" },
  { id: "dynamic", label: "Dynamic routes" },
  { id: "studio", label: "Account & studio" },
  { id: "payment", label: "Payment status" },
  { id: "info-legal", label: "Info & legal" },
  { id: "resources", label: "Resources" },
];

export default function SitemapPage() {
  return (
    <LegalLayout
      title="Site Map"
      heroTitle="Site"
      heroAccent="map."
      lead={`Directory of every page, route pattern, and resource in ${SITE_NAME}.`}
      toc={TOC}
    >
      <LegalSection id="public" title="Public" wide>
        <div className="legal-rows">
          <Link to="/" className="legal-row">
            <h3>
              <span>Explore &amp; Search</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/</CodeChip> — Discover tracks, albums, artists, and
              playlists.
            </p>
          </Link>

          <Link to="/pricing" className="legal-row">
            <h3>
              <span>Pricing</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/pricing</CodeChip> — Compare plans and start checkout.
            </p>
          </Link>
        </div>
      </LegalSection>

      <LegalSection id="dynamic" title="Dynamic URL patterns" wide>
        <div className="legal-rows">
          <div className="legal-row">
            <h3>
              <span>Artist profile</span>
            </h3>
            <p>
              <CodeChip>/artist/:artistName</CodeChip> — Public artist bio,
              albums, and tracks.
            </p>
          </div>

          <div className="legal-row">
            <h3>
              <span>Playlist</span>
            </h3>
            <p>
              <CodeChip>/playlist/:id</CodeChip> — Shared playlist and track
              listing.
            </p>
          </div>
        </div>
      </LegalSection>

      <LegalSection id="studio" title="Account & studio" wide>
        <p style={{ fontSize: "0.9rem", color: "#9e9e9e" }}>Requires sign-in</p>
        <div className="legal-rows">
          <Link to="/dashboard" className="legal-row">
            <h3>
              <span>Creator Studio</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/dashboard</CodeChip> — Manage artists, albums, tracks,
              and playlists.
            </p>
          </Link>

          <Link to="/profile" className="legal-row">
            <h3>
              <span>Profile &amp; API Keys</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/profile</CodeChip> — Account details, billing, and API
              keys.
            </p>
          </Link>

          <Link to="/artist/create" className="legal-row">
            <h3>
              <span>Create Artist</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/artist/create</CodeChip> — Register a new artist
              profile.
            </p>
          </Link>
        </div>
      </LegalSection>

      <LegalSection id="payment" title="Payment status" wide>
        <p style={{ fontSize: "0.9rem", color: "#9e9e9e" }}>
          Checkout redirect
        </p>
        <div className="legal-rows">
          <Link to="/payment/success" className="legal-row">
            <h3>
              <span>Payment Success</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/payment/success</CodeChip> — Shown after a completed
              checkout.
            </p>
          </Link>

          <Link to="/payment/failure" className="legal-row">
            <h3>
              <span>Payment Failure</span>
              <ArrowRight size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/payment/failure</CodeChip> — Shown when checkout is
              canceled or fails.
            </p>
          </Link>
        </div>
      </LegalSection>

      <LegalSection id="info-legal" title="Info & legal" wide>
        <div className="legal-rows">
          {LEGAL_NAV_ITEMS.map((item) => {
            return (
              <Link key={item.path} to={item.path} className="legal-row">
                <h3>
                  <span>{item.shortLabel ?? item.label}</span>
                  <ArrowRight size={15} aria-hidden />
                </h3>
                <p>
                  <CodeChip>{item.path}</CodeChip> — {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </LegalSection>

      <LegalSection id="resources" title="Resources" wide>
        <div className="legal-rows">
          <a href="/llms.txt" className="legal-row">
            <h3>
              <span>llms.txt</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/llms.txt</CodeChip> — Site index for AI agents.
            </p>
          </a>

          <a href="/llms-full.txt" className="legal-row">
            <h3>
              <span>llms-full.txt</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/llms-full.txt</CodeChip> — Full Markdown context pack.
            </p>
          </a>

          <a href="/sitemap.xml" className="legal-row">
            <h3>
              <span>XML Sitemap</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/sitemap.xml</CodeChip>
            </p>
          </a>

          <a href="/robots.txt" className="legal-row">
            <h3>
              <span>robots.txt</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/robots.txt</CodeChip>
            </p>
          </a>

          <a href="/.well-known/security.txt" className="legal-row">
            <h3>
              <span>security.txt</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>
              <CodeChip>/.well-known/security.txt</CodeChip>
            </p>
          </a>

          <a
            href={REPO_URLS.frontend}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-row"
          >
            <h3>
              <span>GitHub UI</span>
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
              <span>GitHub Backend</span>
              <ArrowSquareOut size={15} aria-hidden />
            </h3>
            <p>assignment-sets/audio-saas-backend</p>
          </a>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
