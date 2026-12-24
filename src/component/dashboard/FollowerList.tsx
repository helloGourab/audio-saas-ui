import Artwork from "../landing/Artwork";
import { useEffect, useEffectEvent } from "react";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import type { Follower } from "../../types/track";

interface FollowerListProps {
  studio?: boolean;
  artistId: string;
  onFollowersCountUpdate?: (total: number) => void;
  refreshTrigger?: number; // Pass a counter to force re-fetch
}

export default function FollowerList({
  studio,
  artistId,
  onFollowersCountUpdate,
  refreshTrigger = 0,
}: FollowerListProps) {
  const {
    items: followers,
    loading,
    loadingMore,
    error,
    hasMore,
    fetchData,
  } = useCursorPagination<Follower>({
    urlPath: `/artist/${artistId}/followers`,
    limit: 20,
    dataKey: "followers",
  });

  const load = useEffectEvent(() => fetchData(false));
  useEffect(() => {
    load();
  }, [artistId, refreshTrigger]);

  useEffect(() => {
    if (onFollowersCountUpdate) {
      onFollowersCountUpdate(followers.length);
    }
  }, [followers, onFollowersCountUpdate]);

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  if (studio)
    return (
      <div>
        <h2>Followers</h2>
        {loading && (
          <div className="bones" aria-label="Loading followers" role="status" />
        )}
        {error && <p role="alert">{error}</p>}
        {!error && !loading && !followers.length && (
          <p>
            No followers yet. Share your public profile to help listeners find
            your music.
          </p>
        )}
        {followers.map((f) => (
          <div key={f.id} className="person">
            <Artwork
              artist
              name={f.displayName}
              className="size-10 rounded-full"
            />
            <strong>{f.displayName}</strong>
            <small>Followed {formatDate(f.followedAt)}</small>
          </div>
        ))}
        {hasMore && (
          <button
            className="pill"
            disabled={loadingMore}
            onClick={() => fetchData(true)}
          >
            Load more followers
          </button>
        )}
      </div>
    );
  return (
    <div className="space-y-3 font-spotify-ui select-none">
      {loading && followers.length === 0 && (
        <p className="text-xs text-spotify-text-muted animate-pulse py-4 text-center">
          Loading followers list...
        </p>
      )}
      {error && (
        <p className="text-xs text-red-400 font-semibold text-center">
          Error: {error}
        </p>
      )}
      {!loading && followers.length === 0 && (
        <p className="text-xs text-spotify-text-muted italic py-4 text-center font-semibold">
          No followers yet.
        </p>
      )}

      {followers.length > 0 && (
        <div className="space-y-3">
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {followers.map((follower) => (
              <div
                key={follower.id}
                className="flex justify-between items-center bg-spotify-mid-dark/45 border border-spotify-border/40 hover:bg-spotify-surface-hover/30 p-3 rounded-xl text-xs transition duration-150"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-spotify-green/10 border border-spotify-green/20 flex items-center justify-center text-[10px] font-black text-spotify-green">
                    {follower.displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-extrabold text-white">
                    {follower.displayName}
                  </span>
                </div>
                <span className="text-spotify-text-muted text-[10px] font-bold font-mono">
                  Followed: {formatDate(follower.followedAt)}
                </span>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => fetchData(true)}
                disabled={loadingMore}
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white border border-spotify-border/40 text-spotify-text-muted px-4 py-2.5 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer hover:scale-105 active:scale-95 disabled:opacity-50 shadow-spotify-medium"
              >
                {loadingMore ? "Loading..." : "Load More Followers"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
