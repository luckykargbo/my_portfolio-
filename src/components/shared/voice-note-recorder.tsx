"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { Mic, Square, Trash2, Volume2 } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";

const MAX_RECORDING_SECONDS = 60;

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface VoiceNoteRecorderProps {
  value: string;
  onChange: (url: string) => void;
  compact?: boolean;
}

function RecorderInner({
  value,
  onChange,
  compact,
  uploadAudioBlob,
}: VoiceNoteRecorderProps & {
  uploadAudioBlob?: (blob: Blob, mimeType: string) => Promise<string>;
}) {
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTracks = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, []);

  const stopRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      rec.stop();
    }
    setRecording(false);
    stopTracks();
  };

  const startRecording = async () => {
    setError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime =
        typeof MediaRecorder.isTypeSupported === "function" &&
        MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : typeof MediaRecorder.isTypeSupported === "function" &&
              MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopTracks();
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size === 0) {
          setError("No audio captured. Please try recording again.");
          return;
        }
        if (blob.size > 5 * 1024 * 1024) {
          setError("Voice note exceeds 5 MB limit. Keep it under 60 seconds.");
          return;
        }

        if (uploadAudioBlob) {
          setUploading(true);
          try {
            const hostedUrl = await uploadAudioBlob(blob, mimeType);
            onChange(hostedUrl);
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Could not save voice note. Please retry."
            );
          } finally {
            setUploading(false);
          }
        } else {
          const localUrl = URL.createObjectURL(blob);
          onChange(localUrl);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setRecording(true);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch {
      stopTracks();
      setError("Microphone permission denied. Allow mic access to record a voice note.");
    }
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-line bg-surface/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink">
          <Volume2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Voice Message (Optional · Up to 60s)
        </div>

        <div className="flex items-center gap-2">
          {recording ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-500">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                REC {formatTimer(seconds)}
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={stopRecording}
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                Stop
              </Button>
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={uploading}
              onClick={startRecording}
            >
              <Mic className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {uploading
                ? "Saving Voice..."
                : value
                  ? "Re-record Voice"
                  : "Record Voice Note"}
            </Button>
          )}
        </div>
      </div>

      {!compact && !value && !recording ? (
        <p className="text-[11px] text-muted">
          Record a personal Christmas, Birthday, or holiday voice greeting — recipients can play it inside the unwrapped gift box or storybook.
        </p>
      ) : null}

      {error ? <p className="text-xs font-medium text-red-500">{error}</p> : null}

      {value ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-canvas p-2">
          <audio controls src={value} className="h-9 flex-1 min-w-[200px]" />
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-red-500"
            onClick={() => onChange("")}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function ConnectedVoiceNoteRecorder(props: VoiceNoteRecorderProps) {
  const generateUploadUrl = useMutation(api.invitations.generateVoiceUploadUrl);
  const resolveVoiceUrl = useMutation(api.invitations.resolveVoiceUploadUrl);

  const uploadAudioBlob = async (blob: Blob, mimeType: string) => {
    const uploadUrl = await generateUploadUrl({});
    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": mimeType || "audio/webm" },
      body: blob,
    });
    if (!res.ok) {
      throw new Error("Voice upload failed. Please try again.");
    }
    const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
    const { url } = await resolveVoiceUrl({ storageId });
    return url;
  };

  return <RecorderInner {...props} uploadAudioBlob={uploadAudioBlob} />;
}

/**
 * Browser voice recorder that saves audio clips directly to Convex Storage
 * so recipients can listen inside shared gift boxes, storybooks, and tickets.
 */
export function VoiceNoteRecorder(props: VoiceNoteRecorderProps) {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedVoiceNoteRecorder {...props} />;
  }
  return <RecorderInner {...props} />;
}
