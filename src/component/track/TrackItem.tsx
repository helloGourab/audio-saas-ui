import { useTrackLike } from "../../hooks/useTrackLike";
import { useId, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import type { Track } from "../../types/track";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Artwork from "../landing/Artwork";
import StudioDialog from "../dashboard/StudioDialog";

import { useUser } from "../../context/UserContext";
import AddToPlaylistDropdown from "./AddToPlaylistDropdown";
import {
  Pencil,
  Trash,
  Play,
  Pause,
  Heart,
  DotsThree,
  Clock,
} from "@phosphor-icons/react";

interface TrackItemProps {
  track: Track;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onUpdateSuccess: () => void;
  onDeleteSuccess: () => void;
}

export default function TrackItem({
  track,
  currentPlayingTrackId,
  onPlayTrack,
  onUpdateSuccess,
  onDeleteSuccess,
}: TrackItemProps) {
  const { getAccessTokenSilently } = useAuth0();
  const { isOwner } = useUser();

  const id = useId();
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(track.title);
  const [editTrackNumber, setEditTrackNumber] = useState<number | "">(
    track.trackNumber || "",
  );

  const {
    isLiked,
    likeCount,
    saving,
    toggle: handleLikeToggle,
    error,
  } = useTrackLike(track);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this track?")) return;

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/track/${track.id}`,
        {
          method: "DELETE",
        },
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
        `${baseUrl}/track/${track.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: editTitle,
            trackNumber: editTrackNumber ? Number(editTrackNumber) : null,
          }),
        },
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

  const ready = track.state === "ready";
  const Playback = isCurrentPlaying ? Pause : Play;
  const duration = Math.floor(track.durationSeconds);
  return (
    <div className="song" data-playing={isCurrentPlaying}>
      <button
        className="listen"
        aria-label={`${isCurrentPlaying ? "Pause" : "Play"} ${track.title}`}
        disabled={!ready}
        onClick={() => onPlayTrack(track)}
      >
        <Artwork name={track.title} src={track.coverArtUrl} className="cover" />
        <Playback size={17} weight="fill" />
      </button>
      <div className="min-w-0">
        <strong className="block truncate" title={track.title}>
          {track.title}
        </strong>
        {error && (
          <small role="alert" className="text-red-300">
            {error}
          </small>
        )}
        {!ready && (
          <small
            className={
              track.state === "failed" ? "text-red-400" : "text-amber-300"
            }
          >
            {track.state}
          </small>
        )}
      </div>
      <span className="duration">
        <Clock size={13} />
        {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, "0")}
      </span>
      <span className="plays">
        <Play size={12} weight="fill" />
        {track.playCount?.toLocaleString() ?? "—"}
      </span>
      <button
        className="heart"
        disabled={saving}
        aria-label={`${isLiked ? "Unlike" : "Like"} ${track.title}, ${likeCount} likes`}
        aria-pressed={isLiked}
        onClick={handleLikeToggle}
      >
        <Heart size={18} weight={isLiked ? "fill" : "regular"} />
        {likeCount}
      </button>
      <div className="plus">
        {ready && <AddToPlaylistDropdown landing trackId={track.id} />}
      </div>
      <button
        className="round more"
        popoverTarget={id}
        onClick={(e) => {
          const menu = e.currentTarget.popoverTargetElement as HTMLElement;
          const { top, bottom, right } =
            e.currentTarget.getBoundingClientRect();
          menu.style.right = Math.max(10, window.innerWidth - right) + "px";
          menu.style.top =
            Math.max(
              76,
              Math.min(
                top > 190 ? top - 110 : bottom + 6,
                window.innerHeight - 230,
              ),
            ) + "px";
        }}
        aria-label={`Actions for ${track.title}`}
      >
        <DotsThree size={24} weight="bold" />
      </button>
      <div
        className="song-menu"
        popover="auto"
        id={id}
        onToggle={(e) => {
          const menu = e.currentTarget;
          if (!menu.matches(":popover-open")) return;
          const controller = new AbortController();
          const hide = () => menu.hidePopover();
          window.addEventListener("scroll", hide, {
            signal: controller.signal,
          });
          window.addEventListener("resize", hide, {
            signal: controller.signal,
          });
          menu.addEventListener("beforetoggle", () => controller.abort(), {
            once: true,
          });
        }}
      >
        <button
          onClick={(e) => {
            e.currentTarget.parentElement?.hidePopover();
            setEditTitle(track.title);
            setEditTrackNumber(track.trackNumber ?? "");
            setIsEditing(true);
          }}
        >
          <Pencil />
          Edit track
        </button>
        {isOwner && (
          <button
            className="text-red-300"
            onClick={(e) => {
              e.currentTarget.parentElement?.hidePopover();
              handleDelete();
            }}
          >
            <Trash />
            Delete track
          </button>
        )}
      </div>
      {isEditing && (
        <StudioDialog title="Edit track" close={cancelEdit}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUpdate();
            }}
          >
            <label>
              Title
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </label>
            <label>
              Track number
              <input
                type="number"
                value={editTrackNumber}
                onChange={(e) =>
                  setEditTrackNumber(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              />
            </label>
            <button type="submit">Save changes</button>
          </form>
        </StudioDialog>
      )}
    </div>
  );
}
