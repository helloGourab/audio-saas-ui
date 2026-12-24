import { usePlaylistTracks } from "../../context/EngagementContext";
import React, { useState, useRef, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../../context/UserContext";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UpgradeModal from "../payment/UpgradeModal";
import { Plus, PlusCircle, Check } from "@phosphor-icons/react";
import { useAuthWall } from "../../context/AuthWallContext";

interface AddToPlaylistDropdownProps {
  trackId: string;
  player?: boolean;
  landing?: boolean;
}

export default function AddToPlaylistDropdown({
  trackId,
  landing,
  player,
}: AddToPlaylistDropdownProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { dbUser, refreshUser } = useUser();
  const { triggerAuthWall } = useAuthWall();

  const [above, setAbove] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [loadingPlaylistId, setLoadingPlaylistId] = useState<string | null>(
    null,
  );
  const [successPlaylistId, setSuccessPlaylistId] = useState<string | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState("");

  const playlistTracks = usePlaylistTracks();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setError(null);
        setSuccessPlaylistId(null);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || document.querySelector("dialog[open]"))
        return;
      if (upgradeModalOpen) setUpgradeModalOpen(false);
      else if (isOpen) setIsOpen(false);
      else return;
      event.stopPropagation();
      dropdownRef.current?.querySelector("button")?.focus();
    }
    if (player) document.addEventListener("keydown", escape);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [player, isOpen, upgradeModalOpen]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      triggerAuthWall(
        "Create a playlist and collect your favorite sounds in one place.",
      );
      return;
    }
    if (landing) {
      const { top, bottom } = e.currentTarget.getBoundingClientRect();
      setAbove(top > window.innerHeight - bottom - 128);
    }
    setIsOpen(!isOpen);
    setError(null);
    setSuccessPlaylistId(null);
  };

  const handleAddToPlaylist = async (
    e: React.MouseEvent,
    playlistId: string,
  ) => {
    e.stopPropagation();
    if (loadingPlaylistId) return;

    const playlist = dbUser?.playlists.find((item) => item.id === playlistId);
    if (
      playlist?.tracks?.some((item) => item.id === trackId) ||
      playlistTracks(playlistId).has(trackId)
    ) {
      setSuccessPlaylistId(null);
      setError("Already in this playlist.");
      return;
    }
    setLoadingPlaylistId(playlistId);
    setError(null);
    setSuccessPlaylistId(null);

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/playlist/${playlistId}/tracks`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            trackIds: [trackId],
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 402) {
        setUpgradeModalMessage(
          data.error || "This action requires an upgraded plan.",
        );
        setUpgradeModalOpen(true);
        setIsOpen(false);
        return;
      }

      if (response.status === 409) throw Error("Already in this playlist.");
      if (!response.ok) {
        throw new Error(data.error || "Failed to add track to playlist");
      }

      playlistTracks(playlistId).add(trackId);
      setSuccessPlaylistId(playlistId);
      refreshUser(); // Sync user data
      if (!player)
        setTimeout(() => {
          setIsOpen(false);
          setSuccessPlaylistId(null);
        }, 1500);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingPlaylistId(null);
    }
  };

  return (
    <div
      className={
        player
          ? "dock-playlists"
          : "relative inline-block text-left font-spotify-ui"
      }
      ref={dropdownRef}
      onKeyDown={(e) => {
        if (landing && isOpen && e.key === "Escape") {
          e.stopPropagation();
          setIsOpen(false);
          dropdownRef.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        onClick={handleToggle}
        aria-label="Add to playlist"
        title="Add to Playlist"
        aria-expanded={isOpen}
        className={
          player
            ? "dock-add"
            : landing
              ? "size-10 rounded-full hover:bg-white/5 hover:text-white grid place-items-center cursor-pointer"
              : "w-7 h-7 rounded-full bg-spotify-mid-dark hover:bg-spotify-surface-hover text-spotify-text-muted hover:text-white border border-spotify-border/40 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        }
      >
        {player ? (
          <>
            <PlusCircle size={21} /> Add to playlist
          </>
        ) : (
          <Plus size={landing ? 19 : 14} weight="bold" />
        )}
      </button>

      {isOpen && (
        <div
          className={`dock-options absolute end-0 ${player || (landing && above) ? "bottom-full mb-2" : "mt-2"} w-56 rounded-xl bg-spotify-surface border border-spotify-border shadow-spotify-heavy z-50 py-2 overflow-hidden animate-fade-in select-none`}
        >
          <div className="px-3.5 py-1.5 border-b border-spotify-border/40">
            <span className="text-[9px] font-black text-spotify-text-muted uppercase tracking-widest block">
              Add to Playlist
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto overscroll-contain mt-1">
            {!dbUser?.playlists || dbUser.playlists.length === 0 ? (
              <p className="text-xs text-spotify-text-muted font-semibold italic p-3 text-center">
                No playlists found. Create one in your dashboard.
              </p>
            ) : (
              dbUser.playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  disabled={loadingPlaylistId !== null}
                  onClick={(e) => handleAddToPlaylist(e, playlist.id)}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-spotify-text-highlight hover:text-white hover:bg-spotify-surface-hover/50 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate flex-1 pr-2">{playlist.name}</span>
                  {loadingPlaylistId === playlist.id && (
                    <span className="text-[10px] text-spotify-green animate-pulse font-bold">
                      Adding...
                    </span>
                  )}
                  {successPlaylistId === playlist.id && (
                    <span className="text-[10px] text-spotify-green font-black flex items-center gap-0.5">
                      <Check size={10} weight="bold" />
                      <span role="status">Added</span>
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          {error && (
            <div className="p-2 border-t border-spotify-border/40 mt-1">
              <p
                role="alert"
                className="text-[10px] text-red-400 font-semibold text-center bg-red-950/20 py-1.5 rounded-lg px-2 leading-relaxed"
              >
                {error}
              </p>
            </div>
          )}
        </div>
      )}

      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
