"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, Image as ImageIcon, X } from "lucide-react";

interface ImageFile {
  file: File;
  originalUrl: string;
  originalSize: number;
}

export function ImageCompressor() {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [quality, setQuality] = useState([80]);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImage({ file, originalUrl: url, originalSize: file.size });
    setCompressedUrl(null);
    setCompressedSize(0);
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

  const compressImage = useCallback(() => {
    if (!image) return;
    setIsCompressing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsCompressing(false);
        return;
      }

      ctx.drawImage(img, 0, 0);

      const q = quality[0] / 100;
      const mimeType = image.file.type === "image/png" ? "image/png" : "image/jpeg";

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setCompressedUrl(url);
            setCompressedSize(blob.size);
          }
          setIsCompressing(false);
        },
        mimeType,
        q
      );
    };
    img.src = image.originalUrl;
  }, [image, quality]);

  const handleDownload = () => {
    if (!compressedUrl) return;
    const link = document.createElement("a");
    const ext = image?.file.type === "image/png" ? "png" : "jpg";
    link.download = `compressed-image.${ext}`;
    link.href = compressedUrl;
    link.click();
  };

  const clearImage = () => {
    if (image) URL.revokeObjectURL(image.originalUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setImage(null);
    setCompressedUrl(null);
    setCompressedSize(0);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const savingsPercent =
    image && compressedSize > 0
      ? Math.max(0, ((image.originalSize - compressedSize) / image.originalSize) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Upload Area */}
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
          <p className="text-xs text-muted-foreground mt-2">Supports JPG, PNG, WebP</p>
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
          {/* Quality slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Quality: {quality[0]}%</Label>
              <Button variant="ghost" size="sm" onClick={clearImage}>
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            </div>
            <Slider
              value={quality}
              onValueChange={setQuality}
              min={1}
              max={100}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1% (smallest)</span>
              <span>100% (best quality)</span>
            </div>
          </div>

          <Button onClick={compressImage} className="w-full" disabled={isCompressing}>
            {isCompressing ? "Compressing..." : "Compress Image"}
          </Button>

          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Original</Badge>
                  <span className="text-sm font-mono">{formatSize(image.originalSize)}</span>
                </div>
                <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={image.originalUrl}
                    alt="Original"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Compressed */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Compressed</Badge>
                  <span className="text-sm font-mono">
                    {compressedSize > 0 ? formatSize(compressedSize) : "—"}
                  </span>
                </div>
                <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                  {compressedUrl ? (
                    <img
                      src={compressedUrl}
                      alt="Compressed"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-muted-foreground" />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          {compressedSize > 0 && (
            <Card>
              <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Original</p>
                    <p className="text-lg font-bold">{formatSize(image.originalSize)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Compressed</p>
                    <p className="text-lg font-bold">{formatSize(compressedSize)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Savings</p>
                    <p className={`text-lg font-bold ${savingsPercent > 0 ? "text-green-600" : "text-red-600"}`}>
                      {savingsPercent > 0 ? "-" : "+"}
                      {savingsPercent.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {compressedUrl && (
            <Button onClick={handleDownload} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Download Compressed Image
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
