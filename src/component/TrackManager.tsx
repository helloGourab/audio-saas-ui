import StudioDialog from "./dashboard/StudioDialog";
import { useState, useEffect, useEffectEvent } from "react";
import { useCursorPagination } from "../hooks/useCursorPagination";
import type { Track, ArtistProfile } from "../types/track";
import TrackUploadForm from "./track/TrackUploadForm";
import TrackList from "./track/TrackList";

interface TrackManagerProps {
  uploadOpen: boolean;
  close: () => void;
  upload: () => void;
  artistProfile: ArtistProfile;
  onPlayTrack: (track: Track) => void;
  currentPlayingTrackId?: string;
}

export default function TrackManager({
  uploadOpen,
  close,
  upload,
  artistProfile,
  onPlayTrack,
  currentPlayingTrackId,
}: TrackManagerProps) {
  const [busy, setBusy] = useState(false);
  const {
    items: tracks,
    loading,
    loadingMore,
    error,
    hasMore,
    fetchData,
  } = useCursorPagination<Track>({
    urlPath: `/track/artist/${artistProfile.id}/dashboard`,
    limit: 10,
    dataKey: "tracks",
    requireAuth: true,
  });

  const load = useEffectEvent(() => fetchData(false));
  useEffect(() => {
    load();
  }, [artistProfile.id]);

  const handleRefresh = () => {
    fetchData(false);
  };

  return (
    <div>
      {uploadOpen && (
        <StudioDialog title="Upload track" busy={busy} close={close}>
          <TrackUploadForm
            artistProfile={artistProfile}
            uploading={busy}
            setBusy={setBusy}
            onUploadSuccess={handleRefresh}
          />
        </StudioDialog>
      )}
      <div>
        <TrackList
          upload={upload}
          tracks={tracks}
          loading={loading && tracks.length === 0}
          error={error}
          currentPlayingTrackId={currentPlayingTrackId}
          onPlayTrack={onPlayTrack}
          onRefresh={handleRefresh}
          onTrackChanged={handleRefresh}
        />

        {/* Load More Button */}
        {hasMore && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => fetchData(true)}
              disabled={loadingMore}
              className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white border border-spotify-border/40 text-spotify-text-muted px-6 py-3 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-97 disabled:opacity-50 shadow-spotify-medium"
            >
              {loadingMore ? "Loading more..." : "Load More Tracks"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
