interface EngagementBarProps {
  durationSeconds: number;
  playCount?: number;
  likeCount?: number;
  state?: string;
  showPlays?: boolean;
  showLikes?: boolean;
  showStatus?: boolean;
  showDuration?: boolean;
}

export default function EngagementBar({
  durationSeconds,
  playCount = 0,
  likeCount = 0,
  state,
  showPlays = true,
  showLikes = true,
  showStatus = true,
  showDuration = true,
}: EngagementBarProps) {
  const formatDuration = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const hasMultipleItems = [showDuration, showPlays, showLikes, !!state && showStatus].filter(Boolean).length > 1;

  return (
    <p className="text-xs text-gray-400 flex flex-wrap gap-x-2 gap-y-1 items-center mt-0.5 font-medium">
      {showDuration && (
        <span>Duration: {formatDuration(durationSeconds)}</span>
      )}
      {showPlays && (
        <>
          {hasMultipleItems && <span className="text-gray-700">•</span>}
          <span>Plays: {playCount}</span>
        </>
      )}
      {showLikes && (
        <>
          {hasMultipleItems && <span className="text-gray-700">•</span>}
          <span>Likes: {likeCount}</span>
        </>
      )}
      {state && showStatus && (
        <>
          {hasMultipleItems && <span className="text-gray-700">•</span>}
          <span>Status:</span>
          <span
            className={`font-semibold ${
              state === "ready"
                ? "text-green-400"
                : state === "processing"
                ? "text-yellow-400 animate-pulse"
                : "text-red-400"
            }`}
          >
            {state}
          </span>
        </>
      )}
    </p>
  );
}
