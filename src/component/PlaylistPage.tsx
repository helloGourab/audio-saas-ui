import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../context/UserContext";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Playlist, Track } from "../types/track";
import { usePlayer } from "../context/PlayerContext";
import PlayButton from "./track/PlayButton";
import LikeButton from "./track/LikeButton";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import Navbar from "./Navbar";
import UpgradeModal from "./payment/UpgradeModal";
import { useAuthWall } from "../context/AuthWallContext";
import { motion, AnimatePresence } from "motion/react";
import {
  Pencil,
  Trash,
  ArrowUp,
  ArrowDown,
  X,
  Play,
  Clock,
  Lock,
  Globe,
  MusicNotes
} from "@phosphor-icons/react";

export default function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { dbUser, refreshUser } = useUser();
  const { triggerAuthWall } = useAuthWall();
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

  const fetchPlaylist = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const token = isAuthenticated ? await getAccessTokenSilently() : null;
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${baseUrl}/api/playlist/${id}`, {
        headers,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch playlist");
      }

      setPlaylist(data);
      setEditName(data.name);
      setEditIsPublic(data.isPublic);
      setEditThumbnailUrl(data.thumbnailUrl || "");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylist();
  }, [id, isAuthenticated]);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      if (isPlaying) {
        pauseTrack();
      } else {
        playTrack(track);
      }
    } else {
      playTrack(track);
    }
  };

  const handlePlayFirstTrack = () => {
    if (playlist && playlist.tracks && playlist.tracks.length > 0) {
      handlePlayTrack(playlist.tracks[0]);
    }
  };

  const handleUpdateMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlist || !editName.trim()) return;

    setEditLoading(true);
    setEditError(null);
    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/playlist/${playlist.id}`, {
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
        setUpgradeModalMessage(data.error || "This action requires an upgraded plan.");
        setUpgradeModalOpen(true);
        setShowEditModal(false);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to update playlist details");
      }

      setShowEditModal(false);
      fetchPlaylist();
      refreshUser(); // Sync user context
    } catch (err: unknown) {
      setEditError(getErrorMessage(err));
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!playlist) return;
    if (!confirm("Are you sure you want to delete this playlist? This action cannot be undone.")) return;

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/playlist/${playlist.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete playlist");
      }

      refreshUser(); // Sync user context
      navigate("/dashboard");
    } catch (err: unknown) {
      alert(`Failed to delete playlist: ${getErrorMessage(err)}`);
    }
  };

  const handleRemoveTrack = async (trackId: string) => {
    if (!playlist) return;
    if (!confirm("Are you sure you want to remove this track from the playlist?")) return;

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/playlist/${playlist.id}/tracks/${trackId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to remove track");
      }

      fetchPlaylist();
    } catch (err: unknown) {
      alert(`Failed to remove track: ${getErrorMessage(err)}`);
    }
  };

  const moveTrack = async (index: number, direction: "up" | "down") => {
    if (!playlist || !playlist.tracks) return;

    const newTracks = [...playlist.tracks];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newTracks.length) return;

    // Swap tracks
    const temp = newTracks[index];
    newTracks[index] = newTracks[targetIndex];
    newTracks[targetIndex] = temp;

    // Optimistically set state
    setPlaylist({ ...playlist, tracks: newTracks });

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/playlist/${playlist.id}`, {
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

      fetchPlaylist(); // Sync and fetch actual gapless sequencing
    } catch (err: unknown) {
      alert(`Reordering failed: ${getErrorMessage(err)}`);
      fetchPlaylist(); // Rollback on error
    }
  };

  const handleLikeToggle = async (track: Track) => {
    if (!isAuthenticated) {
      triggerAuthWall("Like this track to save it to your library.");
      return;
    }

    try {
      const baseUrl = getApiBaseUrl();
      const method = track.isLiked ? "DELETE" : "POST";
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/${track.id}/like`,
        {
          method,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update like status`);
      }

      fetchPlaylist();
    } catch (error: unknown) {
      alert(`Like action failed: ${getErrorMessage(error)}`);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Picsum fallback placeholder
  const playlistCover = playlist?.thumbnailUrl || (playlist ? `https://picsum.photos/seed/${playlist.id}/500/500` : "");

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar
        backPath="/dashboard"
        breadcrumbs={[{ label: "Playlist" }]}
        actions={
          isOwner ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditError(null);
                  setShowEditModal(true);
                }}
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover text-white border border-spotify-border px-4 py-2 rounded-full transition-all duration-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:scale-[1.03] active:scale-97 cursor-pointer"
              >
                <Pencil size={14} weight="bold" />
                <span>Edit Details</span>
              </button>
              <button
                onClick={handleDeletePlaylist}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 px-4 py-2 rounded-full transition-all duration-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:scale-[1.03] active:scale-97 cursor-pointer"
              >
                <Trash size={14} weight="bold" />
                <span>Delete</span>
              </button>
            </div>
          ) : undefined
        }
      />

      <div className="max-w-4xl mx-auto px-6 pt-4">
        {/* Loading and Error States */}
        {loading && (
          <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-16">
            Retrieving playlist details...
          </p>
        )}

        {error && !loading && (
          <div className="bg-red-950/20 border border-red-900/40 p-6 rounded-xl text-red-400 text-center space-y-4 max-w-md mx-auto">
            <h3 className="text-base font-extrabold uppercase tracking-widest text-red-300">Access Denied</h3>
            <p className="text-sm font-medium leading-relaxed">{error}</p>
            <Link
              to="/dashboard"
              className="inline-block bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-2.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest"
            >
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* Playlist details rendering */}
        {playlist && !loading && (
          <div className="space-y-6">
            {/* Playlist Header card (Immersive Gradient Wrapper) */}
            <div className="bg-gradient-to-b from-[#242424] to-[#121212] rounded-2xl p-6 border border-spotify-border/40 shadow-spotify-heavy relative overflow-hidden flex flex-col md:flex-row gap-6 items-center md:items-end">
              {/* Cover Art thumbnail */}
              <div className="w-36 h-36 md:w-44 md:h-44 rounded-lg bg-spotify-mid-dark border border-spotify-border/40 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-heavy group relative">
                <img
                  src={playlistCover}
                  alt={playlist.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 text-center md:text-left space-y-2 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 text-[9px] font-black px-2.5 py-1 rounded-full border uppercase tracking-widest ${
                    playlist.isPublic
                      ? "bg-spotify-green/10 text-spotify-green border-spotify-green/20"
                      : "bg-spotify-mid-dark text-spotify-text-muted border-spotify-border/60"
                  }`}
                >
                  {playlist.isPublic ? (
                    <>
                      <Globe size={11} weight="bold" />
                      <span>Public Playlist</span>
                    </>
                  ) : (
                    <>
                      <Lock size={11} weight="bold" />
                      <span>Private Playlist</span>
                    </>
                  )}
                </span>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight truncate">
                  {playlist.name}
                </h2>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 text-xs text-spotify-text-muted font-bold">
                  <span className="text-white">Curator: {(playlist as any).creatorName || "Owner"}</span>
                  <span className="text-spotify-border/60">•</span>
                  <span>{playlist.tracks?.length || 0} tracks</span>
                  <span className="text-spotify-border/60">•</span>
                  <span>Created {formatDate(playlist.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Play Button Action Bar */}
            {playlist.tracks && playlist.tracks.length > 0 && (
              <div className="flex items-center py-2.5">
                <button
                  onClick={handlePlayFirstTrack}
                  aria-label="Play playlist"
                  className="w-12 h-12 rounded-full bg-spotify-green hover:bg-spotify-green-hover hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-all duration-200 shadow-spotify-heavy cursor-pointer"
                >
                  <Play size={20} weight="fill" className="translate-x-0.5" />
                </button>
              </div>
            )}

            {/* Tracks listing */}
            <div className="bg-spotify-surface border border-spotify-border/40 rounded-2xl p-6 shadow-spotify-heavy space-y-4">
              <div className="flex items-center justify-between border-b border-spotify-border/40 pb-2 text-[10px] uppercase tracking-widest font-extrabold text-spotify-text-muted">
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <span className="w-5 text-right">#</span>
                  <span>Title</span>
                </div>
                <div className="flex items-center gap-4 shrink-0 pr-2">
                  <span className="w-20 text-center hidden sm:block">Plays</span>
                  <span className="w-14 text-center hidden sm:block">Likes</span>
                  <span className="w-10 text-right"><Clock size={14} weight="bold" className="inline" /></span>
                  {isOwner && <span className="w-18" />}
                </div>
              </div>

              {!playlist.tracks || playlist.tracks.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-spotify-mid-dark flex items-center justify-center mx-auto text-spotify-text-muted">
                    <MusicNotes size={22} />
                  </div>
                  <p className="text-xs text-spotify-text-muted font-bold uppercase tracking-wider">
                    This playlist is empty
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {playlist.tracks.map((track, index) => (
                    <div
                      key={track.id}
                      className="hover:bg-spotify-surface-hover/80 p-3 rounded-lg flex items-center justify-between gap-4 transition duration-150 group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {/* Play State on Hover */}
                        <div className="w-5 text-right shrink-0 flex items-center justify-end relative h-6">
                          <span className="text-[11px] font-bold text-spotify-text-muted font-mono group-hover:opacity-0 transition-opacity">
                            {index + 1}
                          </span>
                          <div className="absolute inset-0 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <PlayButton
                              isPlaying={isPlaying && currentTrack?.id === track.id}
                              onClick={() => handlePlayTrack(track)}
                            />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className={`text-sm font-extrabold truncate ${(isPlaying && currentTrack?.id === track.id) ? "text-spotify-green" : "text-white"}`}>
                            {track.title}
                          </h4>
                          <span className="text-[11px] text-spotify-text-muted font-medium truncate block mt-0.5">
                            Added {formatDate(track.addedAt)}
                          </span>
                        </div>
                      </div>

                      {/* Right metadata and buttons */}
                      <div className="flex items-center gap-4 shrink-0 font-semibold text-xs text-spotify-text-muted font-mono">
                        {/* Play Count */}
                        <span className="w-20 text-center hidden sm:block">
                          {track.playCount.toLocaleString()}
                        </span>

                        {/* Likes */}
                        <span className="w-14 text-center hidden sm:block">
                          {track.likeCount.toLocaleString()}
                        </span>

                        {/* Like Button */}
                        <div className="shrink-0 flex items-center justify-center">
                          <LikeButton
                            isLiked={track.isLiked}
                            onClick={() => handleLikeToggle(track)}
                          />
                        </div>

                        {/* Duration */}
                        <span className="w-10 text-right">
                          {Math.floor(track.durationSeconds / 60)}:
                          {(track.durationSeconds % 60).toString().padStart(2, "0")}
                        </span>

                        {/* Owner Specific actions: reordering and removals */}
                        {isOwner && (
                          <div className="w-18 flex items-center justify-end gap-1 pl-2 border-l border-spotify-border/40 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            {/* Reordering */}
                            <button
                              disabled={index === 0}
                              onClick={() => moveTrack(index, "up")}
                              title="Move Up"
                              className="w-5 h-5 rounded hover:bg-spotify-mid-dark text-spotify-text-muted hover:text-spotify-green disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-spotify-text-muted flex items-center justify-center transition cursor-pointer"
                            >
                              <ArrowUp size={11} weight="bold" />
                            </button>
                            <button
                              disabled={index === (playlist.tracks?.length || 0) - 1}
                              onClick={() => moveTrack(index, "down")}
                              title="Move Down"
                              className="w-5 h-5 rounded hover:bg-spotify-mid-dark text-spotify-text-muted hover:text-spotify-green disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-spotify-text-muted flex items-center justify-center transition cursor-pointer"
                            >
                              <ArrowDown size={11} weight="bold" />
                            </button>

                            {/* Remove from playlist */}
                            <button
                              onClick={() => handleRemoveTrack(track.id)}
                              title="Remove from Playlist"
                              className="w-5 h-5 rounded hover:bg-red-500/10 text-spotify-text-muted hover:text-red-400 flex items-center justify-center transition cursor-pointer"
                            >
                              <X size={11} weight="bold" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Metadata Modal */}
      <AnimatePresence>
        {showEditModal && playlist && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-spotify-surface border border-spotify-border w-full max-w-md p-6 rounded-2xl shadow-spotify-heavy space-y-6 relative z-10"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">Edit Playlist Details</h3>
                  <p className="text-xs text-spotify-text-muted mt-1 font-semibold">Modify title, thumbnail art, or visibility.</p>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-spotify-text-muted hover:text-white transition cursor-pointer"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              <form onSubmit={handleUpdateMetadata} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                    Playlist Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Chill Beats"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                    Thumbnail URL (Optional)
                  </label>
                  <input
                    type="url"
                    maxLength={1000}
                    placeholder="https://images.unsplash.com/..."
                    value={editThumbnailUrl}
                    onChange={(e) => setEditThumbnailUrl(e.target.value)}
                    className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    id="editIsPublic"
                    checked={editIsPublic}
                    onChange={(e) => setEditIsPublic(e.target.checked)}
                    className="w-4 h-4 rounded bg-spotify-mid-dark border-spotify-border text-spotify-green focus:ring-spotify-green focus:ring-offset-spotify-surface cursor-pointer"
                  />
                  <label htmlFor="editIsPublic" className="text-xs font-bold text-spotify-text-highlight cursor-pointer select-none">
                    Make Playlist Public (anyone can view)
                  </label>
                </div>

                {editError && (
                  <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-lg text-xs text-red-400 font-semibold leading-relaxed">
                    {editError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={editLoading}
                  className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black font-extrabold py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97 shadow-spotify-medium"
                >
                  {editLoading ? "Saving Changes..." : "Save Changes"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upgrade Limit Modal */}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
