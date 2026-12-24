import { Link } from "react-router-dom";
import {
  ArrowSquareOut,
  Key,
  Playlist,
  UploadSimple,
  Waveform,
} from "@phosphor-icons/react";
import { CONTACT_EMAIL, REPO_URLS, SITE_NAME } from "../../config/siteConfig";
import LegalLayout, {
  LegalSection,
  LegalTable,
  type TocItem,
} from "./LegalLayout";

const TOC: TocItem[] = [
  { id: "features", label: "Features" },
  { id: "plans", label: "Plans" },
  { id: "api", label: "Developer API" },
  { id: "source", label: "Open source" },
];

const FEATURES = [
  {
    icon: Waveform,
    title: "Streaming",
    description:
      "Smooth adaptive audio playback that adjusts automatically to your connection.",
  },
  {
    icon: UploadSimple,
    title: "Creator Studio",
    description:
      "Upload tracks, organize albums, and manage drafts before publishing.",
  },
  {
    icon: Playlist,
    title: "Playlists & Search",
    description:
      "Build public or private playlists and find tracks, artists, and albums fast.",
  },
  {
    icon: Key,
    title: "Developer API",
    description:
      "Integrate catalog search into your own apps with self-service API keys.",
  },
];

export default function AboutPage() {
  return (
    <LegalLayout
      title="About"
      heroTitle="About"
      heroAccent="AudioSaaS."
      lead={`${SITE_NAME} brings audio streaming, creator publishing, playlists, and developer APIs together in one simple platform.`}
      toc={TOC}
    >
      <LegalSection id="features" title="Features" wide>
        <div className="legal-rows">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <article key={title} className="legal-row">
              <h3>
                <Icon size={18} weight="bold" aria-hidden />
                <span>{title}</span>
              </h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </LegalSection>

      <LegalSection id="plans" title="Plans" wide>
        <p>
          Compare full details on the <Link to="/pricing">Pricing</Link> page.
        </p>
        <LegalTable
          caption={`${SITE_NAME} plans and limits`}
          headers={[
            "Plan",
            "Price",
            "Playlists",
            "Tracks / Playlist",
            "Visibility",
            "Managers",
          ]}
          rows={[
            [
              <strong>Free</strong>,
              <span className="tabular">$0/mo</span>,
              <span className="tabular">3</span>,
              <span className="tabular">15</span>,
              "Public only",
              <span className="tabular">1</span>,
            ],
            [
              <strong>Lite</strong>,
              <span className="tabular">$5/mo</span>,
              <span className="tabular">20</span>,
              <span className="tabular">100</span>,
              "Public & private",
              <span className="tabular">2</span>,
            ],
            [
              <strong>Pro</strong>,
              <span className="tabular">$15/mo</span>,
              "Unlimited",
              "Unlimited",
              "Public & private",
              <span className="tabular">5</span>,
            ],
          ]}
        />
      </LegalSection>

      <LegalSection id="api" title="Developer API">
        <p>
          Generate and revoke API keys anytime from your profile for
          programmatic access. Interactive API documentation is available
          directly from the API server.
        </p>
      </LegalSection>

      <LegalSection id="source" title="Open source" wide>
        <p>
          Browse the source repositories below, or reach out via our{" "}
          <Link to="/contact">Contact</Link> page (
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>).
        </p>
        <div className="legal-rows">
          <a
            href={REPO_URLS.frontend}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-row"
          >
            <h3>
              <span>Frontend</span>
              <ArrowSquareOut size={14} weight="bold" aria-hidden />
            </h3>
            <p>Web app, audio player, and creator studio.</p>
          </a>
          <a
            href={REPO_URLS.backend}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-row"
          >
            <h3>
              <span>Backend</span>
              <ArrowSquareOut size={14} weight="bold" aria-hidden />
            </h3>
            <p>Streaming API, media processing, and billing services.</p>
          </a>
        </div>
        <p style={{ marginTop: "16px", fontSize: "0.875rem", opacity: 0.72 }}>
          Source code is licensed under the MIT License.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
