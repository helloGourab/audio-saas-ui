import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { Play, Pause } from "@phosphor-icons/react";
import type { Album, Track } from "../../types/track";
import { getApiBaseUrl } from "../../utils/api";
import StudioDialog from "../dashboard/StudioDialog";
import Artwork from "./Artwork";
import { formatDuration } from "./duration";

type Release = Album & { artistName?: string };
type Playback = {
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
};

export default function AlbumGrid({
  albums,
  artistName,
  ...playback
}: Playback & { albums: Release[]; artistName?: string }) {
  const [selected, setSelected] = useState<Release>();
  if (!albums.length) return null;
  return (
    <section>
      <h2>Albums</h2>
      <div className="covers">
        {albums.map((album) => (
          <button
            key={album.id}
            title={album.title}
            onClick={() => setSelected(album)}
          >
            <Artwork
              name={album.title}
              src={album.coverArtUrl}
              className="w-full rounded-xl"
            />
            <strong>{album.title}</strong>
            <small>
              {album.artistName || artistName}
              {album.releaseDate && " · " + album.releaseDate.slice(0, 4)}
            </small>
          </button>
        ))}
      </div>
      {selected && (
        <AlbumDetails
          album={selected}
          artist={selected.artistName || artistName}
          close={() => setSelected(undefined)}
          {...playback}
        />
      )}
    </section>
  );
}

function AlbumDetails({
  album,
  artist,
  close,
  currentPlayingTrackId,
  onPlayTrack,
}: Playback & { album: Release; artist?: string; close: () => void }) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [details, setDetails] = useState<Album>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const url = getApiBaseUrl() + "/album/" + album.id;
    (isAuthenticated
      ? authenticatedFetch(getAccessTokenSilently, url, {
          signal: controller.signal,
        })
      : fetch(url, {
          signal: controller.signal,
          headers: { "ngrok-skip-browser-warning": "true" },
        })
    )
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setDetails(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [album.id, attempt, isAuthenticated, getAccessTokenSilently]);
  const release = details ?? album;
  return (
    <StudioDialog title="Album" close={close}>
      <div className="flex items-center gap-4 mb-6">
        <Artwork
          name={album.title}
          src={release.coverArtUrl}
          className="w-1/3 rounded-xl"
        />
        <div>
          <strong className="block text-2xl tracking-tight">
            {album.title}
          </strong>
          {artist}
          {release.releaseDate && (
            <p>
              {new Date(release.releaseDate).toLocaleDateString(undefined, {
                dateStyle: "medium",
                timeZone: "UTC",
              })}
            </p>
          )}
        </div>
      </div>
      {error ? (
        <button
          className="listen-btn"
          onClick={() => {
            setError(false);
            retry(attempt + 1);
          }}
        >
          Retry loading tracks
        </button>
      ) : !details ? (
        <div
          className="listen-loading"
          role="status"
          aria-label="Loading album"
        />
      ) : !details.tracks?.length ? (
        <p>No tracks available.</p>
      ) : (
        details.tracks.map((track, i) => {
          // Only inherit missing fields. Explicit nulls hide unavailable albums.
          const {
            albumTitle = release.title,
            coverArtUrl = release.coverArtUrl,
          } = track;
          const playing = currentPlayingTrackId === track.id;
          return (
            <button
              key={track.id}
              className="album-song"
              aria-pressed={playing}
              disabled={!!track.state && track.state !== "ready"}
              onClick={() =>
                onPlayTrack({
                  ...track,
                  artistName: track.artistName || artist || "",
                  albumTitle,
                  coverArtUrl,
                })
              }
            >
              <span>{track.trackNumber ?? i + 1}</span>
              {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
              <b className="truncate">{track.title}</b>
              {formatDuration(track.durationSeconds)}
            </button>
          );
        })
      )}
    </StudioDialog>
  );
}
