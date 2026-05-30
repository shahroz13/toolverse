"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Download, Crop, X, Image as ImageIcon } from "lucide-react";

export function ImageCropper() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropWidth, setCropWidth] = useState(0);
  const [cropHeight, setCropHeight] = useState(0);
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setCroppedUrl(null);

    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setCropX(0);
      setCropY(0);
      setCropWidth(Math.round(img.naturalWidth / 2));
      setCropHeight(Math.round(img.naturalHeight / 2));
    };
    img.src = url;
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  // Draw crop overlay on canvas
  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Scale to fit display
      const maxW = 700;
      const maxH = 400;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      const displayW = img.naturalWidth * scale;
      const displayH = img.naturalHeight * scale;

      canvas.width = displayW;
      canvas.height = displayH;

      ctx.drawImage(img, 0, 0, displayW, displayH);

      // Dark overlay
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, displayW, displayH);

      // Clear crop area
      const cx = cropX * scale;
      const cy = cropY * scale;
      const cw = cropWidth * scale;
      const ch = cropHeight * scale;

      ctx.clearRect(cx, cy, cw, ch);
      ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, cx, cy, cw, ch);

      // Crop border
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.setLineDash([]);

      // Corner handles
      const handleSize = 8;
      ctx.fillStyle = "#fff";
      [
        [cx, cy],
        [cx + cw, cy],
        [cx, cy + ch],
        [cx + cw, cy + ch],
      ].forEach(([hx, hy]) => {
        ctx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
      });
    };
    img.src = imageUrl;
  }, [imageUrl, cropX, cropY, cropWidth, cropHeight]);

  const cropImage = useCallback(() => {
    if (!imageUrl) return;
    setIsCropping(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const cw = Math.max(1, Math.min(cropWidth, img.naturalWidth - cropX));
      const ch = Math.max(1, Math.min(cropHeight, img.naturalHeight - cropY));
      canvas.width = cw;
      canvas.height = ch;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsCropping(false);
        return;
      }

      ctx.drawImage(img, cropX, cropY, cw, ch, 0, 0, cw, ch);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setCroppedUrl(url);
        }
        setIsCropping(false);
      }, "image/png");
    };
    img.src = imageUrl;
  }, [imageUrl, cropX, cropY, cropWidth, cropHeight]);

  const handleDownload = () => {
    if (!croppedUrl) return;
    const link = document.createElement("a");
    link.download = `cropped-image.png`;
    link.href = croppedUrl;
    link.click();
  };

  const clearImage = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    if (croppedUrl) URL.revokeObjectURL(croppedUrl);
    setImageUrl(null);
    setCroppedUrl(null);
  };

  // Quick presets
  const applyPreset = (ratio: string) => {
    if (!imageDimensions.width) return;
    const imgW = imageDimensions.width;
    const imgH = imageDimensions.height;

    let newW: number, newH: number;
    switch (ratio) {
      case "1:1":
        newW = newH = Math.min(imgW, imgH);
        break;
      case "16:9":
        newW = imgW;
        newH = Math.round(imgW * 9 / 16);
        if (newH > imgH) { newH = imgH; newW = Math.round(imgH * 16 / 9); }
        break;
      case "4:3":
        newW = imgW;
        newH = Math.round(imgW * 3 / 4);
        if (newH > imgH) { newH = imgH; newW = Math.round(imgH * 4 / 3); }
        break;
      case "3:2":
        newW = imgW;
        newH = Math.round(imgW * 2 / 3);
        if (newH > imgH) { newH = imgH; newW = Math.round(imgH * 3 / 2); }
        break;
      default:
        return;
    }

    setCropX(Math.round((imgW - newW) / 2));
    setCropY(Math.round((imgH - newH) / 2));
    setCropWidth(newW);
    setCropHeight(newH);
  };

  return (
    <div className="space-y-6">
      {!imageUrl ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
        >
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-medium">Drop your image here</p>
          <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm">
              Image: {imageDimensions.width} × {imageDimensions.height}px
            </Label>
            <Button variant="ghost" size="sm" onClick={clearImage}>
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          {/* Crop preview canvas */}
          <Card>
            <CardContent className="p-4 flex items-center justify-center overflow-auto">
              <canvas ref={canvasRef} className="max-w-full" />
            </CardContent>
          </Card>

          {/* Crop Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">X Position</Label>
              <Input type="number" min={0} value={cropX} onChange={(e) => setCropX(parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Y Position</Label>
              <Input type="number" min={0} value={cropY} onChange={(e) => setCropY(parseInt(e.target.value) || 0)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Width</Label>
              <Input type="number" min={1} value={cropWidth} onChange={(e) => setCropWidth(parseInt(e.target.value) || 1)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Height</Label>
              <Input type="number" min={1} value={cropHeight} onChange={(e) => setCropHeight(parseInt(e.target.value) || 1)} />
            </div>
          </div>

          {/* Ratio Presets */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Aspect Ratio Presets</Label>
            <div className="flex flex-wrap gap-2">
              {["1:1", "16:9", "4:3", "3:2"].map((ratio) => (
                <Button key={ratio} variant="outline" size="sm" onClick={() => applyPreset(ratio)}>
                  {ratio}
                </Button>
              ))}
            </div>
          </div>

          <Button onClick={cropImage} className="w-full" disabled={isCropping}>
            <Crop className="w-4 h-4 mr-2" />
            {isCropping ? "Cropping..." : "Crop Image"}
          </Button>

          {/* Cropped Result */}
          {croppedUrl && (
            <div className="space-y-3">
              <Label className="font-semibold">Cropped Result</Label>
              <Card>
                <CardContent className="p-4 flex items-center justify-center">
                  <img src={croppedUrl} alt="Cropped" className="max-w-full max-h-64 object-contain" />
                </CardContent>
              </Card>
              <Button onClick={handleDownload} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download Cropped Image
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
