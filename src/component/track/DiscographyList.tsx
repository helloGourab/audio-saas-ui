import { useEffect } from "react";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import PublicTrackItem from "./PublicTrackItem";
import type { Track, PublicArtistProfile } from "../../types/track";

interface DiscographyListProps {
  artistId: string;
  landingProfile?: PublicArtistProfile;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onLikeToggle: () => void;
  onCollapse: () => void;
}

export default function DiscographyList({
  artistId,
  landingProfile,
  currentPlayingTrackId,
  onPlayTrack,
  onLikeToggle,
  onCollapse,
}: DiscographyListProps) {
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

  useEffect(() => {
    fetchData(false);
  }, [artistId]);

  return (
    <div className="space-y-4">
      {loading && tracks.length === 0 ? (
        <p className="text-gray-400 text-center animate-pulse py-8">Retrieving full discography...</p>
      ) : error ? (
        <div className="p-3 bg-red-900/20 border border-red-900/40 rounded-lg text-xs text-red-400">
          Error loading discography: {error}
          {landingProfile && <button onClick={() => fetchData(false)} className="ms-2 p-2 text-white underline">Retry</button>}
        </div>
      ) : tracks.length === 0 ? (
        <p className="text-gray-500 italic text-center py-8">No tracks found in the discography catalog.</p>
      ) : (
        <div className={landingProfile ? "" : "space-y-3"}>
          {tracks.map((track) => (
            <PublicTrackItem
              key={track.id}
              landing={!!landingProfile}
              profile={landingProfile}
              track={track}
              currentPlayingTrackId={currentPlayingTrackId}
              onPlayTrack={onPlayTrack}
              onLikeToggle={onLikeToggle}
            />
          ))}

          {/* Load More & Collapse controls row */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={onCollapse}
              className="text-xs text-gray-400 hover:text-white transition font-semibold"
            >
              ← Show Less
            </button>
            {hasMore && (
              <button
                type="button"
                onClick={() => fetchData(true)}
                disabled={loadingMore}
                className={landingProfile ? "cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-bold text-black disabled:opacity-50" : "bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg transition text-xs shadow-md"}
              >
                {loadingMore ? "Loading..." : "Load More Tracks"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
