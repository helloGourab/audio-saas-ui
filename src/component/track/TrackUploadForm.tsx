import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import type { ArtistProfile } from "../../types/track";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { UploadSimple, FileAudio } from "@phosphor-icons/react";

interface TrackUploadFormProps {
  uploading: boolean;
  setBusy: (value: boolean) => void;
  artistProfile: ArtistProfile;
  onUploadSuccess: () => void;
}

export default function TrackUploadForm({
  uploading,
  setBusy,
  artistProfile,
  onUploadSuccess,
}: TrackUploadFormProps) {
  const { getAccessTokenSilently } = useAuth0();

  // Upload Form State
  const [title, setTitle] = useState("");
  const [trackNumber, setTrackNumber] = useState<number | "">("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);

  const [uploadStatus, setUploadStatus] = useState("");

  const [drag, setDrag] = useState(false);
  function select(file?: File) {
    if (!file) return;
    if (
      !/\.(mp3|wav|flac|ogg|m4a|mp4)$/i.test(file.name) &&
      ![
        "audio/mpeg",
        "audio/wav",
        "audio/flac",
        "audio/ogg",
        "audio/mp4",
      ].includes(file.type)
    ) {
      setAudioFile(null);
      setUploadStatus("Choose an MP3, WAV, FLAC, OGG or M4A audio file.");
      return;
    }
    setUploadStatus("");
    setDurationSeconds(0);
    setAudioFile(file);
    if (!title || title === audioFile?.name.replace(/\.[^/.]+$/, ""))
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
  }
  useEffect(() => {
    if (!audioFile) return;
    const url = URL.createObjectURL(audioFile);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && Math.round(audio.duration) > 0)
        setDurationSeconds(Math.round(audio.duration));
      else
        setUploadStatus("Unable to read audio duration. Choose another file.");
    };
    audio.onerror = () =>
      setUploadStatus("Unable to read audio. Choose another file.");
    return () => {
      audio.onerror = null;
      audio.onloadedmetadata = null;
      URL.revokeObjectURL(url);
    };
  }, [audioFile]);
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile || !durationSeconds || uploading) {
      alert("Please select an audio file first.");
      return;
    }

    setBusy(true);

    setUploadStatus("Requesting upload URL...");

    try {
      const baseUrl = getApiBaseUrl();

      // 1. Get presigned URL from API
      const presignResponse = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/track/upload-url`,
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
        },
      );

      if (!presignResponse.ok) {
        const errData = await presignResponse.json();
        throw new Error(errData.error || "Failed to generate upload URL");
      }

      const { url: uploadUrl, key: s3Key } = await presignResponse.json();
      setUploadStatus("Uploading audio…");

      // 2. Put file to S3 directly
      const s3UploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": audioFile.type,
        },
        body: audioFile,
      });

      if (!s3UploadResponse.ok) {
        throw new Error("Audio upload failed. Please try again.");
      }

      setUploadStatus("Creating track record...");

      // 3. Register track with backend
      const createResponse = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/track`,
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
        },
      );

      if (!createResponse.ok) {
        const errData = await createResponse.json();
        throw new Error(errData.error || "Failed to create track metadata");
      }

      setUploadStatus("Track uploaded. Your audio is now processing.");
      setTitle("");
      setTrackNumber("");
      setAudioFile(null);
      onUploadSuccess();
    } catch (error: unknown) {
      setUploadStatus(`Error: ${getErrorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  };

  const formatDuration = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <form onSubmit={handleUploadSubmit}>
      <fieldset disabled={uploading}>
        <label
          className="drop"
          data-drag={drag}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            if (!uploading) select(e.dataTransfer.files[0]);
          }}
        >
          <input
            type="file"
            aria-label="Audio file"
            accept="audio/mpeg,audio/wav,audio/flac,audio/ogg,audio/mp4"
            onChange={(e) => {
              select(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {audioFile ? (
            <>
              <FileAudio size={32} />
              {audioFile.name}
              <small>
                {(audioFile.size / 1048576).toFixed(2)} MB ·{" "}
                {formatDuration(durationSeconds)}
              </small>
            </>
          ) : (
            <>
              <UploadSimple size={32} />
              Drop audio here or browse<small>MP3, WAV, FLAC, OGG or M4A</small>
            </>
          )}
        </label>
        <label>
          Track title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Track number (optional)
          <input
            type="number"
            value={trackNumber}
            onChange={(e) =>
              setTrackNumber(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </label>
      </fieldset>
      <div role="status">{uploadStatus}</div>
      <button
        type="submit"
        disabled={uploading || !audioFile || !durationSeconds}
      >
        {uploading ? "Uploading…" : "Upload track"}
      </button>
    </form>
  );
}
