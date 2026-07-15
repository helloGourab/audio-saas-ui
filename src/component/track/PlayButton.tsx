import { Play, Pause } from "@phosphor-icons/react";

interface PlayButtonProps {
  isPlaying: boolean;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export default function PlayButton({
  isPlaying,
  onClick,
  className = "",
  disabled = false,
}: PlayButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-9 h-9 rounded-full bg-white text-black hover:scale-105 active:scale-95 flex items-center justify-center transition shadow-spotify-medium shrink-0 disabled:opacity-40 cursor-pointer ${className}`}
      title={isPlaying ? "Pause track" : "Play track"}
    >
      {isPlaying ? (
        <Pause size={14} weight="fill" />
      ) : (
        <Play size={14} weight="fill" className="translate-x-0.5" />
      )}
    </button>
  );
}
