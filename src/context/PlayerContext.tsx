import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import Hls from "hls.js";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { Track } from "../types/track";

interface PlayerContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playTrack: (track: Track) => void;
  pauseTrack: () => void;
  resumeTrack: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  setIsMuted: (muted: boolean) => void;
  clearTrack: () => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const audioRef = useRef<HTMLAudioElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);

  // Play tracking references
  const playStartRef = useRef<number | null>(null);
  const totalPlayedSecondsRef = useRef<number>(0);
  const currentTrackIdRef = useRef<string | null>(null);

  const recordCurrentSession = () => {
    if (playStartRef.current !== null) {
      const elapsed = (Date.now() - playStartRef.current) / 1000;
      totalPlayedSecondsRef.current += elapsed;
      playStartRef.current = null;
    }
  };

  const sendPlayTracking = async (trackIdToLog: string | null) => {
    const playSeconds = Math.round(totalPlayedSecondsRef.current);
    if (playSeconds <= 0 || !trackIdToLog || !isAuthenticated) {
      totalPlayedSecondsRef.current = 0;
      return;
    }

    // Reset accumulator to avoid duplicate logs
    totalPlayedSecondsRef.current = 0;

    try {
      const baseUrl = getApiBaseUrl();
      await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/${trackIdToLog}/play`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            durationPlayedSeconds: playSeconds,
          }),
        }
      );
      console.log(`Logged global play metric: ${playSeconds}s for ${trackIdToLog}`);
    } catch (error: unknown) {
      console.error("Failed to log global play metric:", getErrorMessage(error));
    }
  };

  // 1. Sync volume to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // 2. Handle audio tag event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => {
      setIsPlaying(true);
      playStartRef.current = Date.now();
    };

    const handlePause = () => {
      setIsPlaying(false);
      recordCurrentSession();
      sendPlayTracking(currentTrackIdRef.current);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      recordCurrentSession();
      sendPlayTracking(currentTrackIdRef.current);
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isAuthenticated]);

  // 3. Handle track loading side-effects
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Record session for previous track before changing
    recordCurrentSession();
    const oldTrackId = currentTrackIdRef.current;
    if (oldTrackId) {
      sendPlayTracking(oldTrackId);
    }

    // Update track ref
    currentTrackIdRef.current = currentTrack?.id || null;

    if (!currentTrack) {
      audio.src = "";
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    // Clean up Hls
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const src = currentTrack.audioUrl;

    if (Hls.isSupported() && src.endsWith(".m3u8")) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(audio);
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        audio
          .play()
          .catch((err) => console.log("HLS autoplay prevented:", err));
      });
    } else {
      audio.src = src;
      audio
        .play()
        .catch((err) => console.log("Native autoplay prevented:", err));
    }
  }, [currentTrack]);

  // Player control actions
  const playTrack = (track: Track) => {
    let audioUrl = track.audioUrl;
    if (!audioUrl || !audioUrl.startsWith("http")) {
      const bucketName = "audio-processing-788125169240";
      const region = "ap-south-1";
      audioUrl = `https://${bucketName}.s3.${region}.amazonaws.com/processed-tracks/${track.id}/master.m3u8`;
    }

    if (currentTrack?.id === track.id) {
      resumeTrack();
      return;
    }

    setCurrentTrack({
      ...track,
      audioUrl,
    });
  };

  const pauseTrack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const resumeTrack = () => {
    if (audioRef.current && currentTrack) {
      audioRef.current.play().catch((err) => console.error("Resume failed:", err));
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseTrack();
    } else {
      resumeTrack();
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const clearTrack = () => {
    setCurrentTrack(null);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        playTrack,
        pauseTrack,
        resumeTrack,
        togglePlay,
        seek,
        setVolume,
        setIsMuted,
        clearTrack,
      }}
    >
      {children}
      <audio ref={audioRef} style={{ display: "none" }} />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
}
