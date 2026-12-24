import { createContext, useContext } from "react";
import type { Track } from "../types/track";

export interface AudioQuality {
  index: number; // -1 for Auto, or 0, 1, 2 for specific bitrate levels
  bitrate: number;
  label: string;
}

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  audioQualities: AudioQuality[];
  currentQualityIndex: number;
  playTrack: (track: Track) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  setIsMuted: (muted: boolean) => void;
  setAudioQuality: (qualityIndex: number) => void;
  clearTrack: () => void;
}

export const PlayerContext = createContext<PlayerContextType | undefined>(
  undefined,
);

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
}
