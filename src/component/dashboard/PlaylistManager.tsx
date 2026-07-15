import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Link } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UpgradeModal from "../payment/UpgradeModal";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, MusicNotes } from "@phosphor-icons/react";

export default function PlaylistManager() {
  const { getAccessTokenSilently } = useAuth0();
  const { dbUser, refreshUser } = useUser();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState("");

  const playlistCount = dbUser?.playlists?.length || 0;
  const isLimitReached = playlistCount >= 10;

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (isLimitReached) {
      setError("Maximum limit of 10 playlists reached.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/playlist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            isPublic,
            thumbnailUrl: thumbnailUrl.trim() || null,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 402) {
        setUpgradeModalMessage(data.error || "This action requires an upgraded plan.");
        setUpgradeModalOpen(true);
        setShowCreateModal(false);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to create playlist");
      }

      await refreshUser(); // Sync global user profile context
      setShowCreateModal(false);
      setName("");
      setIsPublic(false);
      setThumbnailUrl("");
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-6 shadow-spotify-heavy space-y-5 font-spotify-ui select-none">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5">
            <MusicNotes size={16} weight="fill" className="text-spotify-green" />
            <span>My Playlists</span>
          </h3>
          <p className="text-xs text-spotify-text-muted mt-0.5 font-semibold">
            Create and manage your custom streams ({playlistCount} / 10 limit).
          </p>
        </div>
        <button
          onClick={() => {
            setError(null);
            setShowCreateModal(true);
          }}
          disabled={isLimitReached}
          className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-5 py-2.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-40 hover:scale-[1.03] active:scale-97 shadow-spotify-medium flex items-center gap-1"
        >
          <Plus size={14} weight="bold" />
          <span>{isLimitReached ? "Limit Reached" : "Create Playlist"}</span>
        </button>
      </div>

      {/* Playlists List */}
      {!dbUser?.playlists || dbUser.playlists.length === 0 ? (
        <p className="text-xs text-spotify-text-muted font-semibold italic text-center py-6">No playlists created yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dbUser.playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="flex items-center gap-4 bg-spotify-mid-dark/50 border border-spotify-border/40 hover:bg-spotify-surface-hover p-4 rounded-xl transition-all duration-200 shadow-spotify-medium group active:scale-[0.98] hover:scale-[1.01]"
            >
              {/* Thumbnail cover */}
              <div className="w-12 h-12 rounded bg-spotify-mid-dark border border-spotify-border/40 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-medium">
                {playlist.thumbnailUrl ? (
                  <img
                    src={playlist.thumbnailUrl}
                    alt={playlist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <img
                    src={`https://picsum.photos/seed/${playlist.id}/120/120`}
                    alt={playlist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </div>
              {/* Metadata */}
              <div className="min-w-0 flex-1 space-y-1">
                <h4 className="text-sm font-extrabold text-white truncate group-hover:text-spotify-green transition-colors leading-tight">
                  {playlist.name}
                </h4>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                      playlist.isPublic
                        ? "bg-spotify-green/10 text-spotify-green border-spotify-green/20"
                        : "bg-spotify-mid-dark text-spotify-text-muted border-spotify-border/60"
                    }`}
                  >
                    {playlist.isPublic ? "Public" : "Private"}
                  </span>
                  <span className="text-[10px] text-spotify-text-muted font-bold font-mono">
                    {new Date(playlist.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short" })}
                  </span>
                </div>
              </div>
              <span className="text-xs text-spotify-green font-extrabold group-hover:translate-x-1 transition-transform uppercase tracking-wider pr-1">
                View →
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Create Playlist Modal overlay */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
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
                  <h3 className="text-lg font-black text-white tracking-tight">Create Playlist</h3>
                  <p className="text-xs text-spotify-text-muted mt-1 font-semibold">Provide a name and optional thumbnail URL.</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-spotify-text-muted hover:text-white transition cursor-pointer"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              <form onSubmit={handleCreatePlaylist} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                    Playlist Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Chill Beats"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 rounded bg-spotify-mid-dark border-spotify-border text-spotify-green focus:ring-spotify-green focus:ring-offset-spotify-surface cursor-pointer"
                  />
                  <label htmlFor="isPublic" className="text-xs font-bold text-spotify-text-highlight cursor-pointer select-none">
                    Make Playlist Public (anyone can view)
                  </label>
                </div>

                {error && (
                  <div className="p-3 bg-red-955/20 border border-red-900/40 rounded-lg text-xs text-red-400 font-semibold leading-relaxed">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black font-extrabold py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97 shadow-spotify-medium"
                >
                  {loading ? "Creating..." : "Create Playlist"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
