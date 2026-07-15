import { useState, useCallback } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";

interface UseCursorPaginationOptions {
  urlPath: string; // e.g. "/api/playlist" or "/api/artist/:id/followers"
  limit?: number;
  dataKey: string; // e.g. "data" or "followers"
  requireAuth?: boolean;
}

export function useCursorPagination<T>(options: UseCursorPaginationOptions) {
  const { urlPath, limit = 10, dataKey, requireAuth = false } = options;
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();

  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const fetchData = useCallback(
    async (isLoadMore: boolean, currentParams: Record<string, string> = {}) => {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const baseUrl = getApiBaseUrl();
        const searchParams = new URLSearchParams();

        // Add limit and other params
        searchParams.append("limit", String(limit));
        Object.entries(currentParams).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== "") {
            searchParams.append(key, val);
          }
        });

        if (isLoadMore && nextCursor) {
          searchParams.append("cursor", nextCursor);
        }

        const headers: Record<string, string> = {
          "ngrok-skip-browser-warning": "true",
        };

        if (requireAuth || isAuthenticated) {
          try {
            const token = await getAccessTokenSilently();
            headers["Authorization"] = `Bearer ${token}`;
          } catch (tokenErr) {
            console.error("useCursorPagination: Failed to retrieve access token", tokenErr);
            if (requireAuth) throw tokenErr;
          }
        }

        const response = await fetch(`${baseUrl}${urlPath}?${searchParams.toString()}`, {
          headers,
        });
        const resData = await response.json();

        if (!response.ok) {
          throw new Error(resData.error || `Failed to fetch data from ${urlPath}`);
        }

        const newItems = (resData[dataKey] || []) as T[];

        if (isLoadMore) {
          setItems((prev) => [...prev, ...newItems]);
        } else {
          setItems(newItems);
        }

        setNextCursor(resData.nextCursor || null);
        setHasMore(resData.hasMore || false);
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [urlPath, limit, dataKey, requireAuth, isAuthenticated, getAccessTokenSilently, nextCursor]
  );

  return {
    items,
    setItems,
    loading,
    loadingMore,
    error,
    hasMore,
    nextCursor,
    fetchData,
  };
}
