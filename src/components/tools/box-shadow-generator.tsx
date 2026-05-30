"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Plus, Trash2 } from "lucide-react";

interface Shadow {
  id: string;
  xOffset: number;
  yOffset: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

function hexToRgba(hex: string, opacity: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return `rgba(0, 0, 0, ${opacity})`;
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function shadowToCss(shadow: Shadow): string {
  const colorStr = hexToRgba(shadow.color, shadow.opacity);
  const insetStr = shadow.inset ? "inset " : "";
  return `${insetStr}${shadow.xOffset}px ${shadow.yOffset}px ${shadow.blur}px ${shadow.spread}px ${colorStr}`;
}

export function BoxShadowGenerator() {
  const [shadows, setShadows] = useState<Shadow[]>([
    { id: "1", xOffset: 0, yOffset: 4, blur: 6, spread: -1, color: "#000000", opacity: 0.1, inset: false },
  ]);
  const [copied, setCopied] = useState(false);
  const [boxBg, setBoxBg] = useState("#ffffff");

  const addShadow = () => {
    const id = Date.now().toString();
    setShadows([...shadows, { id, xOffset: 0, yOffset: 4, blur: 6, spread: -1, color: "#000000", opacity: 0.1, inset: false }]);
  };

  const removeShadow = (id: string) => {
    if (shadows.length <= 1) return;
    setShadows(shadows.filter((s) => s.id !== id));
  };

  const updateShadow = (id: string, field: keyof Shadow, value: number | boolean | string) => {
    setShadows(shadows.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const cssCode = useMemo(() => {
    const shadowStr = shadows.map(shadowToCss).join(",\n    ");
    return `box-shadow:\n    ${shadowStr};`;
  }, [shadows]);

  const boxShadowStyle = useMemo(() => {
    return shadows.map(shadowToCss).join(", ");
  }, [shadows]);

  const copyCss = () => {
    navigator.clipboard.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const presets = [
    { name: "Subtle", shadows: [{ id: "1", xOffset: 0, yOffset: 1, blur: 3, spread: 0, color: "#000000", opacity: 0.08, inset: false }] },
    { name: "Medium", shadows: [{ id: "1", xOffset: 0, yOffset: 4, blur: 6, spread: -1, color: "#000000", opacity: 0.1, inset: false }] },
    { name: "Large", shadows: [{ id: "1", xOffset: 0, yOffset: 10, blur: 15, spread: -3, color: "#000000", opacity: 0.1, inset: false }] },
    { name: "XL", shadows: [{ id: "1", xOffset: 0, yOffset: 20, blur: 25, spread: -5, color: "#000000", opacity: 0.1, inset: false }] },
    { name: "Inner", shadows: [{ id: "1", xOffset: 0, yOffset: 2, blur: 4, spread: 0, color: "#000000", opacity: 0.06, inset: true }] },
    { name: "Neon", shadows: [
      { id: "1", xOffset: 0, yOffset: 0, blur: 5, spread: 0, color: "#3b82f6", opacity: 0.5, inset: false },
      { id: "2", xOffset: 0, yOffset: 0, blur: 20, spread: 0, color: "#3b82f6", opacity: 0.3, inset: false },
    ]},
  ];

  return (
    <div className="space-y-6">
      {/* Preview */}
      <div className="flex items-center justify-center p-8 bg-muted/30 rounded-lg border">
        <div
          className="w-48 h-48 rounded-xl border transition-all duration-200"
          style={{
            boxShadow: boxShadowStyle,
            backgroundColor: boxBg,
          }}
        />
      </div>

      {/* Presets */}
      <div className="space-y-2">
        <Label>Presets</Label>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              onClick={() => setShadows(preset.shadows)}
            >
              {preset.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Shadows Configuration */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Shadows</Label>
          <Button variant="outline" size="sm" onClick={addShadow}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Shadow
          </Button>
        </div>
        {shadows.map((shadow, index) => (
          <Card key={shadow.id}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Shadow {index + 1}</span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id={`inset-${shadow.id}`}
                      checked={shadow.inset}
                      onCheckedChange={(v) => updateShadow(shadow.id, "inset", v)}
                    />
                    <Label htmlFor={`inset-${shadow.id}`} className="text-xs">Inset</Label>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeShadow(shadow.id)}
                    disabled={shadows.length <= 1}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">X Offset: {shadow.xOffset}px</Label>
                  <Slider value={[shadow.xOffset]} onValueChange={(v) => updateShadow(shadow.id, "xOffset", v[0])} min={-50} max={50} step={1} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Y Offset: {shadow.yOffset}px</Label>
                  <Slider value={[shadow.yOffset]} onValueChange={(v) => updateShadow(shadow.id, "yOffset", v[0])} min={-50} max={50} step={1} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Blur: {shadow.blur}px</Label>
                  <Slider value={[shadow.blur]} onValueChange={(v) => updateShadow(shadow.id, "blur", v[0])} min={0} max={100} step={1} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Spread: {shadow.spread}px</Label>
                  <Slider value={[shadow.spread]} onValueChange={(v) => updateShadow(shadow.id, "spread", v[0])} min={-50} max={50} step={1} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={shadow.color}
                  onChange={(e) => updateShadow(shadow.id, "color", e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border"
                />
                <Input
                  value={shadow.color}
                  onChange={(e) => updateShadow(shadow.id, "color", e.target.value)}
                  className="font-mono w-24"
                  maxLength={7}
                />
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Opacity: {shadow.opacity}</Label>
                  <Slider value={[shadow.opacity]} onValueChange={(v) => updateShadow(shadow.id, "opacity", v[0])} min={0} max={1} step={0.01} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Box Background */}
      <div className="flex items-center gap-3">
        <Label>Preview Background:</Label>
        <input
          type="color"
          value={boxBg}
          onChange={(e) => setBoxBg(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border"
        />
      </div>

      {/* CSS Output */}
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
