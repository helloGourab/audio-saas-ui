import { usePlaylistTracks } from "../context/EngagementContext";
import StudioDialog from "./dashboard/StudioDialog";
import Artwork from "./landing/Artwork";
import { formatDuration } from "./landing/duration";
import PublicTrackItem from "./track/PublicTrackItem";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../context/UserContext";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Playlist, Track } from "../types/track";
import { usePlayer } from "../context/PlayerContext";
import PublicHeader from "./PublicHeader";
import UpgradeModal from "./payment/UpgradeModal";
import {
  Pencil,
  Trash,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Lock,
  Globe,
} from "@phosphor-icons/react";

export default function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  return <PlaylistDetails key={id} id={id!} />;
}
function PlaylistDetails({ id }: { id: string }) {
  const [confirmation, confirmAction] = useState<Track | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { dbUser, refreshUser } = useUser();
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit metadata form state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editIsPublic, setEditIsPublic] = useState(false);
  const [editThumbnailUrl, setEditThumbnailUrl] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState("");

  const isOwner = dbUser && playlist && playlist.userId === dbUser.id;

  const playlistTracks = usePlaylistTracks();
  const pending = useRef<AbortController | null>(null);
  const fetchPlaylist = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setError(null);
    try {
      const baseUrl = getApiBaseUrl();
      const token = isAuthenticated ? await getAccessTokenSilently() : null;
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${baseUrl}/playlist/${id}`, {
        headers,
        signal: controller.signal,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch playlist");
      }

      if (controller.signal.aborted) return;
      const members = playlistTracks(id);
      members.clear();
      data.tracks?.forEach((track: Track) => members.add(track.id));
      setPlaylist(data);
      setEditName(data.name);
      setEditIsPublic(data.isPublic);
      setEditThumbnailUrl(data.thumbnailUrl || "");
    } catch (err: unknown) {
      if (!controller.signal.aborted) setError(getErrorMessage(err));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [id, isAuthenticated, getAccessTokenSilently, playlistTracks]);

  useEffect(() => {
    fetchPlaylist();
    return () => pending.current?.abort();
  }, [fetchPlaylist]);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id && isPlaying) pauseTrack();
    else if (playlist)
      playTrack({
        ...track,
        playlist: { id: playlist.id, name: playlist.name },
      });
  };

  const handleUpdateMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlist || !editName.trim()) return;

    setEditLoading(true);
    setEditError(null);
    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/playlist/${playlist.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          isPublic: editIsPublic,
          thumbnailUrl: editThumbnailUrl.trim() || null,
        }),
      });

      const data = await response.json();
      if (response.status === 402) {
        setUpgradeModalMessage(
          data.error || "This action requires an upgraded plan.",
        );
        setUpgradeModalOpen(true);
        setShowEditModal(false);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to update playlist details");
      }

      setShowEditModal(false);
      await fetchPlaylist();
      refreshUser(); // Sync user context
    } catch (err: unknown) {
      setEditError(getErrorMessage(err));
    } finally {
      setEditLoading(false);
    }
  };

  const [actionError, setActionError] = useState("");
  async function handleConfirmation() {
    if (!playlist || !confirmation || !isOwner) return;
    setBusy(true);
    setActionError("");
    try {
      const token = await getAccessTokenSilently();
      const suffix =
        confirmation === "delete" ? "" : "/tracks/" + confirmation.id;
      const response = await fetch(
        getApiBaseUrl() + "/playlist/" + playlist.id + suffix,
        { method: "DELETE", headers: { Authorization: "Bearer " + token } },
      );
      if (!response.ok)
        throw Error(
          confirmation === "delete"
            ? "Couldn’t delete playlist."
            : "Couldn’t remove track.",
        );
      if (confirmation === "delete") {
        refreshUser();
        navigate("/dashboard");
      } else await fetchPlaylist();
      confirmAction(null);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const moveTrack = async (index: number, direction: "up" | "down") => {
    if (!playlist || !playlist.tracks) return;

    const newTracks = [...playlist.tracks];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newTracks.length) return;

    // Swap tracks
    const temp = newTracks[index];
    newTracks[index] = newTracks[targetIndex];
    newTracks[targetIndex] = temp;

    setActionError("");
    // Optimistically set state
    setBusy(true);
    setPlaylist({ ...playlist, tracks: newTracks });

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/playlist/${playlist.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          trackOrder: newTracks.map((t) => t.id),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update track order");
      }

      await fetchPlaylist(); // Sync and fetch actual gapless sequencing
    } catch (err: unknown) {
      setActionError(getErrorMessage(err));
      await fetchPlaylist(); // Rollback on error
    } finally {
      setBusy(false);
    }
  };
  const tracks = playlist?.tracks ?? [];
  const total = tracks.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
  const first = tracks.find((t) => !t.state || t.state === "ready");
  const playing = isPlaying && tracks.some((t) => t.id === currentTrack?.id);
  const { state } = useLocation();
  const creator =
    playlist?.creatorName ||
    (isOwner ? dbUser?.displayName : state?.creatorName);
  return (
    <div className="public-surface">
      <PublicHeader
        actions={
          isOwner
            ? [
                {
                  label: "Edit details",
                  icon: Pencil,
                  onClick: () => {
                    setEditName(playlist.name);
                    setEditThumbnailUrl(playlist.thumbnailUrl || "");
                    setEditIsPublic(playlist.isPublic);
                    setEditError(null);
                    setShowEditModal(true);
                  },
                },
                {
                  label: "Delete playlist",
                  icon: Trash,
                  onClick: () => {
                    setActionError("");
                    confirmAction("delete");
                  },
                  destructive: true,
                },
              ]
            : undefined
        }
      />
      <main className="listen listen-page">
        {loading ? (
          <div
            className="listen-loading"
            role="status"
            aria-label="Loading playlist"
          />
        ) : error ? (
          <div className="listen-note" role="alert">
            Playlist unavailable. {error}
            <button
              className="listen-btn"
              onClick={() => {
                setLoading(true);
                fetchPlaylist();
              }}
            >
              Try again
            </button>
            <Link to="/">Explore music</Link>
          </div>
        ) : (
          playlist && (
            <>
              <header className="listen-hero">
                <Artwork
                  name={playlist.name}
                  src={playlist.thumbnailUrl}
                  className="playlist-art rounded-xl"
                />
                <div className="min-w-0">
                  <div className="listen-label">
                    {playlist.isPublic ? (
                      <>
                        <Globe size={16} />
                        Public playlist
                      </>
                    ) : (
                      <>
                        <Lock size={16} />
                        Private playlist
                      </>
                    )}
                  </div>
                  <h1>{playlist.name}</h1>
                  <div className="listen-meta">
                    {creator && <b className="text-white">{creator} · </b>}
                    {tracks.length} track{tracks.length !== 1 && "s"} ·{" "}
                    {formatDuration(total)}
                  </div>
                  {first && (
                    <button
                      className="listen-btn primary mt-4"
                      onClick={() =>
                        playing ? pauseTrack() : handlePlayTrack(first)
                      }
                    >
                      {playing ? (
                        <>
                          <Pause weight="fill" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play weight="fill" />
                          Play
                        </>
                      )}
                    </button>
                  )}
                </div>
              </header>
              <section className="mt-7">
                <h2>Tracks</h2>
                {actionError && !confirmation && (
                  <p role="alert">{actionError}</p>
                )}
                {!tracks.length && (
                  <div className="listen-note">
                    This playlist is empty.
                    {isOwner && (
                      <Link className="listen-btn" to="/">
                        Find tracks
                      </Link>
                    )}
                  </div>
                )}
                {tracks.map((track, i) => (
                  <div key={track.id} className="md:flex items-center">
                    <div className="min-w-0 flex-1">
                      <PublicTrackItem
                        track={track}
                        currentPlayingTrackId={
                          isPlaying ? currentTrack?.id : undefined
                        }
                        onPlayTrack={handlePlayTrack}
                      />
                    </div>
                    {isOwner && (
                      <div className="listen-tools flex justify-end">
                        <button
                          aria-label={"Move up " + track.title}
                          disabled={busy || i === 0}
                          onClick={() => moveTrack(i, "up")}
                        >
                          <ArrowUp />
                        </button>
                        <button
                          aria-label={"Move down " + track.title}
                          disabled={busy || i === tracks.length - 1}
                          onClick={() => moveTrack(i, "down")}
                        >
                          <ArrowDown />
                        </button>
                        <button
                          aria-label={"Remove " + track.title}
                          disabled={busy}
                          onClick={() => {
                            setActionError("");
                            confirmAction(track);
                          }}
                        >
                          <Trash />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </section>
              {isOwner && showEditModal && (
                <StudioDialog
                  title="Edit playlist"
                  busy={editLoading}
                  close={() => setShowEditModal(false)}
                >
                  <form className="listen-form" onSubmit={handleUpdateMetadata}>
                    <label>
                      Playlist name
                      <input
                        required
                        maxLength={100}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </label>
                    <label>
                      Cover URL
                      <input
                        type="url"
                        placeholder="https://"
                        maxLength={1000}
                        value={editThumbnailUrl}
                        onChange={(e) => setEditThumbnailUrl(e.target.value)}
                      />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={editIsPublic}
                        onChange={(e) => setEditIsPublic(e.target.checked)}
                      />{" "}
                      Public playlist
                    </label>
                    {editError && <p role="alert">{editError}</p>}
                    <button
                      className="listen-btn primary"
                      disabled={editLoading || !editName.trim()}
                    >
                      {editLoading ? "Saving…" : "Save changes"}
                    </button>
                  </form>
                </StudioDialog>
              )}
              {isOwner && confirmation && (
                <StudioDialog
                  title={
                    confirmation === "delete"
                      ? "Delete playlist?"
                      : "Remove track?"
                  }
                  busy={busy}
                  close={() => {
                    setActionError("");
                    confirmAction(null);
                  }}
                >
                  <p>
                    {confirmation === "delete" ? (
                      <>Deleting “{playlist.name}” can’t be undone.</>
                    ) : (
                      <>
                        Remove “{confirmation.title}” from “{playlist.name}”?
                      </>
                    )}
                  </p>
                  {actionError && (
                    <p className="text-red-300" role="alert">
                      {actionError}
                    </p>
                  )}
                  <div className="listen-actions justify-end mt-6">
                    <button
                      className="listen-btn"
                      disabled={busy}
                      onClick={() => {
                        setActionError("");
                        confirmAction(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="listen-btn danger"
                      disabled={busy}
                      onClick={handleConfirmation}
                    >
                      {busy
                        ? "Working…"
                        : confirmation === "delete"
                          ? "Delete playlist"
                          : "Remove track"}
                    </button>
                  </div>
                </StudioDialog>
              )}
            </>
          )
        )}
      </main>
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
