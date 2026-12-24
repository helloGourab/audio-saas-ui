import { useState } from "react";
import { Link } from "react-router-dom";
import TrackManager from "./TrackManager";
import type { Track } from "../types/track";
import { usePlayer } from "../context/PlayerContext";
import ArtistEditForm from "./dashboard/ArtistEditForm";
import FollowerList from "./dashboard/FollowerList";
import AlbumManager from "./AlbumManager";
import ManagerDelegation from "./dashboard/ManagerDelegation";
import PlaylistManager from "./dashboard/PlaylistManager";
import { useUser } from "../context/UserContext";
import Navbar from "./Navbar";
import { motion, MotionConfig } from "motion/react";
import {
  Plus,
  SealCheck,
  ArrowUpRight,
  UploadSimple,
  Pencil,
  MusicNotes,
  Disc,
  Users,
  UserGear,
  VinylRecord,
} from "@phosphor-icons/react";
import StudioDialog from "./dashboard/StudioDialog";
import type { DbUser } from "../types/track";
import "./dashboard/studio.css";

type Profile = NonNullable<DbUser["artistProfile"]>;

export default function Home() {
  const { dbUser, activeProfile, error, refreshUser } = useUser();
  const profiles = [
    ...(dbUser?.artistProfile ? [dbUser.artistProfile] : []),
    ...(dbUser?.managedProfiles ?? []),
  ];
  const artist = profiles.find((p) => p.id === activeProfile?.id);
  return (
    <>
      <Navbar />
      <MotionConfig reducedMotion="user">
        <main className="studio">
          {error ? (
            <div role="alert">
              {error}{" "}
              <button className="pill" onClick={refreshUser}>
                Try again
              </button>
            </div>
          ) : !dbUser || (!artist && profiles.length) ? (
            <div className="bones" role="status" aria-label="Loading studio" />
          ) : (
            <div className="desk">
              {artist ? (
                <Workspace
                  key={artist.id}
                  artist={artist}
                  profiles={profiles}
                />
              ) : (
                <section className="hero">
                  <VinylRecord size={86} weight="duotone" />
                  <div>
                    <h1>Create your artist profile</h1>
                    <p>
                      Set up your artist name and bio to start releasing music.
                    </p>
                    <Link className="pill primary" to="/artist/create">
                      <Plus />
                      Create artist
                    </Link>
                  </div>
                </section>
              )}
              <aside>
                <PlaylistManager />
                <section>
                  <h2>Account</h2>
                  <p>{dbUser.email}</p>
                  <div className="bar">
                    <strong className="capitalize">
                      {dbUser.tier.toLowerCase()} plan
                    </strong>
                    <Link to="/pricing">
                      Manage plan <ArrowUpRight />
                    </Link>
                  </div>
                </section>
              </aside>
            </div>
          )}
        </main>
      </MotionConfig>
    </>
  );
}

function Workspace({
  artist,
  profiles,
}: {
  artist: Profile;
  profiles: Profile[];
}) {
  const { isOwner, setActiveProfile, refreshUser, dbUser } = useUser();
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();
  const [tab, setTab] = useState("Tracks");
  const [modal, setModal] = useState<"edit" | "upload" | null>(null);
  const tabs = [
    ["Tracks", MusicNotes],
    ["Albums", Disc],
    ["Followers", Users],
    ["Managers", UserGear],
  ] as const;
  const initials = artist.artistName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
  function play(track: Track) {
    if (currentTrack?.id === track.id && isPlaying) pauseTrack();
    else
      playTrack({
        ...track,
        artistName: track.artistName || artist.artistName,
      });
  }
  const upload = () => {
    setTab("Tracks");
    setModal("upload");
  };
  return (
    <>
      <section className="hero">
        <div className="pressing" aria-hidden>
          <div className="record" />
          <div className="jacket">
            {initials}
            <svg viewBox="0 0 200 140">
              {Array.from({ length: 26 }, (_, i) => (
                <path
                  key={i}
                  d={`M-5 ${48 + i * 4} C75 ${145 + i * 2} 107 ${-60 + i * 6} 205 ${28 + i * 5}`}
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                />
              ))}
            </svg>
          </div>
        </div>
        <div className="identity">
          <div className="role">
            Artist studio <span>·</span> {isOwner ? "Owner" : "Manager"}
            {profiles.length > 1 && (
              <select
                aria-label="Artist workspace"
                value={artist.id}
                onChange={(e) =>
                  setActiveProfile(
                    profiles.find((p) => p.id === e.target.value)!,
                  )
                }
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.artistName} (
                    {dbUser?.artistProfile?.id === p.id ? "Owner" : "Manager"})
                  </option>
                ))}
              </select>
            )}
          </div>
          <h1>
            {artist.artistName}
            {artist.verified && (
              <SealCheck weight="fill" aria-label="Verified artist" />
            )}
          </h1>
          {artist.bio && <p>{artist.bio}</p>}
        </div>
        <div className="tools">
          <button className="pill primary" onClick={upload}>
            <UploadSimple size={19} weight="bold" />
            Upload track
          </button>
          <button className="pill" onClick={() => setModal("edit")}>
            <Pencil size={16} />
            Edit profile
          </button>
          <Link
            className="public-link"
            to={`/artist/${encodeURIComponent(artist.artistName)}`}
          >
            View public profile <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="catalog">
        <div
          role="tablist"
          aria-label="Artist tools"
          onKeyDown={(e) => {
            const buttons = Array.from(
              e.currentTarget.querySelectorAll("button"),
            );
            const i = buttons.indexOf(e.target as HTMLButtonElement);
            const next = (
              {
                ArrowRight: (i + 1) % buttons.length,
                ArrowLeft: (i + buttons.length - 1) % buttons.length,
                Home: 0,
                End: buttons.length - 1,
              } as Record<string, number>
            )[e.key];
            if (next !== undefined) {
              e.preventDefault();
              buttons[next].focus();
              buttons[next].click();
            }
          }}
        >
          {tabs.slice(0, isOwner ? 4 : 3).map(([name, Icon]) => (
            <button
              key={name}
              role="tab"
              id={name}
              aria-controls="artist-tools"
              aria-selected={tab === name}
              tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}
            >
              <Icon size={19} weight={tab === name ? "fill" : "regular"} />
              {name}
              {tab === name && <motion.i layoutId="studio-line" />}
            </button>
          ))}
        </div>
        <div key={tab} role="tabpanel" id="artist-tools" aria-labelledby={tab}>
          {tab === "Tracks" && (
            <TrackManager
              artistProfile={artist}
              onPlayTrack={play}
              currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
              uploadOpen={modal === "upload"}
              close={() => setModal(null)}
              upload={upload}
            />
          )}
          {tab === "Albums" && <AlbumManager artistProfile={artist} />}
          {tab === "Followers" && <FollowerList artistId={artist.id} studio />}
          {tab === "Managers" && isOwner && (
            <ManagerDelegation artistProfile={artist} />
          )}
        </div>
      </section>
      {modal === "edit" && (
        <StudioDialog title="Edit profile" close={() => setModal(null)}>
          <ArtistEditForm
            artistProfile={artist}
            onUpdateSuccess={() => {
              setModal(null);
              refreshUser();
            }}
          />
        </StudioDialog>
      )}
    </>
  );
}
