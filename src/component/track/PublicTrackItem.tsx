import { useTrackLike } from "../../hooks/useTrackLike";
import { formatDuration } from "../landing/duration";
import Artwork from "../landing/Artwork";
import { Heart, Pause, Play } from "@phosphor-icons/react";
import type { Track, PublicArtistProfile } from "../../types/track";
import AddToPlaylistDropdown from "./AddToPlaylistDropdown";

interface PublicTrackItemProps {
  profile?: PublicArtistProfile;
  track: Track;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
}

export default function PublicTrackItem({
  profile,
  track,
  currentPlayingTrackId,
  onPlayTrack,
}: PublicTrackItemProps) {
  const {
    isLiked,
    likeCount,
    saving,
    toggle: handleLikeToggle,
    error,
  } = useTrackLike(track);

  const isCurrentPlaying = currentPlayingTrackId === track.id;

  const artistName = track.artistName || profile?.artistName || "";
  const { coverArtUrl } = track;
  const ready = !track.state || track.state === "ready";
  const seconds = Math.floor(track.durationSeconds || 0);
  const plays = track.playCount ?? 0;

  const engagement = `${plays.toLocaleString()} ${plays === 1 ? "play" : "plays"} · ${likeCount.toLocaleString()} ${likeCount === 1 ? "like" : "likes"}`;

  return (
    <>
      <div
        data-playing={isCurrentPlaying}
        className="listen-track flex items-center rounded-lg py-2 text-sm text-spotify-text-muted transition-colors duration-200 hover:bg-white/5"
      >
        <button
          type="button"
          aria-label={`${isCurrentPlaying ? "Pause" : "Play"} ${track.title}`}
          disabled={!ready}
          onClick={() => onPlayTrack({ ...track, artistName, coverArtUrl })}
          className={`flex min-w-0 flex-1 cursor-pointer items-center text-start disabled:cursor-default disabled:opacity-70 ${isCurrentPlaying ? "text-spotify-green" : "text-white hover:text-spotify-green"}`}
        >
          <span className="grid size-9 shrink-0 place-items-center sm:size-11">
            {isCurrentPlaying ? (
              <Pause size={18} weight="fill" />
            ) : (
              <Play size={17} weight="fill" className="translate-x-px" />
            )}
          </span>
          <Artwork
            src={coverArtUrl}
            name={track.title}
            className="me-2 size-10 shrink-0 rounded-md sm:me-4 sm:size-12"
          />
          <span className="min-w-0">
            <span className="block truncate font-bold" title={track.title}>
              {track.title}
            </span>
            <span className="block truncate text-xs leading-5 text-spotify-text-muted">
              {!ready ? (
                track.state
              ) : (
                <>
                  {artistName && (
                    <span className={profile ? "hidden md:inline" : ""}>
                      {artistName}
                    </span>
                  )}
                  {(profile || !artistName) && (
                    <span className="md:hidden">{engagement}</span>
                  )}
                </>
              )}
            </span>
          </span>
        </button>
        <span className="hidden w-1/4 text-xs tabular-nums md:block">
          {ready && engagement}
        </span>
        <span className="listen-time mx-1 text-end text-xs tabular-nums sm:mx-5 sm:w-14 sm:text-sm">
          {formatDuration(seconds)}
        </span>
        <button
          type="button"
          aria-label={`${isLiked ? "Unlike" : "Like"} ${track.title}`}
          aria-pressed={!!isLiked}
          disabled={saving}
          onClick={handleLikeToggle}
          className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/5 ${isLiked ? "text-spotify-green" : "hover:text-white"}`}
        >
          <Heart size={20} weight={isLiked ? "fill" : "regular"} />
        </button>
        <div className="flex w-10 shrink-0">
          {ready && <AddToPlaylistDropdown landing trackId={track.id} />}
        </div>
      </div>
      {error && (
        <p className="text-red-300 text-sm" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
