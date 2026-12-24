import { Link } from "react-router-dom";
import { Play, Pause, SealCheck } from "@phosphor-icons/react";
import { usePlayer } from "../../context/PlayerContext";
import Artwork from "./Artwork";
import type { Recommendations } from "./useRecommendations";

const artistPath = (name: string) => "/artist/" + encodeURIComponent(name);
function count(value: number, label: string) {
  return value.toLocaleString() + " " + label + (value === 1 ? "" : "s");
}
export function TrackItem({ track }: { track: Recommendations["tracks"] }) {
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();
  const playing = currentTrack?.id === track.id && isPlaying;
  const Icon = playing ? Pause : Play;
  return (
    <>
      <button
        className="discovery-track"
        data-playing={playing}
        aria-label={
          (playing ? "Pause " : "Play ") +
          track.title +
          " by " +
          track.artistName
        }
        onClick={() =>
          playing ? pauseTrack() : playTrack({ ...track, trackNumber: null })
        }
      >
        <span className="cover">
          <Artwork
            name={track.title}
            src={track.coverArtUrl}
            className="w-full"
          />
          <span className="play">
            <Icon size={21} weight="fill" />
          </span>
        </span>
        <span className="item-name">
          {playing && (
            <span className="levels" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          )}
          <span>{track.title}</span>
        </span>
      </button>
      <Link className="metadata" to={artistPath(track.artistName)}>
        {track.artistName}
      </Link>
    </>
  );
}
export function ArtistItem({ artist }: { artist: Recommendations["artists"] }) {
  return (
    <Link className="discovery-artist" to={artistPath(artist.artistName)}>
      <span className="cover">
        <Artwork
          name={artist.artistName}
          artist
          src={artist.avatarUrl || artist.profileImageUrl}
          className="w-full"
        />
      </span>
      <span className="item-name">
        <span>{artist.artistName}</span>
        {artist.verified && (
          <SealCheck size={17} weight="fill" aria-label="Verified artist" />
        )}
      </span>
      <span className="metadata">
        {count(artist.followerCount, "follower")}
      </span>
    </Link>
  );
}
export function PlaylistItem({
  playlist,
}: {
  playlist: Recommendations["playlists"];
}) {
  return (
    <Link className="discovery-playlist" to={"/playlist/" + playlist.id}>
      <span className="cover">
        <Artwork
          name={playlist.name}
          src={playlist.thumbnailUrl}
          className="w-full"
        />
      </span>
      <span className="item-name">
        <span>{playlist.name}</span>
      </span>
      <span className="metadata">
        <span>{playlist.creatorName}</span> ·{" "}
        {count(playlist.trackCount, "track")}
      </span>
    </Link>
  );
}
