import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import {
  ArrowUpRight,
  CheckCircle,
  EnvelopeSimple,
  MicrophoneStage,
  Plus,
  SealCheck,
  Trash,
  User,
  UserCircle,
} from "@phosphor-icons/react";
import { getApiBaseUrl } from "../utils/api";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useUser } from "../context/UserContext";
import type { DbUser } from "../types/track";
import Navbar from "./Navbar";
import UpgradeButton from "./payment/UpgradeButton";
import ApiKeyManager from "./dashboard/ApiKeyManager";
import StudioDialog from "./dashboard/StudioDialog";
import "./Profile.css";

type Artist = NonNullable<DbUser["artistProfile"]>;

const waves = Array.from({ length: 34 }, (_, i) => (
  <path
    key={i}
    d={`M0 92 C115 ${100 - i * 2} 135 ${10 + i * 5} 230 ${80 + i}
    S360 ${200 - i * 6} 445 ${82 - i} S555 ${-100 + i * 9} 680 ${90 + i}`}
  />
));

function Identity({ user, role }: { user: DbUser; role: string }) {
  const name = user.displayName?.trim();
  const showName = name && !name.includes("@");
  const words = (name || user.email || "Account").split(/\s+/);
  const initials = (
    Array.from(words[0])[0] +
    (words.length > 1 ? Array.from(words[words.length - 1])[0] : "")
  ).toUpperCase();
  const joined = new Date(user.createdAt);
  return (
    <header className="profile-identity">
      <svg
        viewBox="0 0 660 180"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        {waves}
      </svg>
      <div className="profile-record" aria-hidden="true">
        <span>{initials}</span>
      </div>
      <div>
        <div className="profile-meta">
          <strong>{role}</strong>
          {Number.isFinite(joined.getTime()) && (
            <span>
              Member since{" "}
              {joined.toLocaleDateString(undefined, {
                month: "short",
                year: "numeric",
              })}
            </span>
          )}
        </div>
        <h1>{showName ? name : "My profile"}</h1>
        <p>{user.email}</p>
      </div>
    </header>
  );
}

type Details = Pick<DbUser, "displayName" | "email">;

function PersonalDetails({
  user,
  saving,
  setSaving,
}: {
  user: DbUser;
  saving: boolean;
  setSaving: (value: boolean) => void;
}) {
  const { getAccessTokenSilently } = useAuth0();
  const { refreshUser } = useUser();
  const [draft, setDraft] = useState<
    Partial<Details> & { invalidEmail?: boolean }
  >({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const displayName = draft.displayName ?? user.displayName ?? "";
  const email = draft.email ?? user.email;
  const dirty =
    displayName !== (user.displayName ?? "") || email !== user.email;
  const invalidName = !displayName.trim();
  const invalidEmail = draft.invalidEmail ?? !email;

  function edit(values: typeof draft) {
    setDraft(values);
    setSaved(false);
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !dirty || invalidName || invalidEmail) return;
    setSaving(true);
    setError("");
    try {
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        getApiBaseUrl() + "/user",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName: displayName.trim(), email }),
        },
      );
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Could not save changes.",
        );
      await refreshUser();
      setDraft({});
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={save}
      className="profile-panel profile-form"
      aria-labelledby="personal-title"
    >
      <h2 id="personal-title">
        <UserCircle /> Personal information
      </h2>
      <label>
        Display name
        <span className="profile-field">
          <User aria-hidden="true" />
          <input
            autoComplete="name"
            required
            value={displayName}
            disabled={saving}
            onChange={(e) => edit({ ...draft, displayName: e.target.value })}
            aria-label="Display name"
            aria-invalid={invalidName}
            aria-describedby={invalidName ? "name-error" : undefined}
          />
        </span>
        {invalidName && (
          <small className="profile-error" id="name-error">
            Enter a display name.
          </small>
        )}
      </label>
      <label>
        Email address
        <span className="profile-field">
          <EnvelopeSimple aria-hidden="true" />
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            disabled={saving}
            onChange={(e) =>
              edit({
                ...draft,
                email: e.target.value,
                invalidEmail: !e.target.validity.valid,
              })
            }
            aria-label="Email address"
            aria-invalid={invalidEmail}
            aria-describedby={invalidEmail ? "email-error" : undefined}
          />
        </span>
        {invalidEmail && (
          <small className="profile-error" id="email-error">
            Enter a valid email address.
          </small>
        )}
      </label>
      {error && <p role="alert">{error}</p>}
      <footer>
        <span role="status">
          {saved && (
            <>
              <CheckCircle weight="fill" /> Changes saved
            </>
          )}
        </span>
        {dirty && (
          <button
            type="button"
            className="p-btn quiet"
            onClick={() => edit({})}
            disabled={saving}
          >
            Cancel
          </button>
        )}
        <button
          className="p-btn primary"
          disabled={!dirty || invalidName || invalidEmail || saving}
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </footer>
    </form>
  );
}

function Plan({ tier }: { tier: DbUser["tier"] }) {
  return (
    <section className="profile-panel profile-plan" data-tier={tier}>
      <div>
        <h2>Your plan</h2>
        <strong>{tier[0] + tier.slice(1).toLowerCase()}</strong>
      </div>
      <UpgradeButton className="p-btn" />
    </section>
  );
}

function Workspace({ artist, owner }: { artist?: Artist; owner: boolean }) {
  return (
    <section className="profile-panel profile-artist">
      <h2>
        <MicrophoneStage /> Artist profile
      </h2>
      {artist ? (
        <>
          <div className="profile-artist-name">
            <span className="profile-cover" aria-hidden="true">
              {Array.from(artist.artistName).slice(0, 2).join("").toUpperCase()}
            </span>
            <div>
              <strong>
                {artist.artistName}{" "}
                {artist.verified && (
                  <SealCheck aria-label="Verified artist" weight="fill" />
                )}
              </strong>
              <p>{owner ? "Owner" : "Manager"}</p>
            </div>
          </div>
          <div className="profile-links">
            <Link to="/dashboard">
              Open studio <ArrowUpRight />
            </Link>
            <Link to={"/artist/" + encodeURIComponent(artist.artistName)}>
              View public profile <ArrowUpRight />
            </Link>
          </div>
        </>
      ) : (
        <>
          <p>Set up an artist profile to upload tracks and release albums.</p>
          <Link to="/artist/create">
            <Plus /> Create artist profile
          </Link>
        </>
      )}
    </section>
  );
}

function AccountActions({ saving }: { saving: boolean }) {
  const { getAccessTokenSilently, logout } = useAuth0();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    try {
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        getApiBaseUrl() + "/user",
        { method: "DELETE" },
      );
      if (!response.ok)
        throw new Error("Could not delete your account. Try again.");
      await logout({ logoutParams: { returnTo: window.location.origin } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="profile-management">
      <h2>Account management</h2>
      <button
        disabled={saving}
        onClick={() => {
          setError("");
          setConfirming(true);
        }}
      >
        <Trash /> Delete account
      </button>
      {confirming && (
        <StudioDialog
          title="Delete your account?"
          close={() => setConfirming(false)}
          busy={busy}
        >
          <p>
            This permanently deletes your account, playlists and any artist
            profile you own, including its tracks, albums and followers. You
            can’t undo this.
          </p>
          {error && <p role="alert">{error}</p>}
          <footer>
            <button
              className="p-btn"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
            <button
              className="p-btn destructive"
              disabled={busy}
              onClick={remove}
            >
              {busy ? "Deleting…" : "Delete account"}
            </button>
          </footer>
        </StudioDialog>
      )}
    </section>
  );
}

export default function Profile() {
  const { dbUser, activeProfile, refreshUser, error } = useUser();
  const [saving, setSaving] = useState(false);
  const owned = dbUser?.artistProfile;
  const artist =
    dbUser?.managedProfiles?.find((p) => p.id === activeProfile?.id) ??
    owned ??
    dbUser?.managedProfiles?.[0];
  const owner = !!artist && artist.id === owned?.id;
  return (
    <>
      <Navbar backPath="/dashboard" breadcrumbs={[{ label: "User Profile" }]} />
      <main className="profile-page">
        {dbUser ? (
          <>
            <Identity
              user={dbUser}
              role={owner ? "Artist" : artist ? "Artist manager" : "Listener"}
            />
            <div className="profile-grid">
              <PersonalDetails
                key={dbUser.id}
                user={dbUser}
                saving={saving}
                setSaving={setSaving}
              />
              <aside aria-label="Plan and artist profile">
                <Plan tier={dbUser.tier} />
                <Workspace artist={artist} owner={owner} />
              </aside>
            </div>
            <ApiKeyManager key={dbUser.id} />
            <AccountActions saving={saving} />
          </>
        ) : error ? (
          <div className="profile-panel">
            <p role="alert">Couldn’t load your profile.</p>
            <button className="p-btn" onClick={refreshUser}>
              Try again
            </button>
          </div>
        ) : (
          <div className="profile-panel" role="status">
            Loading your profile…
          </div>
        )}
      </main>
    </>
  );
}
