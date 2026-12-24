import React, { useEffect, useRef, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UpgradeModal from "../payment/UpgradeModal";
import StudioDialog from "./StudioDialog";
import Artwork from "../landing/Artwork";
import { Plus, Playlist } from "@phosphor-icons/react";
export default function PlaylistManager() {
  const { hash } = useLocation();
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (hash === "#playlists") section.current?.scrollIntoView({ block: "start" });
  }, [hash]);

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
        `${baseUrl}/playlist`,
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
        },
      );

      const data = await response.json();

      if (response.status === 402) {
        setUpgradeModalMessage(
          data.error || "This action requires an upgraded plan.",
        );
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
    <section id="playlists" ref={section}>
      <div className="bar">
        <h2>My playlists</h2>
        <button
          className="round"
          aria-label="Create playlist"
          title="Create playlist"
          disabled={isLimitReached}
          onClick={() => {
            setError(null);
            setShowCreateModal(true);
          }}
        >
          <Plus size={18} />
        </button>
      </div>
      {isLimitReached && <p>Playlist limit reached (10 of 10).</p>}
      {!playlistCount && (
        <button
          className="start-list"
          onClick={() => {
            setError(null);
            setShowCreateModal(true);
          }}
        >
          <Playlist size={26} />
          Create your first playlist
        </button>
      )}
      {dbUser?.playlists?.map((pl) => (
        <Link className="person" key={pl.id} to={`/playlist/${pl.id}`}>
          <Artwork
            name={pl.name}
            src={pl.thumbnailUrl}
            className="size-11 rounded-md"
          />
          <div>
            <strong>{pl.name}</strong>
            <small>
              {pl.isPublic ? "Public" : "Private"} ·{" "}
              {new Date(pl.createdAt).toLocaleDateString(undefined, {
                month: "short",
                year: "numeric",
              })}
            </small>
          </div>
        </Link>
      ))}
      {showCreateModal && (
        <StudioDialog
          busy={loading}
          close={() => setShowCreateModal(false)}
          title="Create playlist"
        >
          <form onSubmit={handleCreatePlaylist}>
            <label>
              Playlist name
              <input
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Thumbnail URL (optional)
              <input
                type="url"
                maxLength={1000}
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />{" "}
              Make this playlist public
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={loading || !name.trim()}>
              {loading ? "Creating…" : "Create playlist"}
            </button>
          </form>
        </StudioDialog>
      )}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </section>
  );
}
