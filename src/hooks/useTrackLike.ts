import { useState } from "react";
import { useEngagement, type Like } from "../context/EngagementContext";
import { useAuth0 } from "@auth0/auth0-react";
import { useAuthWall } from "../context/AuthWallContext";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import type { Track } from "../types/track";

export function useTrackLike(track: Track) {
  const { isAuthenticated, user, getAccessTokenSilently } = useAuth0();
  const { triggerAuthWall } = useAuthWall();
  const { likes, pending, update } = useEngagement();
  const key = JSON.stringify([isAuthenticated && user?.sub, track.id]);
  const [failed, setFailed] = useState<Like>();
  // A playing track can outlive the session that supplied its initial liked flag.
  const [source, setSource] = useState({ track, key });
  if (source.track !== track) setSource({ track, key });
  const { isLiked, likeCount, saving } = likes.get(key) ?? {
    isLiked: isAuthenticated && source.key === key && !!track.isLiked,
    likeCount: track.likeCount ?? 0,
  };

  async function toggle() {
    if (!isAuthenticated) {
      triggerAuthWall("Like this track to save it to your library.");
      return;
    }
    if (pending.has(key)) return;
    pending.add(key);
    setFailed(undefined);
    const next = {
      isLiked: !isLiked,
      likeCount: Math.max(0, likeCount + (isLiked ? -1 : 1)),
    };
    update(key, { ...next, saving: true });
    try {
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        getApiBaseUrl() + "/track/" + track.id + "/like",
        { method: isLiked ? "DELETE" : "POST" },
      );
      if (!response.ok) throw Error();
      update(key, next);
    } catch {
      const rollback = { isLiked, likeCount };
      update(key, rollback);
      setFailed(rollback);
    } finally {
      pending.delete(key);
    }
  }

  return {
    isLiked,
    likeCount,
    saving,
    toggle,
    error:
      failed && failed === likes.get(key)
        ? "Couldn’t update like. Try again."
        : "",
  };
}
