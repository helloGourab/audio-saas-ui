import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import type {
  Album,
  Playlist,
  PublicArtistProfile,
  Track,
} from "../../types/track";

export type Mode = "Global" | "Artists" | "Playlists";
export interface Catalog {
  tracks: Track[];
  artists: (Pick<PublicArtistProfile, "id" | "artistName" | "verified"> & {
    avatarUrl?: string;
    profileImageUrl?: string;
  })[];
  albums: (Album & { artistName: string })[];
  playlists: (Playlist & { creatorName?: string })[];
}
type Result =
  | { catalog: Catalog }
  | { artistMissing: true }
  | { profile: PublicArtistProfile }
  | { data: Playlist[]; hasMore: boolean; nextCursor: string };
interface CatalogRequest {
  mode: Mode;
  query: string;
  cursor?: string;
  debounce?: boolean;
}

export function useCatalog() {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [request, setRequest] = useState<CatalogRequest>();
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function search(next?: CatalogRequest, debounce = false) {
    setRequest(next && { ...next, debounce });
    if (!next?.cursor) setResult(undefined);
    setError("");
    setLoading(!!next);
  }

  useEffect(() => {
    if (!request) return;
    const { mode, query, cursor } = request;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };
      try {
        if (isAuthenticated) {
          try {
            headers.Authorization =
              "Bearer " + (await getAccessTokenSilently());
          } catch {
            /* Public searches can continue as a guest. */
          }
        }
        if (signal.aborted) return;
        const params = new URLSearchParams({ limit: "10" });
        if (query) params.set("search", query);
        if (cursor) params.set("cursor", cursor);
        const path =
          mode === "Global"
            ? "/search?q=" + encodeURIComponent(query)
            : mode === "Artists"
              ? "/artist/" + encodeURIComponent(query)
              : "/playlist?" + params;
        const response = await fetch(getApiBaseUrl() + path, {
          headers,
          signal,
        });
        if (signal.aborted) return;
        if (!response.ok) {
          if (mode === "Artists" && response.status === 404)
            setResult({ artistMissing: true });
          else setError("Couldn’t load results.");
          return;
        }
        const data = await response.json();
        if (signal.aborted) return;
        setError("");
        if (mode === "Global") setResult({ catalog: data });
        else if (mode === "Artists") setResult({ profile: data });
        else
          setResult((prev) =>
            cursor && prev && "data" in prev
              ? { ...data, data: [...prev.data, ...data.data] }
              : data,
          );
      } catch {
        if (!signal.aborted)
          setError("Couldn’t load results. Check your connection.");
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    const timer = setTimeout(load, request.debounce ? 300 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request, isAuthenticated, getAccessTokenSilently]);

  return { search, request, result, loading, error };
}
