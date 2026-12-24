import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import type { Track, Playlist, PublicArtistProfile } from "../../types/track";
import { getApiBaseUrl } from "../../utils/api";

export const categories = ["tracks", "artists", "playlists"] as const;
export type Category = (typeof categories)[number];
export type Recommendations = {
  tracks: Omit<Track, "trackNumber">;
  artists: Omit<
    PublicArtistProfile,
    "userId" | "albums" | "tracks" | "_count"
  > & { followerCount: number; trackCount: number };
  playlists: Omit<Playlist, "tracks"> & {
    creatorName: string;
    trackCount: number;
  };
};
type ResponseData = { [K in Category]: Recommendations[K][] } & {
  seed: string;
  pagination: Record<
    Category,
    {
      offset: number;
      limit: number;
      hasMore: boolean;
      nextOffset: number | null;
    }
  >;
};
type RequestKey = Category | "initial";
type Status = Partial<Record<RequestKey, "loading" | { retryAt: number }>>;

function unique<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function append<K extends Category>(
  current: ResponseData,
  page: ResponseData,
  key: K,
): ResponseData {
  return {
    ...current,
    [key]: unique<{ id: string }>([...current[key], ...page[key]]),
    pagination: { ...current.pagination, [key]: page.pagination[key] },
  };
}

// The feed is keyed by Auth0 identity so pending requests and results share a lifetime.
export function useRecommendations() {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [data, setData] = useState<ResponseData>();
  const [status, setStatus] = useState<Status>({});
  const active = useRef(new Set<RequestKey>());
  const controller = useRef<AbortController | null>(null);
  const request = useCallback(
    async (key: RequestKey, seed?: string, offset?: number) => {
      const signal = controller.current?.signal;
      if (!signal || signal.aborted || active.current.has(key)) return;
      active.current.add(key);
      setStatus((prev) => ({ ...prev, [key]: "loading" }));
      const params = new URLSearchParams();
      for (const category of categories)
        params.set(
          category + "Limit",
          key === "initial" || category === key ? "12" : "0",
        );
      if (offset !== undefined && seed !== undefined) {
        params.set(key + "Offset", String(offset));
        params.set("seed", seed);
      }
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };
      let retryAt = 0;
      try {
        if (isAuthenticated) {
          try {
            headers.Authorization =
              "Bearer " + (await getAccessTokenSilently());
          } catch {
            /* Public feed also works without a token. */
          }
        }
        if (signal.aborted) return;
        const url = getApiBaseUrl() + "/recommend?" + params;
        let response = await fetch(url, { headers, signal });
        if (response.status === 401 && headers.Authorization) {
          delete headers.Authorization;
          response = await fetch(url, { headers, signal });
        }
        if (!response.ok) {
          const wait = response.headers.get("Retry-After");
          if (wait)
            retryAt = /^\d+$/.test(wait)
              ? Date.now() + Number(wait) * 1000
              : Date.parse(wait) || 0;
          throw new Error("Recommendations unavailable");
        }
        const page: ResponseData = await response.json();
        if (signal.aborted) return;
        if (key === "initial") {
          setData({
            ...page,
            tracks: unique(page.tracks),
            artists: unique(page.artists),
            playlists: unique(page.playlists),
          });
        } else setData((prev) => prev && append(prev, page, key));
        setStatus((prev) => ({ ...prev, [key]: undefined }));
      } catch {
        if (!signal.aborted)
          setStatus((prev) => ({ ...prev, [key]: { retryAt } }));
      } finally {
        if (!signal.aborted) active.current.delete(key);
      }
    },
    [getAccessTokenSilently, isAuthenticated],
  );

  useEffect(() => {
    const session = new AbortController();
    controller.current = session;
    const pending = active.current;
    const id = setTimeout(() => request("initial"), 0);
    return () => {
      clearTimeout(id);
      session.abort();
      pending.clear();
    };
  }, [request]);

  function more(key: Category, retry = false) {
    const page = data?.pagination[key];
    if (
      !data ||
      !page?.hasMore ||
      page.nextOffset == null ||
      (status[key] && !retry)
    )
      return;
    return request(key, data.seed, page.nextOffset);
  }
  return { data, status, more, retry: () => request("initial") };
}
