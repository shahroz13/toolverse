"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Download, Image as ImageIcon } from "lucide-react";

export function FaviconGenerator() {
  const [text, setText] = useState("TV");
  const [bgColor, setBgColor] = useState("#000000");
  const [textColor, setTextColor] = useState("#ffffff");
  const [fontSize, setFontSize] = useState([60]);
  const [selectedSize, setSelectedSize] = useState("32");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const sizes = [16, 32, 48, 64];

  const drawFavicon = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = parseInt(selectedSize);
    // Draw at 4x for quality, then scale
    const scale = 4;
    canvas.width = size * scale;
    canvas.height = size * scale;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Text
    ctx.fillStyle = textColor;
    ctx.font = `bold ${(fontSize[0] / 100) * size * scale}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }, [text, bgColor, textColor, fontSize, selectedSize]);

  useEffect(() => {
    drawFavicon();
  }, [drawFavicon]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create a new canvas at the actual desired size
    const size = parseInt(selectedSize);
    const outCanvas = document.createElement("canvas");
    outCanvas.width = size;
    outCanvas.height = size;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(canvas, 0, 0, size, size);

    const link = document.createElement("a");
    link.download = `favicon-${size}x${size}.png`;
    link.href = outCanvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadAll = () => {
    sizes.forEach((size) => {
      const outCanvas = document.createElement("canvas");
      outCanvas.width = size;
      outCanvas.height = size;
      const ctx = outCanvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = textColor;
      ctx.font = `bold ${(fontSize[0] / 100) * size}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, size / 2, size / 2);

      const link = document.createElement("a");
      link.download = `favicon-${size}x${size}.png`;
      link.href = outCanvas.toDataURL("image/png");
      link.click();
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="favicon-text">Text / Emoji</Label>
            <Input
              id="favicon-text"
              placeholder="e.g., TV or 🚀"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={4}
            />
            <p className="text-xs text-muted-foreground">1-4 characters recommended</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="favicon-bg">Background</Label>
              <div className="flex items-center gap-2">
                <input
                  id="favicon-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-10 h-10 rounded border cursor-pointer"
                />
                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1" maxLength={7} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="favicon-tc">Text Color</Label>
              <div className="flex items-center gap-2">
                <input
                  id="favicon-tc"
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
            <div className="flex items-center justify-between">
              <Label>Font Size: {fontSize[0]}%</Label>
            </div>
            <Slider value={fontSize} onValueChange={setFontSize} min={20} max={100} step={5} />
          </div>

          <div className="space-y-2">
            <Label>Download Size</Label>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="16">16 × 16</SelectItem>
                <SelectItem value="32">32 × 32</SelectItem>
                <SelectItem value="48">48 × 48</SelectItem>
                <SelectItem value="64">64 × 64</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 flex flex-col items-center gap-4">
              <Label className="text-sm text-muted-foreground">Preview (scaled up)</Label>
              <div className="bg-muted/50 rounded-lg p-8 flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  className="w-32 h-32"
                  style={{ imageRendering: "pixelated" }}
                />
              </div>
              <div className="flex items-center gap-4">
                <Label className="text-xs text-muted-foreground">Actual size:</Label>
                {sizes.map((size) => (
                  <div key={size} className="flex flex-col items-center gap-1">
                    <canvas
                      width={size}
                      height={size}
                      ref={(el) => {
                        if (!el) return;
                        const ctx = el.getContext("2d");
                        if (!ctx) return;
                        ctx.clearRect(0, 0, size, size);
                        ctx.fillStyle = bgColor;
                        ctx.fillRect(0, 0, size, size);
                        ctx.fillStyle = textColor;
                        ctx.font = `bold ${(fontSize[0] / 100) * size}px Arial, sans-serif`;
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        ctx.fillText(text, size / 2, size / 2);
                      }}
                      style={{ imageRendering: "pixelated", width: size, height: size }}
                    />
                    <span className="text-[10px] text-muted-foreground">{size}px</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleDownload} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Download {selectedSize}×{selectedSize}
            </Button>
            <Button variant="outline" onClick={handleDownloadAll}>
              <ImageIcon className="w-4 h-4 mr-2" />
              Download All Sizes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
