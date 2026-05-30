"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Fingerprint, Monitor, Globe, Cpu, Palette, Copy, Check, RefreshCw } from "lucide-react";

interface FingerprintData {
  userAgent: string;
  screenResolution: string;
  colorDepth: number;
  timezone: string;
  language: string;
  platform: string;
  cookiesEnabled: boolean;
  doNotTrack: string | null;
  pluginsCount: number;
  canvasHash: string;
  webglVendor: string;
  webglRenderer: string;
  touchSupport: string;
  hardwareConcurrency: number;
  deviceMemory: number | undefined;
}

async function getCanvasFingerprint(): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 50;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "unavailable";

  ctx.textBaseline = "top";
  ctx.font = "14px 'Arial'";
  ctx.fillStyle = "#f60";
  ctx.fillRect(125, 1, 62, 20);
  ctx.fillStyle = "#069";
  ctx.fillText("ToolVerse 🌍", 2, 15);
  ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
  ctx.fillText("ToolVerse 🌍", 4, 17);

  const dataUrl = canvas.toDataURL();
  let hash = 0;
  for (let i = 0; i < dataUrl.length; i++) {
    const char = dataUrl.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
}

function getWebGLInfo(): { vendor: string; renderer: string } {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return { vendor: "unavailable", renderer: "unavailable" };
    const glContext = gl as WebGLRenderingContext;
    const debugInfo = glContext.getExtension("WEBGL_debug_renderer_info");
    if (debugInfo) {
      return {
        vendor: glContext.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
        renderer: glContext.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
      };
    }
    return {
      vendor: glContext.getParameter(glContext.VENDOR),
      renderer: glContext.getParameter(glContext.RENDERER),
    };
  } catch {
    return { vendor: "unavailable", renderer: "unavailable" };
  }
}

export function BrowserFingerprint() {
  const [fingerprint, setFingerprint] = useState<FingerprintData | null>(null);
  const [copied, setCopied] = useState(false);

  const collectFingerprint = async () => {
    const webgl = getWebGLInfo();
    const canvasHash = await getCanvasFingerprint();

    const nav = navigator as Navigator & { deviceMemory?: number };

    setFingerprint({
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width} × ${screen.height}`,
      colorDepth: screen.colorDepth,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      platform: navigator.platform,
      cookiesEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack,
      pluginsCount: navigator.plugins?.length || 0,
      canvasHash,
      webglVendor: webgl.vendor,
      webglRenderer: webgl.renderer,
      touchSupport: "ontouchstart" in window ? "Yes" : "No",
      hardwareConcurrency: navigator.hardwareConcurrency || 0,
      deviceMemory: nav.deviceMemory,
    });
  };

  useEffect(() => {
    // Using requestAnimationFrame to avoid synchronous setState in effect
    requestAnimationFrame(() => { collectFingerprint(); });
  }, []);

  const handleCopyAll = () => {
    if (!fingerprint) return;
    const text = Object.entries(fingerprint)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!fingerprint) return null;

  const sections = [
    {
      icon: <Globe className="w-4 h-4 text-primary" />,
      title: "Browser",
      items: [
        { label: "User Agent", value: fingerprint.userAgent, mono: true },
        { label: "Language", value: fingerprint.language },
        { label: "Platform", value: fingerprint.platform },
        { label: "Cookies Enabled", value: fingerprint.cookiesEnabled ? "Yes" : "No" },
        { label: "Do Not Track", value: fingerprint.doNotTrack || "Not set" },
      ],
    },
    {
      icon: <Monitor className="w-4 h-4 text-primary" />,
      title: "Display",
      items: [
        { label: "Screen Resolution", value: fingerprint.screenResolution },
        { label: "Color Depth", value: `${fingerprint.colorDepth}-bit` },
        { label: "Touch Support", value: fingerprint.touchSupport },
      ],
    },
    {
      icon: <Cpu className="w-4 h-4 text-primary" />,
      title: "Hardware",
      items: [
        { label: "CPU Cores", value: String(fingerprint.hardwareConcurrency) },
        { label: "Device Memory", value: fingerprint.deviceMemory ? `${fingerprint.deviceMemory} GB` : "Not available" },
        { label: "Plugins Count", value: String(fingerprint.pluginsCount) },
      ],
    },
    {
      icon: <Palette className="w-4 h-4 text-primary" />,
      title: "Graphics & Canvas",
      items: [
        { label: "Canvas Hash", value: fingerprint.canvasHash, mono: true },
        { label: "WebGL Vendor", value: fingerprint.webglVendor },
        { label: "WebGL Renderer", value: fingerprint.webglRenderer },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Canvas Hash Badge */}
      <Card className="border-2">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Fingerprint className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Your Fingerprint Hash</p>
                <p className="text-2xl font-bold font-mono">{fingerprint.canvasHash}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{fingerprint.timezone}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Sections */}
      {sections.map((section) => (
        <Card key={section.title}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              {section.icon}
              <span className="font-medium">{section.title}</span>
            </div>
            <div className="space-y-2">
              {section.items.map((item) => (
                <div key={item.label} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className={`text-sm font-medium ${item.mono ? "font-mono text-xs break-all" : ""}`} style={{ maxWidth: "100%", wordBreak: "break-word" }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      <Separator />

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button variant="outline" onClick={handleCopyAll}>
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? "Copied!" : "Copy All Info"}
        </Button>
        <Button variant="outline" onClick={collectFingerprint}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
    </div>
  );
}
