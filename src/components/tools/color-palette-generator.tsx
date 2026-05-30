"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, Palette } from "lucide-react";

function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s));
  l = Math.max(0, Math.min(100, l));

  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

type PaletteType = "complementary" | "analogous" | "triadic" | "split-complementary" | "monochromatic";

interface ColorSwatch {
  hex: string;
  label: string;
}

export function ColorPaletteGenerator() {
  const [baseColor, setBaseColor] = useState("#6366f1");
  const [paletteType, setPaletteType] = useState<PaletteType>("complementary");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const palette = useMemo((): ColorSwatch[] => {
    const hsl = hexToHSL(baseColor);
    if (!hsl) return [];

    const { h, s, l } = hsl;

    switch (paletteType) {
      case "complementary":
        return [
          { hex: baseColor, label: "Base" },
          { hex: hslToHex(h + 180, s, l), label: "Complementary" },
          { hex: hslToHex(h, s, Math.min(l + 15, 95)), label: "Light" },
          { hex: hslToHex(h, s, Math.max(l - 15, 10)), label: "Dark" },
          { hex: hslToHex(h + 180, s, Math.min(l + 15, 95)), label: "Comp. Light" },
        ];

      case "analogous":
        return [
          { hex: baseColor, label: "Base" },
          { hex: hslToHex(h - 30, s, l), label: "-30°" },
          { hex: hslToHex(h - 15, s, l), label: "-15°" },
          { hex: hslToHex(h + 15, s, l), label: "+15°" },
          { hex: hslToHex(h + 30, s, l), label: "+30°" },
        ];

      case "triadic":
        return [
          { hex: baseColor, label: "Base" },
          { hex: hslToHex(h + 120, s, l), label: "+120°" },
          { hex: hslToHex(h + 240, s, l), label: "+240°" },
          { hex: hslToHex(h + 120, s, Math.min(l + 15, 95)), label: "Triad Light" },
          { hex: hslToHex(h + 240, s, Math.min(l + 15, 95)), label: "Triad Light 2" },
        ];

      case "split-complementary":
        return [
          { hex: baseColor, label: "Base" },
          { hex: hslToHex(h + 150, s, l), label: "+150°" },
          { hex: hslToHex(h + 210, s, l), label: "+210°" },
          { hex: hslToHex(h + 150, s, Math.min(l + 15, 95)), label: "Split Light" },
          { hex: hslToHex(h + 210, s, Math.min(l + 15, 95)), label: "Split Light 2" },
        ];

      case "monochromatic":
        return [
          { hex: hslToHex(h, s, Math.max(l - 30, 10)), label: "Darkest" },
          { hex: hslToHex(h, s, Math.max(l - 15, 10)), label: "Dark" },
          { hex: baseColor, label: "Base" },
          { hex: hslToHex(h, s, Math.min(l + 15, 95)), label: "Light" },
          { hex: hslToHex(h, s, Math.min(l + 30, 95)), label: "Lightest" },
        ];

      default:
        return [];
    }
  }, [baseColor, paletteType]);

  const handleCopy = async (hex: string, index: number) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // fallback
    }
  };

  // Determine text color based on background brightness
  const getTextColor = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return "#000000";
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? "#000000" : "#ffffff";
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="palette-base">Base Color</Label>
          <div className="flex items-center gap-2">
            <input
              id="palette-base"
              type="color"
              value={baseColor}
              onChange={(e) => setBaseColor(e.target.value)}
              className="w-12 h-10 rounded border cursor-pointer"
            />
            <Input
              value={baseColor}
              onChange={(e) => setBaseColor(e.target.value)}
              className="flex-1"
              maxLength={7}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Palette Type</Label>
          <Select value={paletteType} onValueChange={(v) => setPaletteType(v as PaletteType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="complementary">Complementary</SelectItem>
              <SelectItem value="analogous">Analogous</SelectItem>
              <SelectItem value="triadic">Triadic</SelectItem>
              <SelectItem value="split-complementary">Split-Complementary</SelectItem>
              <SelectItem value="monochromatic">Monochromatic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Palette Display */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4" />
          <Label className="text-base font-semibold">Generated Palette</Label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {palette.map((swatch, index) => (
            <Card key={index} className="overflow-hidden cursor-pointer group" onClick={() => handleCopy(swatch.hex, index)}>
              <div
                className="aspect-square relative flex items-center justify-center"
                style={{ backgroundColor: swatch.hex }}
              >
                <span
                  className="font-mono text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: getTextColor(swatch.hex) }}
                >
                  {copiedIndex === index ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <Copy className="w-6 h-6" />
                  )}
                </span>
              </div>
              <CardContent className="p-2 text-center">
                <p className="text-xs font-mono font-semibold">{swatch.hex.toUpperCase()}</p>
                <p className="text-[10px] text-muted-foreground">{swatch.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Palette Bar */}
        <Card>
          <CardContent className="p-0 overflow-hidden rounded-lg">
            <div className="flex h-16">
              {palette.map((swatch, index) => (
                <button
                  key={index}
                  className="flex-1 flex items-center justify-center text-xs font-mono font-bold transition-opacity hover:opacity-80"
                  style={{ backgroundColor: swatch.hex, color: getTextColor(swatch.hex) }}
                  onClick={() => handleCopy(swatch.hex, index)}
                >
                  {swatch.hex.toUpperCase()}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center">Click any color swatch to copy its hex code</p>
      </div>
    </div>
  );
}
