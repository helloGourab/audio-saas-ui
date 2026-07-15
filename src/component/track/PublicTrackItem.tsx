import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Track } from "../../types/track";
import PlayButton from "./PlayButton";
import LikeButton from "./LikeButton";
import EngagementBar from "./EngagementBar";
import TrackCard from "./TrackCard";
import AddToPlaylistDropdown from "./AddToPlaylistDropdown";
import { useAuthWall } from "../../context/AuthWallContext";

interface PublicTrackItemProps {
  track: Track;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onLikeToggle: () => void;
}

export default function PublicTrackItem({
  track,
  currentPlayingTrackId,
  onPlayTrack,
  onLikeToggle,
}: PublicTrackItemProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { triggerAuthWall } = useAuthWall();
  const [localIsLiked, setLocalIsLiked] = useState(track.isLiked);
  const [localLikeCount, setLocalLikeCount] = useState(track.likeCount);

  useEffect(() => {
    setLocalIsLiked(track.isLiked);
    setLocalLikeCount(track.likeCount);
  }, [track.isLiked, track.likeCount]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      triggerAuthWall("Like this track to save it to your library.");
      return;
    }

    const nextIsLiked = !localIsLiked;
    const nextLikeCount = nextIsLiked ? localLikeCount + 1 : localLikeCount - 1;

    setLocalIsLiked(nextIsLiked);
    setLocalLikeCount(nextLikeCount);

    try {
      const baseUrl = getApiBaseUrl();
      const method = localIsLiked ? "DELETE" : "POST";
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/${track.id}/like`,
        {
          method,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update like status`);
      }

      onLikeToggle();
    } catch (error: unknown) {
      // Revert optimistic state on failure
      setLocalIsLiked(localIsLiked);
      setLocalLikeCount(localLikeCount);
      alert(`Like action failed: ${getErrorMessage(error)}`);
    }
  };

  const isCurrentPlaying = currentPlayingTrackId === track.id;

  return (
    <TrackCard
      title={track.title}
      trackNumber={track.trackNumber}
      isCurrentPlaying={isCurrentPlaying}
      playButton={
        <PlayButton
          isPlaying={isCurrentPlaying}
          onClick={() => onPlayTrack(track)}
          disabled={track.state !== "ready"}
        />
      }
      likeButton={
        <LikeButton
          isLiked={localIsLiked}
          onClick={handleLikeToggle}
        />
      }
      engagementBar={
        <EngagementBar
          durationSeconds={track.durationSeconds}
          playCount={track.playCount}
          likeCount={localLikeCount}
          state={track.state}
        />
      }
      actions={track.state === "ready" ? <AddToPlaylistDropdown trackId={track.id} /> : undefined}
    />
  );
}
