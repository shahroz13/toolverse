"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Play, Pause, RotateCcw, Clock, Timer, Plus, Trash2, Flag } from "lucide-react";

function playAlarm() {
  try {
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const playTone = (freq: number, startTime: number, duration: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    const now = audioCtx.currentTime;
    playTone(800, now, 0.3);
    playTone(800, now + 0.4, 0.3);
    playTone(1000, now + 0.8, 0.5);
  } catch {
    // Audio not supported
  }
}

export function StopwatchTimer() {
  const [activeTab, setActiveTab] = useState<"stopwatch" | "countdown">("stopwatch");

  // Stopwatch state
  const [swElapsed, setSwElapsed] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const swIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const swStartTimeRef = useRef<number>(0);
  const swAccumRef = useRef<number>(0);

  // Countdown state
  const [cdHours, setCdHours] = useState(0);
  const [cdMinutes, setCdMinutes] = useState(5);
  const [cdSeconds, setCdSeconds] = useState(0);
  const [cdTimeLeft, setCdTimeLeft] = useState(0);
  const [cdRunning, setCdRunning] = useState(false);
  const [cdFinished, setCdFinished] = useState(false);
  const cdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cdEndTimeRef = useRef<number>(0);

  // Stopwatch logic
  useEffect(() => {
    if (swRunning) {
      swStartTimeRef.current = Date.now();
      swIntervalRef.current = setInterval(() => {
        setSwElapsed(swAccumRef.current + (Date.now() - swStartTimeRef.current));
      }, 10);
    } else {
      if (swIntervalRef.current) clearInterval(swIntervalRef.current);
    }
    return () => {
      if (swIntervalRef.current) clearInterval(swIntervalRef.current);
    };
  }, [swRunning]);

  const swStart = () => {
    swAccumRef.current = swElapsed;
    setSwRunning(true);
  };

  const swPause = () => {
    swAccumRef.current = swElapsed;
    setSwRunning(false);
  };

  const swReset = () => {
    setSwRunning(false);
    setSwElapsed(0);
    setLaps([]);
    swAccumRef.current = 0;
  };

  const swLap = () => {
    setLaps((prev) => [swElapsed, ...prev]);
  };

  // Countdown logic
  useEffect(() => {
    if (cdRunning) {
      cdIntervalRef.current = setInterval(() => {
        const remaining = cdEndTimeRef.current - Date.now();
        if (remaining <= 0) {
          setCdTimeLeft(0);
          setCdRunning(false);
          setCdFinished(true);
          playAlarm();
          if (cdIntervalRef.current) clearInterval(cdIntervalRef.current);
        } else {
          setCdTimeLeft(remaining);
        }
      }, 50);
    } else {
      if (cdIntervalRef.current) clearInterval(cdIntervalRef.current);
    }
    return () => {
      if (cdIntervalRef.current) clearInterval(cdIntervalRef.current);
    };
  }, [cdRunning]);

  const cdStart = () => {
    const totalMs = (cdTimeLeft > 0 && !cdFinished)
      ? cdTimeLeft
      : (cdHours * 3600 + cdMinutes * 60 + cdSeconds) * 1000;
    if (totalMs <= 0) return;
    cdEndTimeRef.current = Date.now() + totalMs;
    setCdTimeLeft(totalMs);
    setCdRunning(true);
    setCdFinished(false);
  };

  const cdPause = () => {
    setCdRunning(false);
  };

  const cdReset = () => {
    setCdRunning(false);
    setCdTimeLeft(0);
    setCdFinished(false);
  };

  const formatMs = (ms: number): string => {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    if (h > 0) return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${centiseconds.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${centiseconds.toString().padStart(2, "0")}`;
  };

  const formatCountdown = (ms: number): string => {
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      {/* Tab Selector */}
      <div className="flex justify-center gap-2">
        <Button
          variant={activeTab === "stopwatch" ? "default" : "outline"}
          onClick={() => setActiveTab("stopwatch")}
          className="gap-2"
        >
          <Timer className="w-4 h-4" />
          Stopwatch
        </Button>
        <Button
          variant={activeTab === "countdown" ? "default" : "outline"}
          onClick={() => setActiveTab("countdown")}
          className="gap-2"
        >
          <Clock className="w-4 h-4" />
          Countdown
        </Button>
      </div>

      {/* Stopwatch Tab */}
      {activeTab === "stopwatch" && (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-6xl md:text-7xl font-bold font-mono tracking-tight">
              {formatMs(swElapsed)}
            </p>
          </div>

          <div className="flex justify-center gap-3">
            {!swRunning ? (
              <Button size="lg" onClick={swStart} className="w-32">
                <Play className="w-5 h-5 mr-2" />
                {swElapsed > 0 ? "Resume" : "Start"}
              </Button>
            ) : (
              <Button size="lg" variant="outline" onClick={swPause} className="w-32">
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            {swRunning && (
              <Button size="lg" variant="secondary" onClick={swLap} className="w-32">
                <Flag className="w-5 h-5 mr-2" />
                Lap
              </Button>
            )}
            {!swRunning && swElapsed > 0 && (
              <Button size="lg" variant="outline" onClick={swReset} className="w-32">
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            )}
          </div>

          {/* Laps */}
          {laps.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Flag className="w-4 h-4 text-primary" />
                  <span className="font-medium">Lap Times</span>
                  <Badge variant="secondary">{laps.length}</Badge>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {laps.map((lap, i) => {
                    const prevLap = i < laps.length - 1 ? laps[i + 1] : 0;
                    const diff = lap - prevLap;
                    return (
                      <div key={i} className="flex justify-between items-center py-1 px-2 rounded bg-muted/50 text-sm">
                        <span className="text-muted-foreground">Lap {laps.length - i}</span>
                        <span className="font-mono">{formatMs(diff)}</span>
                        <span className="font-mono text-muted-foreground">{formatMs(lap)}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Countdown Tab */}
      {activeTab === "countdown" && (
        <div className="space-y-6">
          <div className="text-center">
            <p className={`text-6xl md:text-7xl font-bold font-mono tracking-tight ${cdFinished ? "text-red-500 animate-pulse" : ""}`}>
              {cdTimeLeft > 0 || cdFinished ? formatCountdown(cdTimeLeft) : formatCountdown((cdHours * 3600 + cdMinutes * 60 + cdSeconds) * 1000)}
            </p>
            {cdFinished && (
              <Badge variant="destructive" className="mt-2">Time&apos;s Up!</Badge>
            )}
          </div>

          {!cdRunning && cdTimeLeft === 0 && !cdFinished && (
            <div className="flex justify-center gap-3 items-end">
              <div className="space-y-1 text-center">
                <Label className="text-xs">Hours</Label>
                <Input
                  type="number"
                  min={0}
                  max={99}
                  value={cdHours}
                  onChange={(e) => setCdHours(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-20 text-center text-lg"
                />
              </div>
              <span className="text-2xl font-bold pb-2">:</span>
              <div className="space-y-1 text-center">
                <Label className="text-xs">Minutes</Label>
                <Input
                  type="number"
                  min={0}
                  max={59}
                  value={cdMinutes}
                  onChange={(e) => setCdMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                  className="w-20 text-center text-lg"
                />
              </div>
              <span className="text-2xl font-bold pb-2">:</span>
              <div className="space-y-1 text-center">
                <Label className="text-xs">Seconds</Label>
                <Input
                  type="number"
                  min={0}
                  max={59}
                  value={cdSeconds}
                  onChange={(e) => setCdSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                  className="w-20 text-center text-lg"
                />
              </div>
            </div>
          )}

          <div className="flex justify-center gap-3">
            {!cdRunning ? (
              <Button size="lg" onClick={cdStart} className="w-32" disabled={cdTimeLeft === 0 && cdHours === 0 && cdMinutes === 0 && cdSeconds === 0}>
                <Play className="w-5 h-5 mr-2" />
                {cdTimeLeft > 0 && !cdFinished ? "Resume" : "Start"}
              </Button>
            ) : (
              <Button size="lg" variant="outline" onClick={cdPause} className="w-32">
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            {(cdTimeLeft > 0 || cdFinished) && (
              <Button size="lg" variant="outline" onClick={cdReset} className="w-32">
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            )}
          </div>

          {/* Quick Presets */}
          {!cdRunning && cdTimeLeft === 0 && !cdFinished && (
            <div className="flex flex-wrap justify-center gap-2">
              {[1, 5, 10, 15, 30, 60].map((min) => (
                <Button
                  key={min}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCdHours(min >= 60 ? 1 : 0);
                    setCdMinutes(min % 60);
                    setCdSeconds(0);
                  }}
                >
                  {min} min
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
