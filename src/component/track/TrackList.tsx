import TrackItem from "./TrackItem";
import type { Track } from "../../types/track";
import { MusicNotes } from "@phosphor-icons/react";

interface TrackListProps {
  tracks: Track[];
  loading: boolean;
  error: string | null;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onRefresh: () => void;
  onTrackChanged: () => void;
  onLikeToggle: () => void;
}

export default function TrackList({
  tracks,
  loading,
  error,
  currentPlayingTrackId,
  onPlayTrack,
  onRefresh,
  onTrackChanged,
  onLikeToggle,
}: TrackListProps) {
  return (
    <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy font-spotify-ui select-none">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-spotify-border/40">
        <h2 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5">
          <MusicNotes size={16} weight="fill" className="text-spotify-green" />
          <span>Track Catalog</span>
        </h2>
        <button
          onClick={onRefresh}
          className="text-xs text-spotify-green hover:underline font-extrabold uppercase tracking-wider transition cursor-pointer"
        >
          Refresh Catalog
        </button>
      </div>

      {loading && (
        <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-6">
          Loading tracks...
        </p>
      )}
      
      {error && (
        <p className="text-red-400 text-xs font-semibold text-center py-6">
          Error: {error}
        </p>
      )}

      {!loading && !error && tracks.length === 0 && (
        <p className="text-spotify-text-muted text-xs font-semibold italic text-center py-6">
          No tracks uploaded yet for this artist profile.
        </p>
      )}

      <div className="space-y-3">
        {tracks.map((track) => (
          <TrackItem
            key={track.id}
            track={track}
            currentPlayingTrackId={currentPlayingTrackId}
            onPlayTrack={onPlayTrack}
            onUpdateSuccess={onTrackChanged}
            onDeleteSuccess={onTrackChanged}
            isLiked={!!track.isLiked}
            onLikeToggle={onLikeToggle}
          />
        ))}
      </div>
    </div>
  );
}
