import { useEffect, useEffectEvent } from "react";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import PublicTrackItem from "./PublicTrackItem";
import type { Track, PublicArtistProfile } from "../../types/track";

interface DiscographyListProps {
  profile: PublicArtistProfile;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onCollapse: () => void;
}

export default function DiscographyList({
  profile,
  currentPlayingTrackId,
  onPlayTrack,
  onCollapse,
}: DiscographyListProps) {
  const artistId = profile.id;
  const {
    items: tracks,
    loading,
    loadingMore,
    error,
    hasMore,
    fetchData,
  } = useCursorPagination<Track>({
    urlPath: `/track/artist/${artistId}`,
    limit: 10,
    dataKey: "tracks",
  });

  const loadFirstPage = useEffectEvent(() => fetchData(false));
  useEffect(() => {
    void loadFirstPage();
  }, [artistId]);

  return (
    <div>
      {loading && (
        <div
          className="listen-loading"
          role="status"
          aria-label="Loading tracks"
        />
      )}
      {tracks.map((track) => (
        <PublicTrackItem
          key={track.id}
          profile={profile}
          track={track}
          currentPlayingTrackId={currentPlayingTrackId}
          onPlayTrack={onPlayTrack}
        />
      ))}
      {error && (
        <p role="alert">
          {error}{" "}
          <button className="listen-btn" onClick={() => fetchData(false)}>
            Retry
          </button>
        </p>
      )}
      {!loading && !error && !tracks.length && <p>No tracks available.</p>}
      <div className="flex flex-wrap justify-between mt-4 gap-2">
        <button className="listen-btn" onClick={onCollapse}>
          Show less
        </button>
        {hasMore && !error && (
          <button
            className="listen-btn"
            disabled={loadingMore}
            onClick={() => fetchData(true)}
          >
            {loadingMore ? "Loading…" : "Load more tracks"}
          </button>
        )}
      </div>
    </div>
  );
}
