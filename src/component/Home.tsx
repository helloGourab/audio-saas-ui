import { useState } from "react";
import { Link } from "react-router-dom";
import TrackManager from "./TrackManager";
import type { Track } from "../types/track";
import { usePlayer } from "../context/PlayerContext";
import ArtistEditForm from "./dashboard/ArtistEditForm";
import FollowerList from "./dashboard/FollowerList";
import AlbumManager from "./AlbumManager";
import ManagerDelegation from "./dashboard/ManagerDelegation";
import PlaylistManager from "./dashboard/PlaylistManager";
import { useUser } from "../context/UserContext";
import Navbar from "./Navbar";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  Pencil,
  Disc,
  UserGear,
  CaretDown,
  CaretUp,
  ShieldCheck,
  Plus
} from "@phosphor-icons/react";

function Home() {
  const { dbUser, activeProfile, isOwner, loading, error, refreshUser, setActiveProfile } = useUser();

  // Global player context
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

  // Artist section UI states
  const [showFollowers, setShowFollowers] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAlbums, setShowAlbums] = useState(false);
  const [showDelegation, setShowDelegation] = useState(false);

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

  const profiles = [
    ...(dbUser?.artistProfile ? [dbUser.artistProfile] : []),
    ...(dbUser?.managedProfiles || []),
  ];

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar
        breadcrumbs={[{ label: "Dashboard" }]}
        actions={
          dbUser && !dbUser.artistProfile ? (
            <Link
              to="/artist/create"
              className="bg-spotify-green hover:bg-spotify-green-hover text-black px-5 py-2.5 rounded-full transition-all duration-200 text-xs font-extrabold uppercase tracking-widest flex items-center gap-1.5 hover:scale-[1.03] active:scale-97 cursor-pointer shadow-spotify-medium"
            >
              <Plus size={14} weight="bold" />
              <span>Create Artist</span>
            </Link>
          ) : undefined
        }
      />

      <div className="max-w-4xl mx-auto px-6 pt-4 space-y-6">
        {/* Loading and Error States */}
        {loading && (
          <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-8">
            Fetching user profile data...
          </p>
        )}

        {error && (
          <div className="bg-red-950/20 border border-red-900/40 p-5 rounded-xl text-red-400">
            <span className="font-extrabold block text-xs uppercase tracking-widest text-red-300">Connection Failure</span>
            <p className="text-sm font-medium mt-1 leading-relaxed">
              Failed to connect to the backend server. Make sure the API server is running at the configured address.
            </p>
            <span className="text-xs text-red-500 font-mono mt-2 block">Detail: {error}</span>
          </div>
        )}

        {/* Main User Dashboard Contents */}
        {dbUser && (
          <div className="space-y-6">
            {/* Immersive Welcome Banner */}
            <div className="bg-gradient-to-b from-[#242424] to-[#121212] border border-spotify-border/40 rounded-2xl p-6 shadow-spotify-heavy relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-end gap-6 select-none">
              <div className="absolute top-0 right-0 w-64 h-64 bg-spotify-green/5 rounded-full filter blur-3xl pointer-events-none" />

              <div className="flex flex-col md:flex-row items-center md:items-end gap-5 min-w-0 flex-1">
                <div className="w-16 h-16 rounded-full bg-spotify-green/10 border border-spotify-green/20 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-heavy font-black text-xl text-spotify-green">
                  {dbUser.displayName.slice(0, 1).toUpperCase()}
                </div>

                <div className="space-y-1 text-center md:text-left min-w-0">
                  <span className="bg-spotify-green/10 text-spotify-green text-[9px] font-black px-2.5 py-0.5 rounded-full border border-spotify-green/20 uppercase tracking-widest">
                    Creator Account
                  </span>
                  <h1 className="text-xl md:text-2xl font-black text-white tracking-tighter leading-tight mt-1.5">
                    Welcome back, {dbUser.artistProfile?.artistName}
                  </h1>
                  <p className="text-xs text-spotify-text-muted leading-relaxed font-semibold">
                    Account Email: <span className="text-spotify-text-highlight">{dbUser.email}</span>
                  </p>
                </div>
              </div>

              {/* Subscription details card */}
              <div className="bg-spotify-mid-dark/60 border border-spotify-border/40 p-4 rounded-xl shrink-0 w-full md:w-auto flex flex-row md:flex-col justify-between items-center md:items-start gap-4">
                <div>
                  <span className="text-[9px] font-extrabold text-spotify-text-muted uppercase tracking-widest block">Subscription Tier</span>
                  <span className="text-xs font-black text-spotify-green uppercase tracking-wide mt-1 block">
                    {dbUser.tier} Plan
                  </span>
                </div>
                <Link
                  to="/pricing"
                  className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-4.5 py-2 rounded-full transition-all duration-200 text-[10px] uppercase tracking-wider hover:scale-105 active:scale-95 text-center shadow-spotify-medium shrink-0"
                >
                  Manage Plan
                </Link>
              </div>
            </div>

            {/* Playlist Manager Section */}
            <PlaylistManager />

            {/* Artist Section (Tracks list and uploads manager) */}
            {activeProfile ? (
              <div className="space-y-6 mt-2">
                {/* Workspace Switcher */}
                {profiles.length > 1 && (
                  <div className="flex items-center justify-between gap-3 bg-spotify-surface border border-spotify-border/40 p-4 rounded-xl shadow-spotify-medium">
                    <span className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest">
                      Active Workspace
                    </span>
                    <div className="relative">
                      <select
                        value={activeProfile.id}
                        onChange={(e) => {
                          const selected = profiles.find((p) => p.id === e.target.value);
                          if (selected) setActiveProfile(selected);
                        }}
                        className="bg-spotify-mid-dark border border-spotify-border/80 rounded-full px-4 py-2 pr-8 text-xs text-white font-extrabold uppercase tracking-wider focus:outline-none focus:ring-1 focus:ring-spotify-green appearance-none cursor-pointer"
                      >
                        {profiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.artistName} {dbUser.artistProfile?.id === p.id ? "(Owner)" : "(Manager)"}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-spotify-text-muted pointer-events-none">
                        <CaretDown size={12} weight="bold" />
                      </span>
                    </div>
                  </div>
                )}

                {/* Mode Indicator Banner */}
                <div className="p-4 bg-spotify-green/10 rounded-xl border border-spotify-green/20 text-spotify-green font-extrabold text-xs uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck size={16} weight="fill" />
                  <span>
                    {isOwner ? "Artist Owner Mode" : "Manager Mode"} Active: Managing tracks for "{activeProfile.artistName}"
                  </span>
                </div>

                {/* Collapsible Accordions for Edit Profile and Followers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Followers Accordion */}
                  <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
                    <button
                      onClick={() => setShowFollowers(!showFollowers)}
                      type="button"
                      className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Users size={16} weight="bold" />
                        <span>Followers ({followersCount})</span>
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
                          <div className="p-4">
                            <FollowerList
                              artistId={activeProfile.id}
                              onFollowersCountUpdate={setFollowersCount}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Edit Profile Form Accordion */}
                  <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
                    <button
                      onClick={() => setShowEditForm(!showEditForm)}
                      type="button"
                      className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Pencil size={16} weight="bold" />
                        <span>Edit Profile</span>
                      </span>
                      <span>
                        {showEditForm ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {showEditForm && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 20 }}
                          className="overflow-hidden border-t border-spotify-border/40 bg-spotify-surface"
                        >
                          <div className="p-4">
                            <ArtistEditForm
                              key={`${activeProfile.artistName}-${activeProfile.bio}`}
                              artistProfile={activeProfile}
                              onUpdateSuccess={refreshUser}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Collapsible Accordion for Album Studio */}
                <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
                  <button
                    onClick={() => setShowAlbums(!showAlbums)}
                    type="button"
                    className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Disc size={16} weight="bold" />
                      <span>Manage Albums Studio</span>
                    </span>
                    <span>
                      {showAlbums ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {showAlbums && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="overflow-hidden border-t border-spotify-border/40 bg-spotify-surface"
                      >
                        <div className="p-4">
                          <AlbumManager artistProfile={activeProfile} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Collapsible Accordion for Manager Delegation (Only visible for Owner) */}
                {isOwner && (
                  <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
                    <button
                      onClick={() => setShowDelegation(!showDelegation)}
                      type="button"
                      className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <UserGear size={16} weight="bold" />
                        <span>Artist Manager Delegation</span>
                      </span>
                      <span>
                        {showDelegation ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {showDelegation && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 20 }}
                          className="overflow-hidden border-t border-spotify-border/40 bg-spotify-surface"
                        >
                          <div className="p-4">
                            <ManagerDelegation artistProfile={activeProfile} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <TrackManager
                  artistProfile={activeProfile}
                  onPlayTrack={handlePlayTrack}
                  currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
                />
              </div>
            ) : (
              <div className="bg-yellow-500/10 border border-yellow-500/20 p-6 rounded-xl text-yellow-400">
                <h3 className="font-extrabold text-sm uppercase tracking-wider mb-2">No Artist Profile Found</h3>
                <p className="text-sm font-medium leading-relaxed">
                  To upload and manage audio tracks, you first need to create an artist profile. Use the "Create Artist" button above to get started.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
