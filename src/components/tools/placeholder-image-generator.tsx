"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Download, ImagePlus } from "lucide-react";

export function PlaceholderImageGenerator() {
  const [width, setWidth] = useState("800");
  const [height, setHeight] = useState("400");
  const [bgColor, setBgColor] = useState("#cccccc");
  const [textColor, setTextColor] = useState("#333333");
  const [customText, setCustomText] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawPlaceholder = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = parseInt(width) || 800;
    const h = parseInt(height) || 400;
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Diagonal cross lines
    ctx.strokeStyle = textColor + "22";
    ctx.lineWidth = Math.max(1, Math.min(w, h) / 200);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, h);
    ctx.moveTo(w, 0);
    ctx.lineTo(0, h);
    ctx.stroke();

    // Text
    const displayText = customText || `${w} × ${h}`;
    const fontSize = Math.max(12, Math.min(w, h) / 8);
    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(displayText, w / 2, h / 2);
  }, [width, height, bgColor, textColor, customText]);

  useEffect(() => {
    drawPlaceholder();
  }, [drawPlaceholder]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `placeholder-${width}x${height}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Preview dimensions - scale down if too large
  const previewWidth = Math.min(parseInt(width) || 800, 800);
  const previewHeight = Math.min(parseInt(height) || 400, 400);
  const aspectRatio = (parseInt(width) || 800) / (parseInt(height) || 400);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ph-width">Width (px)</Label>
              <Input
                id="ph-width"
                type="number"
                min="1"
                max="4096"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ph-height">Height (px)</Label>
              <Input
                id="ph-height"
                type="number"
                min="1"
                max="4096"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ph-bg">Background Color</Label>
              <div className="flex items-center gap-2">
                <input
                  id="ph-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-10 h-10 rounded border cursor-pointer"
                />
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1" maxLength={7} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ph-tc">Text Color</Label>
              <div className="flex items-center gap-2">
                <input
                  id="ph-tc"
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-10 h-10 rounded border cursor-pointer"
                />
                <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} className="flex-1" maxLength={7} />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ph-text">Custom Text (optional)</Label>
            <Input
              id="ph-text"
              placeholder="Leave empty for dimensions"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
            />
          </div>

          {/* Quick presets */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Quick Presets</Label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Banner", w: "1200", h: "630" },
                { label: "Thumbnail", w: "300", h: "200" },
                { label: "Avatar", w: "150", h: "150" },
                { label: "Hero", w: "1920", h: "1080" },
                { label: "Square", w: "500", h: "500" },
                { label: "Card", w: "400", h: "300" },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setWidth(preset.w);
                    setHeight(preset.h);
                  }}
                >
                  {preset.label} ({preset.w}×{preset.h})
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4 flex items-center justify-center min-h-[300px]">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[280px] border"
                style={{
                  width: `${Math.min(previewWidth, 600)}px`,
                  height: `${Math.min(previewWidth, 600) / aspectRatio}px`,
                  imageRendering: "auto",
                }}
              />
            </CardContent>
          </Card>
          <Button onClick={handleDownload} className="w-full">
            <Download className="w-4 h-4 mr-2" />
            Download PNG ({width}×{height})
          </Button>
        </div>
      </div>
    </div>
  );
}
