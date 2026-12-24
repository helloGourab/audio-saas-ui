import { createContext, useContext, useCallback, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import type { Track } from "../types/track";

export type Like = Pick<Track, "isLiked" | "likeCount"> & { saving?: boolean };

export function useEngagementStore() {
  // Keep only membership learned from existing playlist reads and additions.
  const [playlistTracks] = useState(() => new Map<string, Set<string>>());
  const [likes, setLikes] = useState(new Map<string, Like>());
  const [pending] = useState(() => new Set<string>());
  function update(key: string, like: Like) {
    setLikes((previous) => new Map(previous).set(key, like));
  }
  return { likes, pending, update, playlistTracks };
}

export const EngagementContext = createContext<ReturnType<
  typeof useEngagementStore
> | null>(null);

export function useEngagement() {
  const store = useContext(EngagementContext);
  if (!store) throw Error("Missing engagement provider");
  return store;
}

export function usePlaylistTracks() {
  const { user } = useAuth0();
  const { playlistTracks } = useEngagement();
  return useCallback(
    (id: string) => {
      const key = JSON.stringify([user?.sub, id]);
      let tracks = playlistTracks.get(key);
      if (!tracks) {
        tracks = new Set<string>();
        playlistTracks.set(key, tracks);
      }
      return tracks;
    },
    [playlistTracks, user?.sub],
  );
}
