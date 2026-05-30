"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, ArrowRight, X, RefreshCw } from "lucide-react";

interface ImageData {
  file: File;
  url: string;
  size: number;
  type: string;
}

export function ImageFormatConverter() {
  const [image, setImage] = useState<ImageData | null>(null);
  const [outputFormat, setOutputFormat] = useState("image/png");
  const [quality, setQuality] = useState([92]);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedSize, setConvertedSize] = useState(0);
  const [isConverting, setIsConverting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImage({ file, url, size: file.size, type: file.type });
    setConvertedUrl(null);
    setConvertedSize(0);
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

  const convertImage = useCallback(() => {
    if (!image) return;
    setIsConverting(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsConverting(false);
        return;
      }

      // For JPG/WebP, fill white background (no transparency)
      if (outputFormat !== "image/png") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setConvertedUrl(url);
            setConvertedSize(blob.size);
          }
          setIsConverting(false);
        },
        outputFormat,
        quality[0] / 100
      );
    };
    img.src = image.url;
  }, [image, outputFormat, quality]);

  const handleDownload = () => {
    if (!convertedUrl) return;
    const ext = outputFormat.split("/")[1];
    const link = document.createElement("a");
    link.download = `converted-image.${ext}`;
    link.href = convertedUrl;
    link.click();
  };

  const clearImage = () => {
    if (image) URL.revokeObjectURL(image.url);
    if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    setImage(null);
    setConvertedUrl(null);
    setConvertedSize(0);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatLabel = (mimeType: string) => {
    switch (mimeType) {
      case "image/png": return "PNG";
      case "image/jpeg": return "JPG";
      case "image/webp": return "WebP";
      default: return mimeType.split("/")[1]?.toUpperCase() || "Unknown";
    }
  };

  const getExt = (mimeType: string) => {
    switch (mimeType) {
      case "image/png": return "png";
      case "image/jpeg": return "jpg";
      case "image/webp": return "webp";
      default: return mimeType.split("/")[1] || "bin";
    }
  };

  return (
    <div className="space-y-6">
      {!image ? (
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
          <p className="text-xs text-muted-foreground mt-2">Supports PNG, JPG, WebP, GIF, BMP</p>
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
              Source: {formatLabel(image.type)} • {formatSize(image.size)} • {image.file.name}
            </Label>
            <Button variant="ghost" size="sm" onClick={clearImage}>
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          {/* Format & Quality */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Output Format</Label>
              <Select value={outputFormat} onValueChange={setOutputFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image/png">PNG</SelectItem>
                  <SelectItem value="image/jpeg">JPG (JPEG)</SelectItem>
                  <SelectItem value="image/webp">WebP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {outputFormat !== "image/png" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Quality: {quality[0]}%</Label>
                </div>
                <Slider
                  value={quality}
                  onValueChange={setQuality}
                  min={1}
                  max={100}
                  step={1}
                />
              </div>
            )}
          </div>

          {/* Conversion visual */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <Badge variant="secondary">{formatLabel(image.type)}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">{formatSize(image.size)}</p>
                </div>
                <ArrowRight className="w-6 h-6 text-muted-foreground" />
                <div className="text-center">
                  <Badge>{formatLabel(outputFormat)}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    {convertedSize > 0 ? formatSize(convertedSize) : "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={convertImage} className="w-full" disabled={isConverting}>
            {isConverting ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Converting...
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4 mr-2" />
                Convert to {formatLabel(outputFormat)}
              </>
            )}
          </Button>

          {/* Preview */}
          {convertedUrl && (
            <div className="space-y-3">
              <Label className="font-semibold">Converted Preview</Label>
              <Card>
                <CardContent className="p-4 flex items-center justify-center">
                  <img src={convertedUrl} alt="Converted" className="max-w-full max-h-64 object-contain" />
                </CardContent>
              </Card>
              <Button onClick={handleDownload} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download {formatLabel(outputFormat)} ({formatSize(convertedSize)})
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
