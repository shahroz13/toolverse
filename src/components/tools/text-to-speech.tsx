"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Volume2,
  Pause,
  Square,
  Play,
  RotateCcw,
} from "lucide-react";

export function TextToSpeech() {
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const voicesLoadedRef = useRef(false);

  const loadVoices = useCallback(() => {
    const availableVoices = window.speechSynthesis.getVoices();
    if (availableVoices.length > 0 && !voicesLoadedRef.current) {
      voicesLoadedRef.current = true;
      setVoices(availableVoices);
      const defaultVoice = availableVoices.find((v) => v.default);
      setSelectedVoice(defaultVoice?.name || availableVoices[0].name);
    }
  }, []);

  useEffect(() => {
    window.speechSynthesis.onvoiceschanged = loadVoices;
    // Voices may already be loaded; schedule a check asynchronously
    // to avoid calling setState synchronously within the effect body.
    const timer = setTimeout(loadVoices, 0);
    return () => {
      clearTimeout(timer);
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [loadVoices]);

  const handlePlay = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleReset = () => {
    handleStop();
    setText("");
    setRate(1);
    setPitch(1);
  };

  const charCount = text.length;
  const estimatedTime = text.trim()
    ? Math.ceil((text.trim().split(/\s+/).length / 130) * (1 / rate) * 60)
    : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="tts-text">Text to Speak</Label>
        <Textarea
          id="tts-text"
          placeholder="Enter the text you want to convert to speech..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[180px] text-base resize-y"
        />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{charCount} characters</span>
          <span>·</span>
          <span>{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
          {estimatedTime > 0 && (
            <>
              <span>·</span>
              <span>~{estimatedTime}s estimated</span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label>Voice</Label>
          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select voice" />
            </SelectTrigger>
            <SelectContent>
              {voices.map((voice) => (
                <SelectItem key={voice.name} value={voice.name}>
                  {voice.name}{" "}
                  <span className="text-muted-foreground text-xs">
                    ({voice.lang})
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {voices.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Loading voices... If none appear, your browser may not support
              Speech Synthesis.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Speed (Rate)</Label>
              <Badge variant="secondary" className="text-xs">
                {rate.toFixed(1)}x
              </Badge>
            </div>
            <Slider
              value={[rate]}
              onValueChange={(v) => setRate(v[0])}
              min={0.5}
              max={2}
              step={0.1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.5x</span>
              <span>1x</span>
              <span>2x</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Pitch</Label>
              <Badge variant="secondary" className="text-xs">
                {pitch.toFixed(1)}
              </Badge>
            </div>
            <Slider
              value={[pitch]}
              onValueChange={(v) => setPitch(v[0])}
              min={0.5}
              max={2}
              step={0.1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.5</span>
              <span>1.0</span>
              <span>2.0</span>
            </div>
          </div>
        </div>
      </div>

      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={handlePlay}
              disabled={!text.trim() || isPlaying}
              size="lg"
              className="gap-2"
            >
              {isPaused ? (
                <>
                  <Play className="size-4" /> Resume
                </>
              ) : (
                <>
                  <Volume2 className="size-4" /> Play
                </>
              )}
            </Button>
            <Button
              onClick={handlePause}
              disabled={!isPlaying}
              variant="outline"
              size="lg"
              className="gap-2"
            >
              <Pause className="size-4" /> Pause
            </Button>
            <Button
              onClick={handleStop}
              disabled={!isPlaying && !isPaused}
              variant="outline"
              size="lg"
              className="gap-2"
            >
              <Square className="size-4" /> Stop
            </Button>
            <Button
              onClick={handleReset}
              variant="ghost"
              size="lg"
              className="gap-2"
            >
              <RotateCcw className="size-4" /> Reset
            </Button>

            <div className="ml-auto flex items-center gap-2">
              {isPlaying && (
                <Badge variant="default" className="gap-1 animate-pulse">
                  <Volume2 className="size-3" /> Speaking...
                </Badge>
              )}
              {isPaused && (
                <Badge variant="secondary" className="gap-1">
                  <Pause className="size-3" /> Paused
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
