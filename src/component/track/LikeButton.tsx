import { Heart } from "@phosphor-icons/react";

interface LikeButtonProps {
  isLiked: boolean;
  onClick: () => void;
  className?: string;
  title?: string;
  disabled?: boolean;
}

export default function LikeButton({
  isLiked,
  onClick,
  className = "",
  title = "",
  disabled = false,
}: LikeButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-8 h-8 flex items-center justify-center transition-all duration-200 shrink-0 cursor-pointer disabled:opacity-40 hover:scale-110 active:scale-90 ${className}`}
      title={title || (isLiked ? "Unlike track" : "Like track")}
    >
      {isLiked ? (
        <Heart size={18} weight="fill" className="text-spotify-green" />
      ) : (
        <Heart size={18} weight="bold" className="text-spotify-text-muted hover:text-white transition-colors" />
      )}
    </button>
  );
}
