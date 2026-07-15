import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Track, PublicArtistProfile } from "../types/track";
import ArtistProfileView from "./dashboard/ArtistProfileView";
import { usePlayer } from "../context/PlayerContext";
import Navbar from "./Navbar";

export default function PublicArtistPage() {
  const { artistName } = useParams<{ artistName: string }>();
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();

  const [profile, setProfile] = useState<PublicArtistProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

  const fetchProfile = async () => {
    if (!artistName) return;
    setLoading(true);
    setError(null);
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
          console.error("Failed to get token for public artist profile:", tokenErr);
        }
      }

      const response = await fetch(`${baseUrl}/api/artist/${artistName}`, {
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Artist profile not found");
      }

      setProfile(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [artistName]);

  const handlePlayTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      if (isPlaying) {
        pauseTrack();
      } else {
        playTrack(track);
      }
    } else {
      playTrack(track);
    }
  };

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar backPath="/" breadcrumbs={[{ label: "Explore Artists" }]} />
      <div className="max-w-4xl mx-auto px-6 pt-4">

        {/* Loading and error status details */}
        {loading && (
          <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-16">
            Retrieving artist profile data...
          </p>
        )}

        {error && !loading && (
          <div className="bg-red-955/20 border border-red-900/40 p-6 rounded-xl text-red-400 text-center space-y-4 max-w-md mx-auto">
            <h3 className="text-base font-extrabold uppercase tracking-widest text-red-300">Profile Loading Failed</h3>
            <p className="text-sm font-medium leading-relaxed">{error}</p>
            <Link
              to="/"
              className="inline-block bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-2.5 rounded-full transition text-xs uppercase tracking-widest"
            >
              Back to Catalog Search
            </Link>
          </div>
        )}

        {/* Profile viewer render */}
        {profile && !loading && (
          <ArtistProfileView
            profile={profile}
            currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
            onPlayTrack={handlePlayTrack}
            onProfileChanged={fetchProfile}
          />
        )}
      </div>
    </div>
  );
}
