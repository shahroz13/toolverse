"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Monitor, Square, Download, AlertCircle, Loader2, Video, Clock } from "lucide-react";

type RecordingState = "idle" | "selecting" | "recording" | "stopped";

export function ScreenRecorder() {
  const [state, setState] = useState<RecordingState>("idle");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("screen-recording.webm");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const formatDuration = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const startRecording = async () => {
    setError(null);
    setState("selecting");

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "monitor" },
        audio: false,
      });

      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
        ? "video/webm;codecs=vp8"
        : "video/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedBlob(blob);
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(url);
        setFileName(`screen-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.webm`);
        setState("stopped");
        cleanup();
      };

      // Handle user stopping share via browser UI
      stream.getVideoTracks()[0].onended = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      };

      recorder.start(1000);
      setState("recording");
      startTimeRef.current = Date.now();
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    } catch (err) {
      cleanup();
      if (err instanceof Error && err.name === "NotAllowedError") {
        setError("Screen sharing was cancelled or permission was denied.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to start recording.");
      }
      setState("idle");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDownload = () => {
    if (!recordedUrl || !recordedBlob) return;
    const a = document.createElement("a");
    a.href = recordedUrl;
    a.download = fileName;
    a.click();
  };

  const handleReset = () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedBlob(null);
    setRecordedUrl(null);
    setDuration(0);
    setState("idle");
    setError(null);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Recording State */}
      {state === "idle" && !recordedUrl && (
        <div className="text-center py-8 space-y-6">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Monitor className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">Screen Recorder</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Record your screen, window, or browser tab. Everything is processed locally — no data leaves your browser.
            </p>
          </div>
          <Button size="lg" onClick={startRecording} className="gap-2">
            <Video className="w-5 h-5" />
            Start Recording
          </Button>
        </div>
      )}

      {/* Selecting State */}
      {state === "selecting" && (
        <div className="text-center py-8 space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Select a screen, window, or tab to share...</p>
        </div>
      )}

      {/* Recording State */}
      {state === "recording" && (
        <Card className="border-red-200 dark:border-red-900">
          <CardContent className="p-6">
            <div className="text-center space-y-6">
              <div className="flex items-center justify-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                <span className="text-lg font-semibold text-red-500">Recording</span>
              </div>

              <div className="text-6xl font-bold font-mono">
                {formatDuration(duration)}
              </div>

              <Button size="lg" variant="destructive" onClick={stopRecording} className="gap-2">
                <Square className="w-5 h-5" />
                Stop Recording
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stopped / Result */}
      {state === "stopped" && recordedUrl && (
        <div className="space-y-6">
          <Card className="border-green-200 dark:border-green-900">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="font-semibold text-green-600 dark:text-green-400">Recording Complete</span>
                </div>

                <div className="text-4xl font-bold font-mono">
                  {formatDuration(duration)}
                </div>

                <div className="flex justify-center gap-3">
                  <Badge variant="secondary">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDuration(duration)}
                  </Badge>
                  {recordedBlob && (
                    <Badge variant="secondary">
                      {formatFileSize(recordedBlob.size)}
                    </Badge>
                  )}
                  <Badge variant="secondary">WebM</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Video Preview */}
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-2">Preview:</p>
              <video
                src={recordedUrl}
                controls
                className="w-full rounded-md bg-black"
                style={{ maxHeight: "400px" }}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={handleDownload} className="gap-2">
              <Download className="w-4 h-4" />
              Download Video
            </Button>
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <Video className="w-4 h-4" />
              New Recording
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <Card className="border-red-200 dark:border-red-900">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-500">Recording Error</p>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info */}
      {state === "idle" && !recordedUrl && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-medium mb-2">How to use:</h4>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Click &quot;Start Recording&quot; to begin</li>
              <li>Your browser will ask you to select a screen, window, or tab to share</li>
              <li>Click &quot;Stop Recording&quot; when done, or stop sharing from your browser</li>
              <li>Preview and download your recording as a WebM video file</li>
            </ol>
            <Separator className="my-3" />
            <p className="text-xs text-muted-foreground">
              All recording happens locally in your browser. No data is sent to any server. WebM format is supported by most video players and can be converted to MP4 using free tools.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
