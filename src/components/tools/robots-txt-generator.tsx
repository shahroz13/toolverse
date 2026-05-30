"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, Download, Plus, Trash2, FileText } from "lucide-react";

interface Rule {
  id: string;
  userAgent: string;
  allow: string[];
  disallow: string[];
  crawlDelay: string;
}

export function RobotsTxtGenerator() {
  const [rules, setRules] = useState<Rule[]>([
    {
      id: crypto.randomUUID(),
      userAgent: "*",
      allow: [],
      disallow: ["/admin/", "/private/"],
      crawlDelay: "",
    },
  ]);
  const [sitemapUrl, setSitemapUrl] = useState("https://example.com/sitemap.xml");
  const [copied, setCopied] = useState(false);

  // Temp inputs for adding paths
  const [allowInputs, setAllowInputs] = useState<Record<string, string>>({});
  const [disallowInputs, setDisallowInputs] = useState<Record<string, string>>({});

  const addRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        userAgent: "*",
        allow: [],
        disallow: [],
        crawlDelay: "",
      },
    ]);
  };

  const removeRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRule = (id: string, field: keyof Rule, value: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const addAllow = (ruleId: string) => {
    const path = allowInputs[ruleId]?.trim();
    if (!path) return;
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId ? { ...r, allow: [...r.allow, path] } : r
      )
    );
    setAllowInputs((prev) => ({ ...prev, [ruleId]: "" }));
  };

  const addDisallow = (ruleId: string) => {
    const path = disallowInputs[ruleId]?.trim();
    if (!path) return;
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId ? { ...r, disallow: [...r.disallow, path] } : r
      )
    );
    setDisallowInputs((prev) => ({ ...prev, [ruleId]: "" }));
  };

  const removeAllow = (ruleId: string, index: number) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, allow: r.allow.filter((_, i) => i !== index) }
          : r
      )
    );
  };

  const removeDisallow = (ruleId: string, index: number) => {
    setRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, disallow: r.disallow.filter((_, i) => i !== index) }
          : r
      )
    );
  };

  const generatedRobotsTxt = useMemo(() => {
    const lines: string[] = [];
    rules.forEach((rule, idx) => {
      if (idx > 0) lines.push("");
      lines.push(`User-agent: ${rule.userAgent}`);
      rule.allow.forEach((path) => lines.push(`Allow: ${path}`));
      rule.disallow.forEach((path) => lines.push(`Disallow: ${path}`));
      if (rule.crawlDelay) lines.push(`Crawl-delay: ${rule.crawlDelay}`);
    });
    if (sitemapUrl.trim()) {
      lines.push("");
      lines.push(`Sitemap: ${sitemapUrl.trim()}`);
    }
    return lines.join("\n");
  }, [rules, sitemapUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedRobotsTxt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedRobotsTxt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "robots.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Rules */}
      <div className="space-y-4">
        {rules.map((rule, idx) => (
          <Card key={rule.id}>
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="font-semibold">Rule #{idx + 1}</Label>
                {rules.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeRule(rule.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>User-agent</Label>
                  <Select
                    value={rule.userAgent}
                    onValueChange={(v) => updateRule(rule.id, "userAgent", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="*">* (All bots)</SelectItem>
                      <SelectItem value="Googlebot">Googlebot</SelectItem>
                      <SelectItem value="Bingbot">Bingbot</SelectItem>
                      <SelectItem value="Slurp">Slurp (Yahoo)</SelectItem>
                      <SelectItem value="DuckDuckBot">DuckDuckBot</SelectItem>
                      <SelectItem value="Baiduspider">Baiduspider</SelectItem>
                      <SelectItem value="YandexBot">YandexBot</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`crawl-${rule.id}`}>Crawl Delay (seconds)</Label>
                  <Input
                    id={`crawl-${rule.id}`}
                    placeholder="e.g., 10"
                    value={rule.crawlDelay}
                    onChange={(e) => updateRule(rule.id, "crawlDelay", e.target.value)}
                    type="number"
                    min="0"
                  />
                </div>
              </div>

              {/* Allow paths */}
              <div className="space-y-2">
                <Label>Allow Paths</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="/path/to/allow/"
                    value={allowInputs[rule.id] || ""}
                    onChange={(e) =>
                      setAllowInputs((prev) => ({ ...prev, [rule.id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === "Enter" && addAllow(rule.id)}
                  />
                  <Button variant="outline" size="sm" onClick={() => addAllow(rule.id)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {rule.allow.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {rule.allow.map((path, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-0.5 rounded text-xs"
                      >
                        {path}
                        <button onClick={() => removeAllow(rule.id, i)}>
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Disallow paths */}
              <div className="space-y-2">
                <Label>Disallow Paths</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="/path/to/disallow/"
                    value={disallowInputs[rule.id] || ""}
                    onChange={(e) =>
                      setDisallowInputs((prev) => ({
                        ...prev,
                        [rule.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => e.key === "Enter" && addDisallow(rule.id)}
                  />
                  <Button variant="outline" size="sm" onClick={() => addDisallow(rule.id)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {rule.disallow.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {rule.disallow.map((path, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-0.5 rounded text-xs"
                      >
                        {path}
                        <button onClick={() => removeDisallow(rule.id, i)}>
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        <Button variant="outline" onClick={addRule} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Add User-agent Rule
        </Button>
      </div>

      {/* Sitemap */}
      <div className="space-y-2">
        <Label htmlFor="sitemap-url">Sitemap URL</Label>
        <Input
          id="sitemap-url"
          placeholder="https://example.com/sitemap.xml"
          value={sitemapUrl}
          onChange={(e) => setSitemapUrl(e.target.value)}
        />
      </div>

      {/* Output */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <Label className="text-base font-semibold">Generated robots.txt</Label>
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
            <pre className="text-xs bg-muted/50 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
              {generatedRobotsTxt}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
