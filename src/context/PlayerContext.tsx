import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import Hls from "hls.js";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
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

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

// Helper to reliably check for .m3u8 even if presigned query params exist
const isHlsUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.pathname.endsWith(".m3u8");
  } catch {
    return url.includes(".m3u8");
  }
};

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

  // Audio Quality state for Adaptive Bitrate (ABR)
  const [audioQualities, setAudioQualities] = useState<AudioQuality[]>([]);
  const [currentQualityIndex, setCurrentQualityIndex] = useState<number>(-1); // -1 = Auto ABR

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
        `${baseUrl}/track/${trackIdToLog}/play`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            durationPlayedSeconds: playSeconds,
          }),
        },
      );
      console.log(
        `Logged global play metric: ${playSeconds}s for ${trackIdToLog}`,
      );
    } catch (error: unknown) {
      console.error(
        "Failed to log global play metric:",
        getErrorMessage(error),
      );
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

  // 3. Handle track loading side-effects and HLS Adaptive Bitrate engine setup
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

    // Reset quality levels
    setAudioQualities([]);
    setCurrentQualityIndex(-1);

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

    // Clean up active HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const src = currentTrack.audioUrl;
    const isHls = isHlsUrl(src);

    if (isHls && Hls.isSupported()) {
      // Initialize Hls.js with optimal Audio-only buffering config
      const hls = new Hls({
        maxBufferLength: 30, // 30 seconds buffer
        maxMaxBufferLength: 60,
        enableWorker: true,
      });

      hls.loadSource(src);
      hls.attachMedia(audio);
      hlsRef.current = hls;

      // Extract quality levels once master manifest is parsed
      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        const levels: AudioQuality[] = data.levels.map((level, index) => ({
          index,
          bitrate: level.bitrate,
          label: `${Math.round(level.bitrate / 1000)} kbps`,
        }));
        setAudioQualities(levels);

        audio
          .play()
          .catch((err) => console.log("HLS autoplay prevented:", err));
      });

      // Handle stream errors gracefully
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;

        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            if (
              data.details === Hls.ErrorDetails.MANIFEST_LOAD_ERROR ||
              data.details === Hls.ErrorDetails.MANIFEST_LOAD_TIMEOUT ||
              data.details === Hls.ErrorDetails.LEVEL_LOAD_ERROR
            ) {
              // URL is wrong/unreachable (e.g. 403/404) — retrying won't fix this
              console.error(
                "HLS manifest/level unreachable, not retrying:",
                data,
              );
              hls.destroy();
              hlsRef.current = null;
            } else {
              console.warn("HLS fatal network error, attempting recovery...");
              hls.startLoad();
            }
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            console.warn("HLS fatal media error, recovering...");
            hls.recoverMediaError();
            break;
          default:
            console.error("Unrecoverable HLS error:", data);
            hls.destroy();
            hlsRef.current = null;
            break;
        }
      });
    } else if (isHls && audio.canPlayType("application/vnd.apple.mpegurl")) {
      // Native Safari HLS support
      audio.src = src;
      audio
        .play()
        .catch((err) => console.log("Safari native autoplay prevented:", err));
    } else {
      // Fallback for standard audio files (MP3/WAV/AAC)
      audio.src = src;
      audio
        .play()
        .catch((err) => console.log("Native audio autoplay prevented:", err));
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentTrack]);

  // Dynamic Audio Quality Selector (-1 = Auto ABR, 0/1/2 = Fixed Rung)
  const setAudioQuality = (qualityIndex: number) => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = qualityIndex; // -1 enables automatic ABR switching
    setCurrentQualityIndex(qualityIndex);
  };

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
      audioRef.current
        .play()
        .catch((err) => console.error("Resume failed:", err));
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
        audioQualities,
        currentQualityIndex,
        playTrack,
        pauseTrack,
        resumeTrack,
        togglePlay,
        seek,
        setVolume,
        setIsMuted,
        setAudioQuality,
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
