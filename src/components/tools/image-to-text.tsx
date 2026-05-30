"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, Copy, Check, Plus, Trash2, FileText, X, MessageSquare } from "lucide-react";

interface TextAnnotation {
  id: string;
  x: number;
  y: number;
  text: string;
}

export function ImageToText() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [annotations, setAnnotations] = useState<TextAnnotation[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [clickPosition, setClickPosition] = useState<{ x: number; y: number } | null>(null);
  const [newText, setNewText] = useState("");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setAnnotations([]);
    setClickPosition(null);

    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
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

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * imageDimensions.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * imageDimensions.height);
    setClickPosition({ x, y });
    setNewText("");
  };

  const addAnnotation = () => {
    if (!clickPosition || !newText.trim()) return;
    setAnnotations((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        x: clickPosition.x,
        y: clickPosition.y,
        text: newText.trim(),
      },
    ]);
    setClickPosition(null);
    setNewText("");
  };

  const removeAnnotation = (id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  const updateAnnotation = (id: string, text: string) => {
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, text } : a)));
  };

  const clearImage = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setAnnotations([]);
    setClickPosition(null);
  };

  const allText = annotations.map((a) => a.text).join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(allText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Info banner */}
      <Card className="bg-muted/50">
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            <MessageSquare className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
            <p className="text-xs text-muted-foreground">
              Click on the image to mark text regions and type the text you see. This tool helps you manually extract
              and organize text from images. For automated OCR, server-side processing is required.
            </p>
          </div>
        </CardContent>
      </Card>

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
          <p className="text-xs text-muted-foreground mt-2">Supports PNG, JPG, WebP, BMP</p>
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
              {imageDimensions.width} × {imageDimensions.height}px • {annotations.length} annotation(s)
            </Label>
            <Button variant="ghost" size="sm" onClick={clearImage}>
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Image with annotations */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Click on image to add text annotations</Label>
              <Card>
                <CardContent className="p-2">
                  <div
                    ref={imageContainerRef}
                    className="relative cursor-crosshair"
                    onClick={handleImageClick}
                  >
                    <img
                      src={imageUrl}
                      alt="Source"
                      className="w-full h-auto rounded"
                    />
                    {/* Annotation markers */}
                    {annotations.map((ann, idx) => {
                      const leftPercent = (ann.x / imageDimensions.width) * 100;
                      const topPercent = (ann.y / imageDimensions.height) * 100;
                      return (
                        <div
                          key={ann.id}
                          className="absolute"
                          style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                        >
                          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-[10px] text-primary-foreground font-bold -translate-x-1/2 -translate-y-1/2 shadow-md">
                            {idx + 1}
                          </div>
                        </div>
                      );
                    })}
                    {/* Click position indicator */}
                    {clickPosition && (
                      <div
                        className="absolute"
                        style={{
                          left: `${(clickPosition.x / imageDimensions.width) * 100}%`,
                          top: `${(clickPosition.y / imageDimensions.height) * 100}%`,
                        }}
                      >
                        <div className="w-6 h-6 border-2 border-primary rounded-full -translate-x-1/2 -translate-y-1/2 animate-ping" />
                        <div className="w-6 h-6 border-2 border-primary rounded-full -translate-x-1/2 -translate-y-1/2 absolute inset-0" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick add annotation */}
              {clickPosition && (
                <Card className="border-primary/50">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">
                        Position: ({clickPosition.x}, {clickPosition.y})
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type the text you see at this position..."
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addAnnotation()}
                        autoFocus
                      />
                      <Button size="sm" onClick={addAnnotation} disabled={!newText.trim()}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Annotations list & extracted text */}
            <div className="space-y-4">
              <Label className="font-semibold">Annotations</Label>
              {annotations.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No annotations yet. Click on the image to add text.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {annotations.map((ann, idx) => (
                    <Card key={ann.id}>
                      <CardContent className="p-2">
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs shrink-0 mt-1">
                            #{idx + 1}
                          </Badge>
                          <div className="flex-1">
                            <p className="text-[10px] text-muted-foreground mb-1">
                              at ({ann.x}, {ann.y})
                            </p>
                            <Input
                              value={ann.text}
                              onChange={(e) => updateAnnotation(ann.id, e.target.value)}
                              className="text-sm h-8"
                            />
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAnnotation(ann.id)}
                            className="shrink-0"
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Extracted text */}
              {annotations.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold">Extracted Text</Label>
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                      {copied ? "Copied!" : "Copy All"}
                    </Button>
                  </div>
                  <Textarea
                    value={allText}
                    readOnly
                    rows={6}
                    className="text-sm font-mono"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
