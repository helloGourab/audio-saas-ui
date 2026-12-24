import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Track, PublicArtistProfile } from "../types/track";
import ArtistProfileView from "./dashboard/ArtistProfileView";
import { usePlayer } from "../context/PlayerContext";
import PublicHeader from "./PublicHeader";

export default function PublicArtistPage() {
  const { artistName } = useParams<{ artistName: string }>();
  return <ArtistPage key={artistName} artistName={artistName!} />;
}
function ArtistPage({ artistName }: { artistName: string }) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();

  const [profile, setProfile] = useState<PublicArtistProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const fetchProfile = async () => {
      if (!artistName) return;

      try {
        const baseUrl = getApiBaseUrl();
        const headers: Record<string, string> = {
          "ngrok-skip-browser-warning": "true",
        };

        if (isAuthenticated) {
          try {
            const token = await getAccessTokenSilently();
            headers["Authorization"] = `Bearer ${token}`;
          } catch (tokenErr) {
            console.error(
              "Failed to get token for public artist profile:",
              tokenErr,
            );
          }
        }

        const response = await fetch(
          `${baseUrl}/artist/${encodeURIComponent(artistName)}`,
          {
            headers,
            signal: controller.signal,
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Artist profile not found");
        }

        if (!controller.signal.aborted) setProfile(data);
      } catch (err: unknown) {
        if (!controller.signal.aborted) setError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void fetchProfile();
    return () => controller.abort();
  }, [attempt, artistName, isAuthenticated, getAccessTokenSilently]);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id && isPlaying) pauseTrack();
    else playTrack(track);
  };

  return (
    <div className="public-surface">
      <PublicHeader />
      <main className="listen listen-page">
        {loading ? (
          <div
            className="listen-loading"
            role="status"
            aria-label="Loading artist"
          />
        ) : error ? (
          <div role="alert" className="listen-note">
            {error}{" "}
            <button
              className="listen-btn"
              onClick={() => {
                setLoading(true);
                setError(null);
                retry(attempt + 1);
              }}
            >
              Try again
            </button>
          </div>
        ) : (
          profile && (
            <ArtistProfileView
              profile={profile}
              currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
              onPlayTrack={handlePlayTrack}
            />
          )
        )}
      </main>
    </div>
  );
}
