import TrackItem from "./TrackItem";
import type { Track } from "../../types/track";
import { MusicNotes, ArrowClockwise } from "@phosphor-icons/react";

interface TrackListProps {
  upload: () => void;
  tracks: Track[];
  loading: boolean;
  error: string | null;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onRefresh: () => void;
  onTrackChanged: () => void;
}

export default function TrackList({
  upload,
  tracks,
  loading,
  error,
  currentPlayingTrackId,
  onPlayTrack,
  onRefresh,
  onTrackChanged,
}: TrackListProps) {
  return (
    <div>
      <div className="bar">
        <h2>Track catalog</h2>
        <button
          className="round"
          aria-label="Refresh catalog"
          title="Refresh catalog"
          onClick={onRefresh}
        >
          <ArrowClockwise size={19} />
        </button>
      </div>
      {loading && (
        <div role="status" aria-label="Loading tracks" className="bones" />
      )}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !tracks.length && (
        <div className="empty">
          <MusicNotes size={40} />
          <h2>No tracks yet</h2>
          <button className="pill" onClick={upload}>
            Upload your first track
          </button>
        </div>
      )}
      {!!tracks.length && (
        <div className="song legend" aria-hidden>
          <span>Title</span>
          <span>Duration</span>
          <span>Plays</span>
          <span>Likes</span>
        </div>
      )}
      <div>
        {tracks.map((track) => (
          <TrackItem
            key={track.id}
            track={track}
            currentPlayingTrackId={currentPlayingTrackId}
            onPlayTrack={onPlayTrack}
            onUpdateSuccess={onTrackChanged}
            onDeleteSuccess={onTrackChanged}
          />
        ))}
      </div>
    </div>
  );
}
