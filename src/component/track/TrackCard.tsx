import type { ReactNode } from "react";

interface TrackCardProps {
  title: string;
  trackNumber?: number | null;
  isCurrentPlaying?: boolean;
  playButton?: ReactNode;
  likeButton?: ReactNode;
  engagementBar?: ReactNode;
  actions?: ReactNode;
}

export default function TrackCard({
  title,
  trackNumber,
  isCurrentPlaying = false,
  playButton,
  likeButton,
  engagementBar,
  actions,
}: TrackCardProps) {
  return (
    <div
      className={`p-3.5 rounded-xl border transition-all duration-200 group font-spotify-ui select-none ${
        isCurrentPlaying
          ? "border-spotify-green/30 bg-spotify-green/5"
          : "border-spotify-border/40 bg-spotify-mid-dark/40 hover:bg-spotify-surface-hover/60"
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          {/* Play Button Slot */}
          {playButton && (
            <div className="shrink-0 flex items-center justify-center">
              {playButton}
            </div>
          )}

          {/* Like Button Slot */}
          {likeButton && (
            <div className="shrink-0 flex items-center justify-center">
              {likeButton}
            </div>
          )}

          {/* Title and Stats */}
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-extrabold truncate leading-tight ${isCurrentPlaying ? "text-spotify-green" : "text-white"}`}>
              {trackNumber ? `${trackNumber}. ` : ""}
              {title}
            </h3>
            
            {/* Engagement/Duration Stats Slot */}
            {engagementBar && (
              <div className="mt-1">
                {engagementBar}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Slot */}
        {actions && (
          <div className="flex gap-2 self-end md:self-auto shrink-0 items-center">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
