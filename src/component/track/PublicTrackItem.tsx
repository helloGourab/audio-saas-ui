import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import Artwork from "../landing/Artwork";
import { Heart, Pause, Play } from "@phosphor-icons/react";
import type { Track, PublicArtistProfile } from "../../types/track";
import PlayButton from "./PlayButton";
import LikeButton from "./LikeButton";
import EngagementBar from "./EngagementBar";
import TrackCard from "./TrackCard";
import AddToPlaylistDropdown from "./AddToPlaylistDropdown";
import { useAuthWall } from "../../context/AuthWallContext";

interface PublicTrackItemProps {
  landing?: boolean;
  profile?: PublicArtistProfile;
  track: Track;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onLikeToggle: () => void;
}

export default function PublicTrackItem({
  landing,
  profile,
  track,
  currentPlayingTrackId,
  onPlayTrack,
  onLikeToggle,
}: PublicTrackItemProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { triggerAuthWall } = useAuthWall();
  const [localIsLiked, setLocalIsLiked] = useState(track.isLiked);
  const [localLikeCount, setLocalLikeCount] = useState(track.likeCount);

  useEffect(() => {
    setLocalIsLiked(track.isLiked);
    setLocalLikeCount(track.likeCount);
  }, [track.isLiked, track.likeCount]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      triggerAuthWall("Like this track to save it to your library.");
      return;
    }

    const nextIsLiked = !localIsLiked;
    const nextLikeCount = Math.max(0, (localLikeCount ?? 0) + (nextIsLiked ? 1 : -1));

    setLocalIsLiked(nextIsLiked);
    setLocalLikeCount(nextLikeCount);

    try {
      const baseUrl = getApiBaseUrl();
      const method = localIsLiked ? "DELETE" : "POST";
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/track/${track.id}/like`,
        {
          method,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update like status`);
      }

      onLikeToggle();
    } catch (error: unknown) {
      // Revert optimistic state on failure
      setLocalIsLiked(localIsLiked);
      setLocalLikeCount(localLikeCount);
      alert(`Like action failed: ${getErrorMessage(error)}`);
    }
  };

  const isCurrentPlaying = currentPlayingTrackId === track.id;

  if (landing) {
    const artistName = profile?.artistName ?? track.artistName ?? track.artist?.artistName;
    const coverArtUrl = track.coverArtUrl ?? track.album?.coverArtUrl
      ?? profile?.albums.find(album => album.id === track.albumId)?.coverArtUrl;
    const ready = track.state === "ready";
    const seconds = Math.floor(track.durationSeconds || 0);
    const plays = track.playCount ?? 0;
    const likes = localLikeCount ?? 0;
    const engagement = `${plays.toLocaleString()} ${plays === 1 ? "play" : "plays"} · ${likes.toLocaleString()} ${likes === 1 ? "like" : "likes"}`;

    return (
      <div className="flex items-center rounded-lg py-2 text-sm text-spotify-text-muted transition-colors duration-200 hover:bg-white/5">
        <button
          type="button"
          aria-label={`${isCurrentPlaying ? "Pause" : "Play"} ${track.title}`}
          disabled={!ready}
          onClick={() => onPlayTrack({ ...track, artistName, coverArtUrl })}
          className={`flex min-w-0 flex-1 cursor-pointer items-center text-start disabled:cursor-default disabled:opacity-70 ${isCurrentPlaying ? "text-spotify-green" : "text-white hover:text-spotify-green"}`}
        >
          <span className="grid size-9 shrink-0 place-items-center sm:size-11">
            {isCurrentPlaying ? <Pause size={18} weight="fill" /> : <Play size={17} weight="fill" className="translate-x-px" />}
          </span>
          <Artwork src={coverArtUrl} name={track.title} className="me-2 size-10 shrink-0 rounded-md sm:me-4 sm:size-12" />
          <span className="min-w-0">
            <span className="block truncate font-bold" title={track.title}>{track.title}</span>
            <span className="block truncate text-xs leading-5 text-spotify-text-muted">
              {!ready ? track.state : (
                <>
                  {artistName && <span className={profile ? "hidden md:inline" : ""}>{artistName}</span>}
                  {(profile || !artistName) && <span className="md:hidden">{engagement}</span>}
                </>
              )}
            </span>
          </span>
        </button>
        <span className="hidden w-1/4 text-xs tabular-nums md:block">{ready && engagement}</span>
        <span className="mx-1 text-end text-xs tabular-nums sm:mx-5 sm:w-14 sm:text-sm">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
        <button
          type="button"
          aria-label={`${localIsLiked ? "Unlike" : "Like"} ${track.title}`}
          aria-pressed={!!localIsLiked}
          onClick={handleLikeToggle}
          className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/5 ${localIsLiked ? "text-spotify-green" : "hover:text-white"}`}
        >
          <Heart size={20} weight={localIsLiked ? "fill" : "regular"} />
        </button>
        <div className="flex w-10 shrink-0">
          {ready && <AddToPlaylistDropdown landing trackId={track.id} />}
        </div>
      </div>
    );
  }

  return (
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
      actions={track.state === "ready" ? <AddToPlaylistDropdown trackId={track.id} /> : undefined}
    />
  );
}
