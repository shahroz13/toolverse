"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Eye } from "lucide-react";

export function OpenGraphPreview() {
  const [title, setTitle] = useState("My Awesome Website - The Best Online Tools");
  const [description, setDescription] = useState("Discover amazing free online tools for developers, designers, and everyone. Fast, private, and no sign-up required.");
  const [imageUrl, setImageUrl] = useState("https://placehold.co/1200x630/1a1a2e/ffffff?text=Open+Graph+Image");
  const [siteName, setSiteName] = useState("ToolVerse");
  const [url, setUrl] = useState("https://example.com");
  const [ogType, setOgType] = useState("website");
  const [copied, setCopied] = useState(false);

  const metaTags = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<meta property="og:title" content="${title}" />`);
    lines.push(`<meta property="og:description" content="${description}" />`);
    lines.push(`<meta property="og:image" content="${imageUrl}" />`);
    lines.push(`<meta property="og:url" content="${url}" />`);
    lines.push(`<meta property="og:type" content="${ogType}" />`);
    lines.push(`<meta property="og:site_name" content="${siteName}" />`);
    lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
    lines.push(`<meta name="twitter:title" content="${title}" />`);
    lines.push(`<meta name="twitter:description" content="${description}" />`);
    lines.push(`<meta name="twitter:image" content="${imageUrl}" />`);
    return lines.join("\n");
  }, [title, description, imageUrl, url, ogType, siteName]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(metaTags);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const truncatedTitle = title.length > 65 ? title.slice(0, 62) + "..." : title;
  const truncatedDesc = description.length > 155 ? description.slice(0, 152) + "..." : description;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ogp-title">Title</Label>
            <Input id="ogp-title" placeholder="Page title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <p className="text-xs text-muted-foreground">{title.length}/65 characters</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ogp-desc">Description</Label>
            <Input id="ogp-desc" placeholder="Page description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <p className="text-xs text-muted-foreground">{description.length}/155 characters</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ogp-image">Image URL</Label>
            <Input id="ogp-image" placeholder="https://example.com/image.jpg" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            <p className="text-xs text-muted-foreground">Recommended: 1200×630px</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ogp-site">Site Name</Label>
              <Input id="ogp-site" placeholder="My Site" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ogp-url">Page URL</Label>
              <Input id="ogp-url" placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Social Media Previews */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            <Label className="text-base font-semibold">Social Media Previews</Label>
          </div>

          <Tabs defaultValue="facebook">
            <TabsList className="w-full">
              <TabsTrigger value="facebook" className="flex-1">Facebook</TabsTrigger>
              <TabsTrigger value="twitter" className="flex-1">Twitter</TabsTrigger>
              <TabsTrigger value="linkedin" className="flex-1">LinkedIn</TabsTrigger>
            </TabsList>

            <TabsContent value="facebook">
              <Card className="overflow-hidden">
                <div className="aspect-[1.91/1] bg-muted relative overflow-hidden">
                  {imageUrl ? (
                    <img src={imageUrl} alt="OG Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
                  )}
                </div>
                <CardContent className="p-3 bg-[#f0f2f5] dark:bg-muted/50">
                  <p className="text-xs text-muted-foreground uppercase">{url.replace(/https?:\/\//, "").split("/")[0]}</p>
                  <p className="font-semibold text-sm truncate">{truncatedTitle}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{truncatedDesc}</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="twitter">
              <Card className="overflow-hidden rounded-2xl">
                <div className="aspect-[2/1] bg-muted relative overflow-hidden">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Twitter Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
                  )}
                </div>
                <CardContent className="p-3">
                  <p className="font-semibold text-sm truncate">{truncatedTitle}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{truncatedDesc}</p>
                  <p className="text-xs text-muted-foreground mt-1">{url.replace(/https?:\/\//, "").split("/")[0]}</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="linkedin">
              <Card className="overflow-hidden">
                <div className="aspect-[1.91/1] bg-muted relative overflow-hidden">
                  {imageUrl ? (
                    <img src={imageUrl} alt="LinkedIn Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
                  )}
                </div>
                <CardContent className="p-3 border-t">
                  <p className="font-semibold text-sm truncate">{truncatedTitle}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{truncatedDesc}</p>
                  <p className="text-xs text-muted-foreground mt-1">{url.replace(/https?:\/\//, "").split("/")[0]}</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Meta Tags Output */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Generated Meta Tags</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
        <Card>
          <CardContent className="p-4">
            <pre className="text-xs bg-muted/50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
              {metaTags}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
