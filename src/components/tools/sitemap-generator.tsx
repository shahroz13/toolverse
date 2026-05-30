"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, Download, Plus, Trash2, MapPin } from "lucide-react";

interface SitemapUrl {
  id: string;
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

export function SitemapGenerator() {
  const [urls, setUrls] = useState<SitemapUrl[]>([
    {
      id: crypto.randomUUID(),
      loc: "https://example.com/",
      lastmod: new Date().toISOString().split("T")[0],
      changefreq: "weekly",
      priority: "1.0",
    },
  ]);
  const [copied, setCopied] = useState(false);

  const addUrl = () => {
    setUrls((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        loc: "",
        lastmod: new Date().toISOString().split("T")[0],
        changefreq: "monthly",
        priority: "0.5",
      },
    ]);
  };

  const removeUrl = (id: string) => {
    setUrls((prev) => prev.filter((u) => u.id !== id));
  };

  const updateUrl = (id: string, field: keyof SitemapUrl, value: string) => {
    setUrls((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const generatedXml = useMemo(() => {
    const lines: string[] = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ];

    urls.forEach((url) => {
      if (!url.loc.trim()) return;
      lines.push("  <url>");
      lines.push(`    <loc>${url.loc.trim()}</loc>`);
      if (url.lastmod) lines.push(`    <lastmod>${url.lastmod}</lastmod>`);
      if (url.changefreq) lines.push(`    <changefreq>${url.changefreq}</changefreq>`);
      if (url.priority) lines.push(`    <priority>${url.priority}</priority>`);
      lines.push("  </url>");
    });

    lines.push("</urlset>");
    return lines.join("\n");
  }, [urls]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedXml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedXml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sitemap.xml";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalUrls = urls.filter((u) => u.loc.trim()).length;

  return (
    <div className="space-y-6">
      {/* URL Entries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">URLs ({totalUrls})</Label>
          <Button variant="outline" size="sm" onClick={addUrl}>
            <Plus className="w-4 h-4 mr-1" />
            Add URL
          </Button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {urls.map((url, idx) => (
            <Card key={url.id}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">URL</Label>
                      <Input
                        placeholder="https://example.com/page"
                        value={url.loc}
                        onChange={(e) => updateUrl(url.id, "loc", e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Last Modified</Label>
                        <Input
                          type="date"
                          value={url.lastmod}
                          onChange={(e) => updateUrl(url.id, "lastmod", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Change Freq</Label>
                        <Select
                          value={url.changefreq}
                          onValueChange={(v) => updateUrl(url.id, "changefreq", v)}
                        >
                          <SelectTrigger className="text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="always">Always</SelectItem>
                            <SelectItem value="hourly">Hourly</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                            <SelectItem value="never">Never</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Priority</Label>
                        <Select
                          value={url.priority}
                          onValueChange={(v) => updateUrl(url.id, "priority", v)}
                        >
                          <SelectTrigger className="text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1.0">1.0</SelectItem>
                            <SelectItem value="0.9">0.9</SelectItem>
                            <SelectItem value="0.8">0.8</SelectItem>
                            <SelectItem value="0.7">0.7</SelectItem>
                            <SelectItem value="0.6">0.6</SelectItem>
                            <SelectItem value="0.5">0.5</SelectItem>
                            <SelectItem value="0.4">0.4</SelectItem>
                            <SelectItem value="0.3">0.3</SelectItem>
                            <SelectItem value="0.2">0.2</SelectItem>
                            <SelectItem value="0.1">0.1</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeUrl(url.id)}
                    disabled={urls.length === 1}
                    className="mt-5"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Output */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <Label className="text-base font-semibold">Generated sitemap.xml</Label>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </div>
        <Card>
          <CardContent className="p-4">
            <pre className="text-xs bg-muted/50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
              {generatedXml}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
