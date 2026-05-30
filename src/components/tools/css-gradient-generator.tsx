"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Plus, Trash2 } from "lucide-react";

interface ColorStop {
  id: string;
  color: string;
  position: number;
}

type GradientType = "linear" | "radial" | "conic";

export function CssGradientGenerator() {
  const [gradientType, setGradientType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(90);
  const [repeating, setRepeating] = useState(false);
  const [stops, setStops] = useState<ColorStop[]>([
    { id: "1", color: "#3b82f6", position: 0 },
    { id: "2", color: "#8b5cf6", position: 50 },
    { id: "3", color: "#ec4899", position: 100 },
  ]);
  const [copied, setCopied] = useState(false);

  const addStop = () => {
    const lastPos = stops[stops.length - 1]?.position ?? 50;
    const newPos = Math.min(lastPos + 20, 100);
    const id = Date.now().toString();
    setStops([...stops, { id, color: "#ffffff", position: newPos }]);
  };

  const removeStop = (id: string) => {
    if (stops.length <= 2) return;
    setStops(stops.filter((s) => s.id !== id));
  };

  const updateStop = (id: string, field: keyof ColorStop, value: string | number) => {
    setStops(stops.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const sortedStops = useMemo(
    () => [...stops].sort((a, b) => a.position - b.position),
    [stops]
  );

  const cssCode = useMemo(() => {
    const stopsStr = sortedStops
      .map((s) => `${s.color} ${s.position}%`)
      .join(", ");
    const prefix = repeating ? "repeating-" : "";
    switch (gradientType) {
      case "linear":
        return `background: ${prefix}linear-gradient(${angle}deg, ${stopsStr});`;
      case "radial":
        return `background: ${prefix}radial-gradient(circle, ${stopsStr});`;
      case "conic":
        return `background: ${prefix}conic-gradient(from ${angle}deg, ${stopsStr});`;
    }
  }, [gradientType, angle, sortedStops, repeating]);

  const copyCss = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const gradientStyle = useMemo(() => {
    const stopsStr = sortedStops
      .map((s) => `${s.color} ${s.position}%`)
      .join(", ");
    const prefix = repeating ? "repeating-" : "";
    switch (gradientType) {
      case "linear":
        return { background: `${prefix}linear-gradient(${angle}deg, ${stopsStr})` };
      case "radial":
        return { background: `${prefix}radial-gradient(circle, ${stopsStr})` };
      case "conic":
        return { background: `${prefix}conic-gradient(from ${angle}deg, ${stopsStr})` };
    }
  }, [gradientType, angle, sortedStops, repeating]);

  return (
    <div className="space-y-6">
      {/* Preview */}
      <Card>
        <CardContent className="p-4">
          <div
            className="w-full h-48 rounded-lg border"
            style={gradientStyle}
          />
        </CardContent>
      </Card>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Gradient Type</Label>
          <Select value={gradientType} onValueChange={(v) => setGradientType(v as GradientType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linear">Linear</SelectItem>
              <SelectItem value="radial">Radial</SelectItem>
              <SelectItem value="conic">Conic</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(gradientType === "linear" || gradientType === "conic") && (
          <div className="space-y-2">
            <Label>Angle: {angle}&deg;</Label>
            <Slider
              value={[angle]}
              onValueChange={(v) => setAngle(v[0])}
              min={0}
              max={360}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0&deg;</span><span>360&deg;</span>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <Switch id="repeating" checked={repeating} onCheckedChange={setRepeating} />
          <Label htmlFor="repeating">Repeating</Label>
        </div>
      </div>

      {/* Color Stops */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Color Stops</Label>
          <Button variant="outline" size="sm" onClick={addStop}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Stop
          </Button>
        </div>
        <div className="space-y-2">
          {stops.map((stop) => (
            <div key={stop.id} className="flex items-center gap-3">
              <input
                type="color"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, "color", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border"
              />
              <Input
                value={stop.color}
                onChange={(e) => updateStop(stop.id, "color", e.target.value)}
                className="font-mono w-24"
                maxLength={7}
              />
              <div className="flex-1">
                <Slider
                  value={[stop.position]}
                  onValueChange={(v) => updateStop(stop.id, "position", v[0])}
                  min={0}
                  max={100}
                  step={1}
                />
              </div>
              <span className="text-sm font-mono w-12 text-right">{stop.position}%</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeStop(stop.id)}
                disabled={stops.length <= 2}
                className="text-muted-foreground hover:text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* CSS Code Output */}
      <div className="space-y-2">
        <Label>CSS Code</Label>
        <div className="relative">
          <pre className="bg-muted/50 p-4 rounded-lg font-mono text-sm break-all whitespace-pre-wrap select-all">
            {cssCode}
          </pre>
          <Button
            variant="outline"
            size="sm"
            onClick={copyCss}
            className="absolute top-2 right-2"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
