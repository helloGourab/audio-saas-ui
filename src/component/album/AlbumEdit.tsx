import Artwork from "../landing/Artwork";
import { useState, useEffect, useEffectEvent } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Album, AlbumTrack, Track } from "../../types/track";
import {
  CaretLeft,
  CaretUp,
  CaretDown,
  Trash,
  Plus,
  CheckCircle,
  WarningOctagon,
  LockKey,
  Disc,
  MusicNotes,
  ShieldCheck,
  Check,
} from "@phosphor-icons/react";

interface AlbumEditProps {
  albumId: string;
  allArtistTracks: Track[];
  onBack: () => void;
}

export default function AlbumEdit({
  albumId,
  allArtistTracks,
  onBack,
}: AlbumEditProps) {
  const { getAccessTokenSilently } = useAuth0();

  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Metadata form state
  const [title, setTitle] = useState("");
  const [coverArtUrl, setCoverArtUrl] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [metaSaving, setMetaSaving] = useState(false);
  const [metaStatus, setMetaStatus] = useState("");

  // Tracks management state
  const [tracksInAlbum, setTracksInAlbum] = useState<AlbumTrack[]>([]);
  const [selectedTrackToAdd, setSelectedTrackToAdd] = useState("");
  const [trackOrderDirty, setTrackOrderDirty] = useState(false);
  const [trackActionLoading, setTrackActionLoading] = useState(false);

  // Publish state
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  const fetchAlbumDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${albumId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load album private details");
      }

      const data: Album = await response.json();
      setAlbum(data);
      setTitle(data.title);
      setCoverArtUrl(data.coverArtUrl || "");
      if (data.releaseDate) {
        setReleaseDate(data.releaseDate.split("T")[0]);
      } else {
        setReleaseDate("");
      }
      setTracksInAlbum(data.tracks || []);
      setTrackOrderDirty(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const load = useEffectEvent(fetchAlbumDetails);
  useEffect(() => {
    load();
  }, [albumId]);

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!album) return;

    setMetaSaving(true);
    setMetaStatus("");

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const payload = {
        title: title.trim(),
        coverArtUrl: coverArtUrl.trim() || null,
        releaseDate: releaseDate ? new Date(releaseDate).toISOString() : null,
      };

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${album.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update metadata");
      }

      setMetaStatus("Metadata saved successfully!");
      setTimeout(() => setMetaStatus(""), 3000);
    } catch (err: unknown) {
      setMetaStatus(`Error: ${getErrorMessage(err)}`);
    } finally {
      setMetaSaving(false);
    }
  };

  // Add a track to the album
  const handleAddTrack = async () => {
    if (!album || !selectedTrackToAdd) return;
    setTrackActionLoading(true);

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${album.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            addTrackIds: [selectedTrackToAdd],
          }),
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to add track");
      }

      setSelectedTrackToAdd("");
      await fetchAlbumDetails();
    } catch (err: unknown) {
      alert(`Add track failed: ${getErrorMessage(err)}`);
    } finally {
      setTrackActionLoading(false);
    }
  };

  // Remove a track from the album
  const handleRemoveTrack = async (trackId: string) => {
    if (!album) return;
    const confirmed = window.confirm(
      "Are you sure you want to remove this track from the album?",
    );
    if (!confirmed) return;

    setTrackActionLoading(true);

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${album.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            removeTrackIds: [trackId],
          }),
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to remove track");
      }

      await fetchAlbumDetails();
    } catch (err: unknown) {
      alert(`Remove track failed: ${getErrorMessage(err)}`);
    } finally {
      setTrackActionLoading(false);
    }
  };

  // Track ordering movements
  const moveTrack = (index: number, direction: "up" | "down") => {
    if (!album || album.status === "PUBLISHED") return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= tracksInAlbum.length) return;

    const updated = [...tracksInAlbum];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;

    setTracksInAlbum(updated);
    setTrackOrderDirty(true);
  };

  const handleSaveTrackOrder = async () => {
    if (!album) return;
    setTrackActionLoading(true);

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const trackOrder = tracksInAlbum.map((t) => t.id);

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${album.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            trackOrder,
          }),
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save track order");
      }

      setTrackOrderDirty(false);
      await fetchAlbumDetails();
    } catch (err: unknown) {
      alert(`Save order failed: ${getErrorMessage(err)}`);
    } finally {
      setTrackActionLoading(false);
    }
  };

  const handlePublishAlbum = async () => {
    if (!album) return;

    const confirmed = window.confirm(
      "Are you absolutely sure you want to PUBLISH this album? Once published, the tracklist becomes completely locked and immutable. You will only be able to edit the basic text/date metadata.",
    );
    if (!confirmed) return;

    setPublishLoading(true);
    setPublishError(null);

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${album.id}/publish`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to publish album");
      }

      await fetchAlbumDetails();
    } catch (err: unknown) {
      setPublishError(getErrorMessage(err));
    } finally {
      setPublishLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const totalPlaytimeSeconds = tracksInAlbum.reduce(
    (sum, t) => sum + t.durationSeconds,
    0,
  );
  const totalPlaytimeMinutes = Math.round(totalPlaytimeSeconds / 60);
  const trackCountVal = tracksInAlbum.length;

  const isTrackCountValid = trackCountVal >= 7 && trackCountVal <= 30;
  const isPlaytimeValid =
    totalPlaytimeSeconds >= 1200 && totalPlaytimeSeconds <= 9000;

  const tracksInAlbumIds = new Set(tracksInAlbum.map((t) => t.id));
  const addableTracks = allArtistTracks.filter(
    (t) => t.state === "ready" && !tracksInAlbumIds.has(t.id),
  );

  if (loading && !album) {
    return (
      <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-8 text-center font-spotify-ui select-none">
        <p className="text-spotify-text-muted animate-pulse text-xs font-bold uppercase tracking-widest">
          Fetching album details...
        </p>
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-8 text-center space-y-4 font-spotify-ui select-none">
        <p className="text-red-400 text-xs font-semibold uppercase tracking-wider">
          Failed to retrieve album details: {error || "Unknown error"}
        </p>
        <button
          onClick={onBack}
          className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-2.5 rounded-full transition text-xs uppercase tracking-widest cursor-pointer"
        >
          ← Go Back
        </button>
      </div>
    );
  }

  const isPublished = album.status === "PUBLISHED";

  return (
    <div className="editor space-y-5">
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-spotify-surface border border-spotify-border/40 p-4 rounded-xl">
        <button
          onClick={onBack}
          className="text-xs text-spotify-text-muted hover:text-white font-extrabold transition flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
        >
          <CaretLeft size={14} weight="bold" />
          <span>Back to Albums</span>
        </button>
        <div className="flex items-center gap-3">
          <span
            className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
              isPublished
                ? "bg-spotify-green/10 text-spotify-green border-spotify-green/20"
                : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
            }`}
          >
            {album.status}
          </span>
        </div>
      </div>

      <div className="edit-grid">
        {/* Left Column: Metadata Forms */}
        <div className="space-y-6 ">
          <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy space-y-5">
            <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
              <Disc size={16} weight="fill" className="text-spotify-green" />
              <span>Album details</span>
            </h3>

            <form onSubmit={handleSaveMetadata} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="AlbumEdit1"
                  className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1"
                >
                  Album Title
                </label>
                <input
                  id="AlbumEdit1"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="AlbumEdit2"
                  className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1"
                >
                  Cover Art URL
                </label>
                <input
                  id="AlbumEdit2"
                  type="url"
                  placeholder="https://example.com/cover.jpg"
                  value={coverArtUrl}
                  onChange={(e) => setCoverArtUrl(e.target.value)}
                  className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition placeholder-spotify-text-muted"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="AlbumEdit3"
                  className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1"
                >
                  Release Date
                </label>
                <input
                  id="AlbumEdit3"
                  type="date"
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition text-spotify-text-highlight"
                />
              </div>

              <button
                type="submit"
                disabled={metaSaving}
                className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black disabled:opacity-40 hover:scale-[1.01] active:scale-99 shadow-spotify-medium cursor-pointer"
              >
                {metaSaving ? "Saving Metadata..." : "Save Metadata"}
              </button>
            </form>

            {metaStatus && (
              <p className="text-center text-xs text-spotify-green font-bold uppercase tracking-wider animate-pulse pt-2">
                {metaStatus}
              </p>
            )}

            {/* Album Cover Art Preview Widget */}
            <div className="pt-4 border-t border-spotify-border/40 flex justify-center">
              <div className="w-36 h-36 bg-spotify-mid-dark border border-spotify-border/40 rounded-xl flex items-center justify-center overflow-hidden shadow-spotify-heavy">
                <Artwork
                  src={coverArtUrl}
                  name={title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tracklist & Publication */}
        <div className=" space-y-6">
          {/* Locked status banner */}
          {isPublished && (
            <div className="p-4 bg-spotify-green/10 rounded-xl border border-spotify-green/20 text-spotify-green font-extrabold text-xs uppercase tracking-widest flex items-center gap-2">
              <LockKey size={16} weight="fill" />
              <span>Published tracklists are locked.</span>
            </div>
          )}

          {/* Tracklist management panel */}
          <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy space-y-5">
            <div className="flex justify-between items-center pb-2 border-b border-spotify-border/40">
              <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5">
                <MusicNotes
                  size={16}
                  weight="fill"
                  className="text-spotify-green"
                />
                <span>Track order</span>
              </h3>
              {trackOrderDirty && !isPublished && (
                <button
                  onClick={handleSaveTrackOrder}
                  disabled={trackActionLoading}
                  className="bg-spotify-green hover:bg-spotify-green-hover text-black text-[10px] font-black px-4.5 py-2 rounded-full transition shadow-spotify-medium uppercase tracking-widest cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1"
                >
                  <Check size={11} weight="bold" />
                  <span>Save Order</span>
                </button>
              )}
            </div>

            {tracksInAlbum.length === 0 ? (
              <p className="text-xs text-spotify-text-muted font-semibold italic py-4">
                No tracks in this album yet.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                {tracksInAlbum.map((track, index) => (
                  <div
                    key={track.id}
                    className="order-line flex justify-between items-center bg-spotify-mid-dark/50 border border-spotify-border/40 hover:bg-spotify-surface-hover/50 p-3.5 rounded-xl text-xs transition duration-150 group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-spotify-text-muted">
                        {(index + 1).toString().padStart(2, "0")}
                      </span>
                      <span className="font-extrabold text-white">
                        {track.title}
                      </span>
                      <span className="text-[10px] text-spotify-text-muted font-bold font-mono">
                        ({formatDuration(track.durationSeconds)})
                      </span>
                    </div>

                    {/* Controls (Disabled if published) */}
                    {!isPublished && (
                      <div className="flex items-center gap-1.5">
                        {/* Move Up */}
                        <button
                          onClick={() => moveTrack(index, "up")}
                          disabled={index === 0 || trackActionLoading}
                          className="w-7 h-7 bg-spotify-mid-dark hover:bg-spotify-surface-hover disabled:opacity-30 border border-spotify-border/40 text-spotify-text-muted hover:text-white flex items-center justify-center rounded-full transition cursor-pointer"
                          title="Move Up"
                        >
                          <CaretUp size={14} weight="bold" />
                        </button>
                        {/* Move Down */}
                        <button
                          onClick={() => moveTrack(index, "down")}
                          disabled={
                            index === tracksInAlbum.length - 1 ||
                            trackActionLoading
                          }
                          className="w-7 h-7 bg-spotify-mid-dark hover:bg-spotify-surface-hover disabled:opacity-30 border border-spotify-border/40 text-spotify-text-muted hover:text-white flex items-center justify-center rounded-full transition cursor-pointer"
                          title="Move Down"
                        >
                          <CaretDown size={14} weight="bold" />
                        </button>
                        {/* Remove */}
                        <button
                          onClick={() => handleRemoveTrack(track.id)}
                          disabled={trackActionLoading}
                          className="w-7 h-7 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 flex items-center justify-center rounded-full transition cursor-pointer"
                          title="Remove from Album"
                        >
                          <Trash size={14} weight="bold" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add Track Selector (Only for draft) */}
            {!isPublished && (
              <div className="pt-4 border-t border-spotify-border/40 flex gap-3">
                <select
                  aria-label="Track to add"
                  value={selectedTrackToAdd}
                  onChange={(e) => setSelectedTrackToAdd(e.target.value)}
                  className="flex-1 bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-spotify-text-highlight focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition cursor-pointer appearance-none"
                >
                  <option value="">Select track to add...</option>
                  {addableTracks.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title} ({formatDuration(track.durationSeconds)})
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleAddTrack}
                  disabled={!selectedTrackToAdd || trackActionLoading}
                  className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-5 py-2.5 rounded-full transition duration-200 text-xs uppercase tracking-widest cursor-pointer hover:scale-105 active:scale-95 shadow-spotify-medium flex items-center gap-1 shrink-0"
                >
                  <Plus size={13} weight="bold" />
                  <span>Add Track</span>
                </button>
              </div>
            )}
          </div>

          {/* Publication Guardrails & Action */}
          {!isPublished && (
            <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy space-y-4">
              <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
                <ShieldCheck
                  size={16}
                  weight="fill"
                  className="text-spotify-green"
                />
                <span>Publishing requirements</span>
              </h3>

              <div className="grid grid-cols-1  gap-4">
                {/* Rule 1: Track Count */}
                <div className="p-3.5 bg-spotify-mid-dark/50 border border-spotify-border/40 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-spotify-text-muted font-extrabold uppercase tracking-wider">
                      Track Count (7 - 30)
                    </p>
                    <p className="text-sm font-black text-white mt-1">
                      {trackCountVal} tracks
                    </p>
                  </div>
                  {isTrackCountValid ? (
                    <span className="text-xs font-black text-spotify-green flex items-center gap-1 bg-spotify-green/10 border border-spotify-green/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      <CheckCircle size={14} weight="fill" />
                      <span>Passed</span>
                    </span>
                  ) : (
                    <span className="text-xs font-black text-red-400 flex items-center gap-1 bg-red-955/20 border border-red-900/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                      <WarningOctagon size={14} weight="fill" />
                      <span>Failed</span>
                    </span>
                  )}
                </div>

                {/* Rule 2: Playtime */}
                <div className="p-3.5 bg-spotify-mid-dark/50 border border-spotify-border/40 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-spotify-text-muted font-extrabold uppercase tracking-wider">
                      Playtime (20 - 150 mins)
                    </p>
                    <p className="text-sm font-black text-white mt-1">
                      {totalPlaytimeMinutes} mins (
                      {formatDuration(totalPlaytimeSeconds)})
                    </p>
                  </div>
                  {isPlaytimeValid ? (
                    <span className="text-xs font-black text-spotify-green flex items-center gap-1 bg-spotify-green/10 border border-spotify-green/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      <CheckCircle size={14} weight="fill" />
                      <span>Passed</span>
                    </span>
                  ) : (
                    <span className="text-xs font-black text-red-400 flex items-center gap-1 bg-red-955/20 border border-red-900/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                      <WarningOctagon size={14} weight="fill" />
                      <span>Failed</span>
                    </span>
                  )}
                </div>
              </div>

              {publishError && (
                <div className="p-3.5 bg-red-955/20 border border-red-900/40 rounded-xl text-xs text-red-400 font-semibold leading-relaxed">
                  {publishError}
                </div>
              )}

              <button
                onClick={handlePublishAlbum}
                disabled={
                  publishLoading || !isTrackCountValid || !isPlaytimeValid
                }
                className="w-full bg-spotify-green hover:bg-spotify-green-hover disabled:bg-spotify-mid-dark disabled:opacity-40 text-black disabled:text-spotify-text-muted font-black py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer hover:scale-[1.01] active:scale-99 shadow-spotify-medium"
              >
                {publishLoading ? "Publishing Album..." : "Publish Album"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
