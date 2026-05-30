"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Code2 } from "lucide-react";

export function MetaTagGenerator() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [author, setAuthor] = useState("");
  const [robots, setRobots] = useState("index, follow");
  const [viewport, setViewport] = useState("width=device-width, initial-scale=1");
  const [charset, setCharset] = useState("UTF-8");
  const [canonical, setCanonical] = useState("");

  // Open Graph
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [ogUrl, setOgUrl] = useState("");
  const [ogType, setOgType] = useState("website");
  const [ogSiteName, setOgSiteName] = useState("");
  const [ogLocale, setOgLocale] = useState("en_US");

  // Twitter
  const [twitterCard, setTwitterCard] = useState("summary_large_image");
  const [twitterTitle, setTwitterTitle] = useState("");
  const [twitterDescription, setTwitterDescription] = useState("");
  const [twitterImage, setTwitterImage] = useState("");
  const [twitterSite, setTwitterSite] = useState("");

  const [includeOg, setIncludeOg] = useState(true);
  const [includeTwitter, setIncludeTwitter] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatedHtml = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<!-- Primary Meta Tags -->`);
    if (charset) lines.push(`<meta charset="${charset}" />`);
    if (viewport) lines.push(`<meta name="viewport" content="${viewport}" />`);
    if (title) lines.push(`<title>${title}</title>`);
    if (description) lines.push(`<meta name="description" content="${description}" />`);
    if (keywords) lines.push(`<meta name="keywords" content="${keywords}" />`);
    if (author) lines.push(`<meta name="author" content="${author}" />`);
    if (robots) lines.push(`<meta name="robots" content="${robots}" />`);
    if (canonical) lines.push(`<link rel="canonical" href="${canonical}" />`);

    if (includeOg) {
      lines.push("");
      lines.push(`<!-- Open Graph / Facebook -->`);
      lines.push(`<meta property="og:type" content="${ogType}" />`);
      if (ogTitle || title) lines.push(`<meta property="og:title" content="${ogTitle || title}" />`);
      if (ogDescription || description) lines.push(`<meta property="og:description" content="${ogDescription || description}" />`);
      if (ogUrl || canonical) lines.push(`<meta property="og:url" content="${ogUrl || canonical}" />`);
      if (ogImage) lines.push(`<meta property="og:image" content="${ogImage}" />`);
      if (ogSiteName) lines.push(`<meta property="og:site_name" content="${ogSiteName}" />`);
      if (ogLocale) lines.push(`<meta property="og:locale" content="${ogLocale}" />`);
    }

    if (includeTwitter) {
      lines.push("");
      lines.push(`<!-- Twitter -->`);
      lines.push(`<meta name="twitter:card" content="${twitterCard}" />`);
      if (twitterTitle || ogTitle || title) lines.push(`<meta name="twitter:title" content="${twitterTitle || ogTitle || title}" />`);
      if (twitterDescription || ogDescription || description) lines.push(`<meta name="twitter:description" content="${twitterDescription || ogDescription || description}" />`);
      if (twitterImage || ogImage) lines.push(`<meta name="twitter:image" content="${twitterImage || ogImage}" />`);
      if (twitterSite) lines.push(`<meta name="twitter:site" content="${twitterSite}" />`);
    }

    return lines.join("\n");
  }, [
    charset, viewport, title, description, keywords, author, robots, canonical,
    includeOg, ogType, ogTitle, ogDescription, ogUrl, ogImage, ogSiteName, ogLocale,
    includeTwitter, twitterCard, twitterTitle, twitterDescription, twitterImage, twitterSite,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left - Form */}
        <div className="space-y-6">
          {/* Basic Meta Tags */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Basic</Badge>
            </div>
            <div className="space-y-2">
              <Label htmlFor="meta-title">Page Title</Label>
              <Input id="meta-title" placeholder="My Awesome Website" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="meta-desc">Description</Label>
              <Textarea id="meta-desc" placeholder="A brief description of your page..." value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
              <p className="text-xs text-muted-foreground">{description.length}/160 characters recommended</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meta-keywords">Keywords</Label>
                <Input id="meta-keywords" placeholder="keyword1, keyword2" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta-author">Author</Label>
                <Input id="meta-author" placeholder="Author name" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Robots</Label>
                <Select value={robots} onValueChange={setRobots}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="index, follow">Index, Follow</SelectItem>
                    <SelectItem value="noindex, follow">No Index, Follow</SelectItem>
                    <SelectItem value="index, nofollow">Index, No Follow</SelectItem>
                    <SelectItem value="noindex, nofollow">No Index, No Follow</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meta-canonical">Canonical URL</Label>
                <Input id="meta-canonical" placeholder="https://example.com/page" value={canonical} onChange={(e) => setCanonical(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Open Graph */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="secondary">Open Graph</Badge>
              <Switch checked={includeOg} onCheckedChange={setIncludeOg} />
            </div>
            {includeOg && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="og-title">OG Title</Label>
                    <Input id="og-title" placeholder="Same as title or custom" value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>OG Type</Label>
                    <Select value={ogType} onValueChange={setOgType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="website">Website</SelectItem>
                        <SelectItem value="article">Article</SelectItem>
                        <SelectItem value="profile">Profile</SelectItem>
                        <SelectItem value="video.other">Video</SelectItem>
                        <SelectItem value="music.song">Music</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="og-desc">OG Description</Label>
                  <Textarea id="og-desc" placeholder="Same as description or custom" value={ogDescription} onChange={(e) => setOgDescription(e.target.value)} rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="og-image">OG Image URL</Label>
                    <Input id="og-image" placeholder="https://example.com/image.jpg" value={ogImage} onChange={(e) => setOgImage(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="og-url">OG URL</Label>
                    <Input id="og-url" placeholder="https://example.com" value={ogUrl} onChange={(e) => setOgUrl(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="og-sitename">Site Name</Label>
                    <Input id="og-sitename" placeholder="My Website" value={ogSiteName} onChange={(e) => setOgSiteName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="og-locale">Locale</Label>
                    <Input id="og-locale" placeholder="en_US" value={ogLocale} onChange={(e) => setOgLocale(e.target.value)} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Twitter Card */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="secondary">Twitter Card</Badge>
              <Switch checked={includeTwitter} onCheckedChange={setIncludeTwitter} />
            </div>
            {includeTwitter && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Card Type</Label>
                  <Select value={twitterCard} onValueChange={setTwitterCard}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summary">Summary</SelectItem>
                      <SelectItem value="summary_large_image">Summary Large Image</SelectItem>
                      <SelectItem value="app">App</SelectItem>
                      <SelectItem value="player">Player</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tw-title">Twitter Title</Label>
                    <Input id="tw-title" placeholder="Same as OG title or custom" value={twitterTitle} onChange={(e) => setTwitterTitle(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tw-site">Twitter @Site</Label>
                    <Input id="tw-site" placeholder="@username" value={twitterSite} onChange={(e) => setTwitterSite(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tw-desc">Twitter Description</Label>
                  <Textarea id="tw-desc" placeholder="Same as OG description or custom" value={twitterDescription} onChange={(e) => setTwitterDescription(e.target.value)} rows={2} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tw-image">Twitter Image URL</Label>
                  <Input id="tw-image" placeholder="https://example.com/image.jpg" value={twitterImage} onChange={(e) => setTwitterImage(e.target.value)} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right - Output */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <Label className="text-base font-semibold">Generated HTML</Label>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
          <Card>
            <CardContent className="p-4">
              <pre className="text-xs bg-muted/50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap break-all max-h-[700px] overflow-y-auto">
                <code>{generatedHtml}</code>
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
