import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Track, PublicArtistProfile } from "../../types/track";
import FollowerList from "./FollowerList";
import PublicTrackItem from "../track/PublicTrackItem";
import DiscographyList from "../track/DiscographyList";
import { useAuthWall } from "../../context/AuthWallContext";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  Users,
  CaretDown,
  CaretUp,
  Disc,
  MusicNotes,
  X,
  Play
} from "@phosphor-icons/react";

interface ArtistProfileViewProps {
  profile: PublicArtistProfile;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
  onProfileChanged: () => void; // Triggered when liking a track to refresh details
}

export default function ArtistProfileView({
  profile,
  currentPlayingTrackId,
  onPlayTrack,
  onProfileChanged,
}: ArtistProfileViewProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { triggerAuthWall } = useAuthWall();

  // Following state
  const [isFollowing, setIsFollowing] = useState(false);
  const [followingLoading, setFollowingLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  
  // Follower accordion expand state
  const [showFollowers, setShowFollowers] = useState(false);
  // Trigger updates on FollowerList component
  const [refreshFollowersTrigger, setRefreshFollowersTrigger] = useState(0);

  // Public Album details state
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<any | null>(null);
  const [loadingAlbumDetails, setLoadingAlbumDetails] = useState(false);

  // Discography list state
  const [viewDiscography, setViewDiscography] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      checkFollowStatus();
    }
  }, [profile.id, isAuthenticated]);

  const checkFollowStatus = async () => {
    setFollowingLoading(true);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${profile.id}/following`
      );

      if (!response.ok) {
        throw new Error("Failed to verify following status");
      }

      const data = await response.json();
      setIsFollowing(data.isFollowing);
    } catch (err: unknown) {
      console.error(getErrorMessage(err));
    } finally {
      setFollowingLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!isAuthenticated) {
      triggerAuthWall("Follow this artist to receive updates and news.");
      return;
    }

    setToggleLoading(true);
    try {
      const baseUrl = getApiBaseUrl();
      const method = isFollowing ? "DELETE" : "POST";
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${profile.id}/follow`,
        {
          method,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to ${isFollowing ? "unfollow" : "follow"} artist`);
      }

      setIsFollowing(!isFollowing);
      setRefreshFollowersTrigger((prev) => prev + 1);
      onProfileChanged();
    } catch (err: unknown) {
      alert(`Follow action failed: ${getErrorMessage(err)}`);
    } finally {
      setToggleLoading(false);
    }
  };

  const handleViewAlbumDetails = async (albumId: string) => {
    setSelectedAlbumId(albumId);
    setLoadingAlbumDetails(true);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/album/${albumId}`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch public album details");
      }

      const data = await response.json();
      setSelectedAlbum(data);
    } catch (err: unknown) {
      alert(getErrorMessage(err));
      setSelectedAlbumId(null);
    } finally {
      setLoadingAlbumDetails(false);
    }
  };

  // Picsum avatar placeholder
  const artistAvatar = `https://picsum.photos/seed/${profile.id}/300/300`;

  return (
    <div className="space-y-6 font-spotify-ui select-none">
      {/* Profile Header Details */}
      <div className="bg-gradient-to-b from-[#242424] to-[#121212] border border-spotify-border/40 rounded-2xl p-6 shadow-spotify-heavy relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col md:flex-row items-center md:items-end gap-5 min-w-0 flex-1">
          {/* Circular Avatar */}
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0 border border-spotify-border/40 shadow-spotify-heavy bg-spotify-mid-dark">
            <img src={artistAvatar} alt={profile.artistName} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-2 text-center md:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              {profile.verified && (
                <span
                  className="bg-spotify-green/10 text-spotify-green text-[9px] font-black px-2.5 py-0.5 rounded-full border border-spotify-green/20 uppercase tracking-widest flex items-center gap-1"
                  title="Verified Artist"
                >
                  <ShieldCheck size={11} weight="fill" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter leading-tight truncate">
              {profile.artistName}
            </h2>
            <p className="text-xs text-spotify-text-muted leading-relaxed font-semibold max-w-xl">
              {profile.bio || "No biography provided by the artist."}
            </p>
            <div className="flex gap-4 items-center justify-center md:justify-start text-[10px] text-spotify-text-muted font-bold font-mono">
              <span>Tracks: {profile._count.tracks}</span>
              <span className="text-spotify-border/40">•</span>
              <span>Albums: {profile._count.albums}</span>
            </div>
          </div>
        </div>

        {/* Follow CTA Button */}
        <div className="shrink-0 w-full md:w-auto">
          {followingLoading ? (
            <div className="bg-spotify-mid-dark border border-spotify-border/40 px-6 py-2.5 rounded-full text-xs text-spotify-text-muted font-extrabold text-center uppercase tracking-wider animate-pulse">
              Syncing...
            </div>
          ) : (
            <button
              onClick={handleFollowToggle}
              disabled={toggleLoading}
              className={`w-full md:w-auto px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 hover:scale-[1.03] active:scale-97 cursor-pointer ${
                isFollowing
                  ? "bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-red-400 text-spotify-text-muted border border-spotify-border"
                  : "bg-white hover:bg-spotify-text-highlight text-black shadow-spotify-medium"
              }`}
            >
              {toggleLoading ? "Toggling..." : isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}
        </div>
      </div>

      {/* Followers Accordion Panel */}
      <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
        <button
          onClick={() => setShowFollowers(!showFollowers)}
          className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Users size={16} weight="bold" />
            <span>Artist Followers ({profile._count.followers})</span>
          </span>
          <span>
            {showFollowers ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
          </span>
        </button>
        
        <AnimatePresence initial={false}>
          {showFollowers && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="overflow-hidden border-t border-spotify-border/40 bg-spotify-surface"
            >
              <div className="p-4 bg-spotify-surface/40">
                <FollowerList
                  artistId={profile.id}
                  refreshTrigger={refreshFollowersTrigger}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Public Albums Catalog Section */}
      <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-6 shadow-spotify-heavy space-y-4">
        <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-spotify-border/40">
          <Disc size={16} weight="fill" className="text-spotify-green" />
          <span>Albums Catalog</span>
        </h3>

        {profile.albums.length === 0 ? (
          <p className="text-xs text-spotify-text-muted font-semibold italic">No albums published yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.albums.map((album) => (
              <div
                key={album.id}
                onClick={() => handleViewAlbumDetails(album.id)}
                className="flex items-center gap-4 bg-spotify-mid-dark/50 border border-spotify-border/40 hover:bg-spotify-surface-hover p-4 rounded-xl cursor-pointer transition-all duration-200 shadow-spotify-medium group active:scale-[0.98] hover:scale-[1.01]"
              >
                {/* Cover Art */}
                <div className="w-12 h-12 rounded bg-spotify-mid-dark border border-spotify-border/40 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-medium">
                  {album.coverArtUrl ? (
                    <img src={album.coverArtUrl} alt={album.title} className="w-full h-full object-cover" />
                  ) : (
                    <img src={`https://picsum.photos/seed/${album.id}/120/120`} alt={album.title} className="w-full h-full object-cover" />
                  )}
                </div>
                {/* Metadata */}
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-extrabold text-white truncate group-hover:text-spotify-green transition-colors leading-tight">
                    {album.title}
                  </h4>
                  {album.releaseDate && (
                    <p className="text-[10px] text-spotify-text-muted font-bold font-mono mt-0.5">
                      {new Date(album.releaseDate).toLocaleDateString(undefined, { year: "numeric", month: "short" })}
                    </p>
                  )}
                </div>
                <span className="text-xs text-spotify-green font-extrabold group-hover:translate-x-1 transition-transform uppercase tracking-wider pr-1">
                  View →
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Public Catalog Tracks list */}
      <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-6 shadow-spotify-heavy space-y-4">
        <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-spotify-border/40">
          <MusicNotes size={16} weight="fill" className="text-spotify-green" />
          <span>Tracks Catalog</span>
        </h3>
        
        {viewDiscography ? (
          <DiscographyList
            artistId={profile.id}
            currentPlayingTrackId={currentPlayingTrackId}
            onPlayTrack={onPlayTrack}
            onLikeToggle={onProfileChanged}
            onCollapse={() => setViewDiscography(false)}
          />
        ) : profile.tracks.length === 0 ? (
          <p className="text-xs text-spotify-text-muted font-semibold italic">No tracks uploaded yet.</p>
        ) : (
          <div className="space-y-1">
            <div className="space-y-1">
              {profile.tracks.map((track) => (
                <PublicTrackItem
                  key={track.id}
                  track={track}
                  currentPlayingTrackId={currentPlayingTrackId}
                  onPlayTrack={onPlayTrack}
                  onLikeToggle={onProfileChanged}
                />
              ))}
            </div>
            
            {profile._count.tracks > 5 && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setViewDiscography(true)}
                  className="text-xs text-spotify-green hover:underline font-extrabold uppercase tracking-widest transition cursor-pointer"
                >
                  Explore Full Discography →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Public Album Details Modal */}
      <AnimatePresence>
        {selectedAlbumId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedAlbumId(null);
                setSelectedAlbum(null);
              }}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-spotify-surface border border-spotify-border w-full max-w-2xl max-h-[85vh] overflow-hidden shadow-spotify-heavy flex flex-col relative z-10 rounded-2xl"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-spotify-border/40 flex justify-between items-start bg-gradient-to-b from-[#242424] to-[#121212] -mx-0.5 -mt-0.5">
                {loadingAlbumDetails ? (
                  <p className="text-xs text-spotify-text-muted font-bold uppercase tracking-widest animate-pulse">Loading album details...</p>
                ) : selectedAlbum ? (
                  <div className="flex gap-4 items-end">
                    <div className="w-20 h-20 bg-spotify-mid-dark border border-spotify-border/40 rounded-lg overflow-hidden flex items-center justify-center shrink-0 shadow-spotify-heavy">
                      {selectedAlbum.coverArtUrl ? (
                        <img src={selectedAlbum.coverArtUrl} alt={selectedAlbum.title} className="w-full h-full object-cover" />
                      ) : (
                        <img src={`https://picsum.photos/seed/${selectedAlbum.id}/150/150`} alt={selectedAlbum.title} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-black text-spotify-green uppercase tracking-widest border border-spotify-green/20 px-2 py-0.5 bg-spotify-green/10 rounded-full">Album</span>
                      <h3 className="text-xl font-black text-white truncate tracking-tight mt-1">{selectedAlbum.title}</h3>
                      <p className="text-xs text-spotify-text-muted mt-1 font-semibold">Artist: {profile.artistName}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-red-400 font-bold uppercase">Error loading details</p>
                )}
                <button
                  onClick={() => {
                    setSelectedAlbumId(null);
                    setSelectedAlbum(null);
                  }}
                  className="text-spotify-text-muted hover:text-white transition cursor-pointer"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              {/* Modal Content - Tracks list */}
              <div className="p-6 overflow-y-auto flex-1 space-y-4">
                {selectedAlbum && selectedAlbum.tracks && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                      Tracks ({selectedAlbum.tracks.length})
                    </h4>
                    {selectedAlbum.tracks.length === 0 ? (
                      <p className="text-xs text-spotify-text-muted font-semibold italic">No tracks in this album.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {selectedAlbum.tracks.map((track: Track, index: number) => (
                          <div
                            key={track.id}
                            className="flex justify-between items-center bg-spotify-mid-dark/50 border border-spotify-border/40 hover:bg-spotify-surface-hover/50 p-3.5 rounded-xl text-xs transition duration-150 group"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-mono font-bold text-spotify-text-muted">
                                {(index + 1).toString().padStart(2, "0")}
                              </span>
                              <span className="font-extrabold text-white">{track.title}</span>
                              <span className="text-[10px] text-spotify-text-muted font-bold font-mono">
                                ({Math.floor(track.durationSeconds / 60)}:{(track.durationSeconds % 60).toString().padStart(2, "0")})
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                onPlayTrack(track);
                              }}
                              className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-4.5 py-2 rounded-full text-[10px] uppercase tracking-wider transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1 shadow-spotify-medium"
                            >
                              <Play size={10} weight="fill" className="translate-x-0.5" />
                              <span>Play</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
