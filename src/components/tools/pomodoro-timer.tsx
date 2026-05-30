"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Play, Pause, RotateCcw, Settings, Coffee, Brain, Sun, Volume2, VolumeX } from "lucide-react";

type PomodoroMode = "work" | "shortBreak" | "longBreak";

const MODE_CONFIG = {
  work: { label: "Focus Time", icon: Brain, color: "text-red-500", bg: "bg-red-500", bgLight: "bg-red-500/10" },
  shortBreak: { label: "Short Break", icon: Coffee, color: "text-green-500", bg: "bg-green-500", bgLight: "bg-green-500/10" },
  longBreak: { label: "Long Break", icon: Sun, color: "text-blue-500", bg: "bg-blue-500", bgLight: "bg-blue-500/10" },
};

function playBeep() {
  try {
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.frequency.value = 800;
    oscillator.type = "sine";
    gainNode.gain.value = 0.3;
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
    oscillator.stop(audioCtx.currentTime + 0.8);
    // Second beep
    setTimeout(() => {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.frequency.value = 1000;
      osc2.type = "sine";
      gain2.gain.value = 0.3;
      osc2.start();
      gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1);
      osc2.stop(audioCtx.currentTime + 1);
    }, 300);
  } catch {
    // Audio not supported
  }
}

export function PomodoroTimer() {
  const [durations, setDurations] = useState({ work: 25, shortBreak: 5, longBreak: 15 });
  const [mode, setMode] = useState<PomodoroMode>("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const switchMode = useCallback((newMode: PomodoroMode) => {
    setMode(newMode);
    setTimeLeft(durations[newMode] * 60);
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [durations]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (soundEnabled) playBeep();
            if (mode === "work") {
              setSessions((s) => s + 1);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, soundEnabled]);

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(durations[mode] * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleStartPause = () => {
    setIsRunning((prev) => !prev);
  };

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const totalTime = durations[mode] * 60;
  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
  const config = MODE_CONFIG[mode];
  const ModeIcon = config.icon;

  // Circle parameters
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex justify-center gap-2">
        {(Object.keys(MODE_CONFIG) as PomodoroMode[]).map((m) => {
          const cfg = MODE_CONFIG[m];
          const Icon = cfg.icon;
          return (
            <Button
              key={m}
              variant={mode === m ? "default" : "outline"}
              size="sm"
              onClick={() => switchMode(m)}
              className="gap-2"
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{cfg.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Timer Display */}
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-64 h-64">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r={radius} fill="none" stroke="currentColor" className="text-muted/30" strokeWidth="8" />
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              className={config.color}
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: "stroke-dashoffset 0.5s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <ModeIcon className={`w-6 h-6 ${config.color} mb-2`} />
            <span className="text-5xl font-bold font-mono">{formatTime(timeLeft)}</span>
            <span className="text-sm text-muted-foreground mt-1">{config.label}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button size="lg" onClick={handleStartPause} className="w-32">
            {isRunning ? <Pause className="w-5 h-5 mr-2" /> : <Play className="w-5 h-5 mr-2" />}
            {isRunning ? "Pause" : "Start"}
          </Button>
          <Button variant="outline" size="icon" onClick={() => setSoundEnabled(!soundEnabled)}>
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Session Counter */}
      <div className="flex justify-center gap-4">
        <Card className="min-w-[120px]">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{sessions}</p>
            <p className="text-xs text-muted-foreground">Sessions Completed</p>
          </CardContent>
        </Card>
        <Card className="min-w-[120px]">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{Math.floor(sessions * durations.work / 60)}m</p>
            <p className="text-xs text-muted-foreground">Focus Time</p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Settings */}
      <div>
        <Button variant="ghost" onClick={() => setShowSettings(!showSettings)} className="w-full gap-2">
          <Settings className="w-4 h-4" />
          {showSettings ? "Hide Settings" : "Customize Durations"}
        </Button>

        {showSettings && (
          <Card className="mt-3">
            <CardContent className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="work-duration" className="text-xs">Focus (min)</Label>
                  <Input
                    id="work-duration"
                    type="number"
                    min={1}
                    max={60}
                    value={durations.work}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(60, parseInt(e.target.value) || 1));
                      setDurations((d) => ({ ...d, work: val }));
                      if (mode === "work" && !isRunning) setTimeLeft(val * 60);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="short-break" className="text-xs">Short Break (min)</Label>
                  <Input
                    id="short-break"
                    type="number"
                    min={1}
                    max={30}
                    value={durations.shortBreak}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(30, parseInt(e.target.value) || 1));
                      setDurations((d) => ({ ...d, shortBreak: val }));
                      if (mode === "shortBreak" && !isRunning) setTimeLeft(val * 60);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="long-break" className="text-xs">Long Break (min)</Label>
                  <Input
                    id="long-break"
                    type="number"
                    min={1}
                    max={60}
                    value={durations.longBreak}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(60, parseInt(e.target.value) || 1));
                      setDurations((d) => ({ ...d, longBreak: val }));
                      if (mode === "longBreak" && !isRunning) setTimeLeft(val * 60);
                    }}
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Timer durations update instantly. Changes take effect on next session if timer is running.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
