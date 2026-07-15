import React, { useState, useRef } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import type { ArtistProfile } from "../../types/track";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { UploadSimple, FileAudio } from "@phosphor-icons/react";

interface TrackUploadFormProps {
  artistProfile: ArtistProfile;
  onUploadSuccess: () => void;
}

export default function TrackUploadForm({
  artistProfile,
  onUploadSuccess,
}: TrackUploadFormProps) {
  const { getAccessTokenSilently } = useAuth0();

  // Upload Form State
  const [title, setTitle] = useState("");
  const [trackNumber, setTrackNumber] = useState<number | "">("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to read file and calculate duration
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAudioFile(file);
    if (!title) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setTitle(nameWithoutExt);
    }

    const objectUrl = URL.createObjectURL(file);
    const audio = new Audio(objectUrl);
    audio.addEventListener("loadedmetadata", () => {
      setDurationSeconds(Math.round(audio.duration));
      URL.revokeObjectURL(objectUrl);
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      alert("Please select an audio file first.");
      return;
    }

    setUploading(true);
    setUploadStatus("Requesting upload URL...");

    try {
      const baseUrl = getApiBaseUrl();

      // 1. Get presigned URL from API
      const presignResponse = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/upload-url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            artistId: artistProfile.id,
            fileName: audioFile.name,
            contentType: audioFile.type,
            fileSize: audioFile.size,
          }),
        }
      );

      if (!presignResponse.ok) {
        const errData = await presignResponse.json();
        throw new Error(errData.error || "Failed to generate upload URL");
      }

      const { url: uploadUrl, key: s3Key } = await presignResponse.json();
      setUploadStatus("Uploading file to S3 storage...");

      // 2. Put file to S3 directly
      const s3UploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": audioFile.type,
        },
        body: audioFile,
      });

      if (!s3UploadResponse.ok) {
        throw new Error("Failed to upload file to S3 destination bucket");
      }

      setUploadStatus("Creating track record...");

      // 3. Register track with backend
      const createResponse = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            artistId: artistProfile.id,
            title,
            trackNumber: trackNumber ? Number(trackNumber) : undefined,
            durationSeconds,
            audioUrl: s3Key, // Pass the S3 Key here as required by backend transcode worker
          }),
        }
      );

      if (!createResponse.ok) {
        const errData = await createResponse.json();
        throw new Error(errData.error || "Failed to create track metadata");
      }

      setUploadStatus("Track submitted! Transcoding HLS queue has started.");
      setTitle("");
      setTrackNumber("");
      setAudioFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      setTimeout(() => {
        setUploadStatus("");
        onUploadSuccess();
      }, 3000);
    } catch (error: unknown) {
      setUploadStatus(`Error: ${getErrorMessage(error)}`);
    } finally {
      setUploading(false);
    }
  };

  const formatDuration = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy font-spotify-ui select-none">
      <h2 className="text-xs font-extrabold mb-4 text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-spotify-border/40">
        <UploadSimple size={16} weight="bold" className="text-spotify-green" />
        <span>Upload New Track</span>
      </h2>
      <form onSubmit={handleUploadSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
              Track Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Track Title"
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
              Track Number (Optional)
            </label>
            <input
              type="number"
              value={trackNumber}
              onChange={(e) =>
                setTrackNumber(e.target.value === "" ? "" : Number(e.target.value))
              }
              placeholder="e.g. 1"
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
            Audio File
          </label>
          <div className="flex flex-col bg-spotify-mid-dark/50 border border-spotify-border/40 p-4 rounded-xl items-center justify-center gap-3">
            <input
              type="file"
              required
              ref={fileInputRef}
              accept="audio/mpeg,audio/wav,audio/flac,audio/ogg,audio/mp4"
              onChange={handleFileChange}
              className="w-full text-xs text-spotify-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-white file:text-black hover:file:bg-spotify-text-highlight cursor-pointer file:uppercase file:tracking-wider"
            />
            {audioFile && (
              <p className="text-[11px] text-spotify-green font-bold font-mono flex items-center gap-1 mt-1">
                <FileAudio size={14} />
                <span>Detected Duration: {formatDuration(durationSeconds)}</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading || !audioFile}
          className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black disabled:opacity-40 hover:scale-[1.01] active:scale-99 shadow-spotify-medium cursor-pointer"
        >
          {uploading ? "Processing Upload..." : "Upload & Create Track"}
        </button>
      </form>

      {uploadStatus && (
        <div className="mt-4 p-3.5 bg-spotify-mid-dark border border-spotify-border/40 rounded-xl text-xs text-spotify-green font-bold uppercase tracking-wider text-center animate-pulse">
          {uploadStatus}
        </div>
      )}
    </div>
  );
}
