"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

type UpdateSource = "hex" | "rgb" | "hsl" | "picker";

export function ColorConverter() {
  const [hex, setHex] = useState("#3b82f6");
  const [source, setSource] = useState<UpdateSource>("hex");
  const [inputRgb, setInputRgb] = useState({ r: 59, g: 130, b: 246 });
  const [inputHsl, setInputHsl] = useState({ h: 217, s: 91, l: 60 });
  const [copied, setCopied] = useState("");

  // Derive rgb and hsl from hex when source is hex/picker
  const rgb = useMemo(() => {
    if (source === "rgb") return inputRgb;
    if (source === "hsl") return hslToRgb(inputHsl.h, inputHsl.s, inputHsl.l);
    const result = hexToRgb(hex);
    return result || inputRgb;
  }, [hex, source, inputRgb, inputHsl]);

  const hsl = useMemo(() => {
    if (source === "hsl") return inputHsl;
    return rgbToHsl(rgb.r, rgb.g, rgb.b);
  }, [rgb, source, inputHsl]);

  const currentHex = useMemo(() => {
    if (source === "hex" || source === "picker") return hex;
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  }, [hex, rgb, source]);

  const updateFromHex = (value: string) => {
    setHex(value);
    setSource("hex");
    const result = hexToRgb(value);
    if (result) {
      setInputRgb(result);
      setInputHsl(rgbToHsl(result.r, result.g, result.b));
    }
  };

  const updateFromPicker = (value: string) => {
    setHex(value);
    setSource("picker");
    const result = hexToRgb(value);
    if (result) {
      setInputRgb(result);
      setInputHsl(rgbToHsl(result.r, result.g, result.b));
    }
  };

  const updateFromRgb = (newRgb: { r: number; g: number; b: number }) => {
    setInputRgb(newRgb);
    setSource("rgb");
    setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
    setInputHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
  };

  const updateFromHsl = (newHsl: { h: number; s: number; l: number }) => {
    setInputHsl(newHsl);
    setSource("hsl");
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
    setInputRgb(newRgb);
    setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
  };

  const copyValue = (value: string, id: string) => {
    navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(""), 2000);
  };

  const formats = [
    { id: "hex", label: "HEX", value: currentHex.toUpperCase() },
    { id: "rgb", label: "RGB", value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { id: "hsl", label: "HSL", value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-start">
        <div className="space-y-2">
          <Label>Color Preview</Label>
          <div className="w-24 h-24 rounded-lg border-2 shadow-inner" style={{ backgroundColor: currentHex }} />
          <input
            type="color"
            value={currentHex}
            onChange={(e) => updateFromPicker(e.target.value)}
            className="w-full h-10 cursor-pointer rounded"
          />
        </div>
        <div className="flex-1 space-y-4">
          <div className="space-y-2">
            <Label>HEX</Label>
            <Input value={currentHex} onChange={(e) => updateFromHex(e.target.value)} placeholder="#3b82f6" className="font-mono" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label>R</Label>
              <Input type="number" min={0} max={255} value={rgb.r} onChange={(e) => updateFromRgb({ ...rgb, r: Math.min(255, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label>G</Label>
              <Input type="number" min={0} max={255} value={rgb.g} onChange={(e) => updateFromRgb({ ...rgb, g: Math.min(255, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label>B</Label>
              <Input type="number" min={0} max={255} value={rgb.b} onChange={(e) => updateFromRgb({ ...rgb, b: Math.min(255, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label>H</Label>
              <Input type="number" min={0} max={360} value={hsl.h} onChange={(e) => updateFromHsl({ ...hsl, h: Math.min(360, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label>S (%)</Label>
              <Input type="number" min={0} max={100} value={hsl.s} onChange={(e) => updateFromHsl({ ...hsl, s: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label>L (%)</Label>
              <Input type="number" min={0} max={100} value={hsl.l} onChange={(e) => updateFromHsl({ ...hsl, l: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })} className="font-mono" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {formats.map((f) => (
          <Card key={f.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => copyValue(f.value, f.id)}>
            <CardContent className="p-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">{f.label}</div>
                <div className="font-mono text-sm font-semibold">{f.value}</div>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">
                {copied === f.id ? "Copied!" : "Copy"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
