import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import type { Track } from "../../types/track";
import { getErrorMessage } from "../../utils/getErrorMessage";
import PlayButton from "./PlayButton";
import LikeButton from "./LikeButton";
import EngagementBar from "./EngagementBar";
import TrackCard from "./TrackCard";
import { useUser } from "../../context/UserContext";
import AddToPlaylistDropdown from "./AddToPlaylistDropdown";
import { Pencil, Trash, X, Check } from "@phosphor-icons/react";

interface TrackItemProps {
  track: Track;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onUpdateSuccess: () => void;
  onDeleteSuccess: () => void;
  isLiked?: boolean;
  onLikeToggle: () => void;
}

export default function TrackItem({
  track,
  currentPlayingTrackId,
  onPlayTrack,
  onUpdateSuccess,
  onDeleteSuccess,
  isLiked = false,
  onLikeToggle,
}: TrackItemProps) {
  const { getAccessTokenSilently } = useAuth0();
  const { isOwner } = useUser();

  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(track.title);
  const [editTrackNumber, setEditTrackNumber] = useState<number | "">(
    track.trackNumber || ""
  );

  // Optimistic Like State
  const [localIsLiked, setLocalIsLiked] = useState(isLiked);
  const [localLikeCount, setLocalLikeCount] = useState(track.likeCount);

  useEffect(() => {
    setLocalIsLiked(isLiked);
    setLocalLikeCount(track.likeCount);
  }, [isLiked, track.likeCount]);

  const handleLikeToggle = async () => {
    const nextIsLiked = !localIsLiked;
    const nextLikeCount = nextIsLiked ? localLikeCount + 1 : localLikeCount - 1;

    setLocalIsLiked(nextIsLiked);
    setLocalLikeCount(nextLikeCount);

    try {
      const baseUrl = getApiBaseUrl();
      const method = localIsLiked ? "DELETE" : "POST";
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

      onLikeToggle();
    } catch (error: unknown) {
      setLocalIsLiked(localIsLiked);
      setLocalLikeCount(localLikeCount);
      alert(`Like action failed: ${getErrorMessage(error)}`);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this track?")) return;

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/${track.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete track");
      }
      onDeleteSuccess();
    } catch (error: unknown) {
      alert(`Delete failed: ${getErrorMessage(error)}`);
    }
  };

  const handleUpdate = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/${track.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: editTitle,
            trackNumber: editTrackNumber ? Number(editTrackNumber) : null,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update track");
      }

      setIsEditing(false);
      onUpdateSuccess();
    } catch (error: unknown) {
      alert(`Update failed: ${getErrorMessage(error)}`);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditTitle(track.title);
    setEditTrackNumber(track.trackNumber || "");
  };

  const isCurrentPlaying = currentPlayingTrackId === track.id;

  return (
    <div className="font-spotify-ui select-none">
      {isEditing ? (
        // EDIT MODE
        <div className="p-4 bg-spotify-surface border border-spotify-border/40 rounded-xl space-y-4 shadow-spotify-heavy">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="block text-[9px] font-black text-spotify-text-muted uppercase tracking-widest pl-1">Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[9px] font-black text-spotify-text-muted uppercase tracking-widest pl-1">Track #</label>
              <input
                type="number"
                value={editTrackNumber}
                onChange={(e) =>
                  setEditTrackNumber(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="Track Number"
                className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
              />
            </div>
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={handleUpdate}
              className="bg-spotify-green hover:bg-spotify-green-hover text-black px-5 py-2.5 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer hover:scale-[1.03] active:scale-97 flex items-center gap-1 shadow-spotify-medium"
            >
              <Check size={12} weight="bold" />
              <span>Save</span>
            </button>
            <button
              onClick={cancelEdit}
              className="bg-spotify-mid-dark hover:bg-spotify-surface-hover text-spotify-text-muted hover:text-white border border-spotify-border px-5 py-2.5 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer hover:scale-[1.03] active:scale-97 flex items-center gap-1"
            >
              <X size={12} weight="bold" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        // VIEW MODE (using composable TrackCard)
        <TrackCard
          title={track.title}
          trackNumber={track.trackNumber}
          isCurrentPlaying={isCurrentPlaying}
          playButton={
            <PlayButton
              isPlaying={isCurrentPlaying}
              onClick={() => onPlayTrack(track)}
              disabled={track.state !== "ready"}
            />
          }
          likeButton={
            <LikeButton
              isLiked={localIsLiked}
              onClick={handleLikeToggle}
            />
          }
          engagementBar={
            <EngagementBar
              durationSeconds={track.durationSeconds}
              playCount={track.playCount}
              likeCount={localLikeCount}
              state={track.state}
            />
          }
          actions={
            <div className="flex items-center gap-2">
              {track.state === "ready" && <AddToPlaylistDropdown trackId={track.id} />}
              <button
                onClick={() => setIsEditing(true)}
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover text-white border border-spotify-border px-4 py-2 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:scale-[1.03] active:scale-97"
              >
                <Pencil size={11} weight="bold" />
                <span>Edit</span>
              </button>
              {isOwner && (
                <button
                  onClick={handleDelete}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 px-4 py-2 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:scale-[1.03] active:scale-97"
                >
                  <Trash size={11} weight="bold" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          }
        />
      )}
    </div>
  );
}
