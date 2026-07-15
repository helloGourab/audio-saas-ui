import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Globe, MicrophoneStage, MusicNotes } from "@phosphor-icons/react";
import ArtistSearch from "./dashboard/ArtistSearch";
import PlaylistSearch from "./dashboard/PlaylistSearch";
import GlobalSearch from "./dashboard/GlobalSearch";
import Navbar from "./Navbar";
import type { Track } from "../types/track";
import { usePlayer } from "../context/PlayerContext";

type Tab = "global" | "artists" | "playlists";

export default function Explore() {
  const [activeTab, setActiveTab] = useState<Tab>("global");
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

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
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui selection:bg-spotify-green/30 selection:text-white">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 pt-4 space-y-6">
        {/* Tab Toggle Navigation */}
        <div className="flex gap-2.5 pb-2 border-b border-spotify-border/40 mb-6 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("global")}
            className={`${
              activeTab === "global"
                ? "bg-white text-black font-extrabold"
                : "bg-spotify-mid-dark text-spotify-text-muted hover:text-white font-bold hover:scale-[1.02]"
            } px-5 py-2.5 rounded-full transition-all duration-200 text-xs flex items-center gap-2 uppercase tracking-widest cursor-pointer active:scale-97 shadow-spotify-medium`}
          >
            <Globe size={14} weight={activeTab === "global" ? "fill" : "bold"} />
            <span>Global Search</span>
          </button>

          <button
            onClick={() => setActiveTab("artists")}
            className={`${
              activeTab === "artists"
                ? "bg-white text-black font-extrabold"
                : "bg-spotify-mid-dark text-spotify-text-muted hover:text-white font-bold hover:scale-[1.02]"
            } px-5 py-2.5 rounded-full transition-all duration-200 text-xs flex items-center gap-2 uppercase tracking-widest cursor-pointer active:scale-97 shadow-spotify-medium`}
          >
            <MicrophoneStage size={14} weight={activeTab === "artists" ? "fill" : "bold"} />
            <span>Search Artists</span>
          </button>

          <button
            onClick={() => setActiveTab("playlists")}
            className={`${
              activeTab === "playlists"
                ? "bg-white text-black font-extrabold"
                : "bg-spotify-mid-dark text-spotify-text-muted hover:text-white font-bold hover:scale-[1.02]"
            } px-5 py-2.5 rounded-full transition-all duration-200 text-xs flex items-center gap-2 uppercase tracking-widest cursor-pointer active:scale-97 shadow-spotify-medium`}
          >
            <MusicNotes size={14} weight={activeTab === "playlists" ? "fill" : "bold"} />
            <span>Discover Playlists</span>
          </button>
        </div>

        {/* Main Content Area with Page Stagger Animations */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="focus:outline-none"
          >
            {activeTab === "global" ? (
              <GlobalSearch
                currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
                onPlayTrack={handlePlayTrack}
              />
            ) : activeTab === "artists" ? (
              <ArtistSearch
                currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
                onPlayTrack={handlePlayTrack}
              />
            ) : (
              <PlaylistSearch />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
