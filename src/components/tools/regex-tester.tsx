"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, AlertCircle } from "lucide-react";

interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
  namedGroups: Record<string, string>;
}

const commonPatterns = [
  { name: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", flags: "g" },
  { name: "URL", pattern: "https?://[\\w\\-]+(\\.[\\w\\-]+)+[\\w\\-.,@?^=%&:/~+#]*", flags: "g" },
  { name: "Phone (US)", pattern: "\\(\\d{3}\\)\\s?\\d{3}[\\-.]?\\d{4}", flags: "g" },
  { name: "IPv4", pattern: "\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b", flags: "g" },
  { name: "Date (YYYY-MM-DD)", pattern: "\\d{4}[-/]\\d{2}[-/]\\d{2}", flags: "g" },
  { name: "HTML Tag", pattern: "<[^>]+>", flags: "g" },
  { name: "Hex Color", pattern: "#[0-9a-fA-F]{3,8}\\b", flags: "g" },
  { name: "Number", pattern: "-?\\d+(\\.\\d+)?", flags: "g" },
];

export function RegexTester() {
  const [pattern, setPattern] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
  const [testString, setTestString] = useState("Contact us at hello@toolverse.com or support@example.org for help.");
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(false);
  const [flagS, setFlagS] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const flags = useMemo(() => {
    let f = "";
    if (flagG) f += "g";
    if (flagI) f += "i";
    if (flagM) f += "m";
    if (flagS) f += "s";
    return f;
  }, [flagG, flagI, flagM, flagS]);

  const { matches, error } = useMemo(() => {
    if (!pattern) return { matches: [], error: null };

    try {
      const regex = new RegExp(pattern, flags);
      const results: RegexMatch[] = [];

      if (flagG) {
        let match;
        const seen = new Set<number>();
        while ((match = regex.exec(testString)) !== null) {
          if (seen.has(match.index)) break;
          seen.add(match.index);
          results.push({
            match: match[0],
            index: match.index,
            groups: Array.from(match).slice(1),
            namedGroups: match.groups ? { ...match.groups } : {},
          });
          if (!regex.global) break;
        }
      } else {
        const match = regex.exec(testString);
        if (match) {
          results.push({
            match: match[0],
            index: match.index,
            groups: Array.from(match).slice(1),
            namedGroups: match.groups ? { ...match.groups } : {},
          });
        }
      }

      return { matches: results, error: null };
    } catch (e) {
      return {
        matches: [],
        error: e instanceof Error ? e.message : "Invalid regex",
      };
    }
  }, [pattern, testString, flags, flagG]);

  const highlightedParts = useMemo(() => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    for (const m of matches) {
      if (m.index > lastIndex) {
        parts.push({ type: "text" as const, content: testString.slice(lastIndex, m.index), key: `t-${lastIndex}` });
      }
      parts.push({ type: "mark" as const, content: m.match, key: `m-${m.index}` });
      lastIndex = m.index + m.match.length;
    }
    if (lastIndex < testString.length) {
      parts.push({ type: "text" as const, content: testString.slice(lastIndex), key: `t-${lastIndex}` });
    }
    return parts;
  }, [matches, testString]);

  const copyValue = (value: string, id: string) => {
    navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Regex Pattern Input */}
      <div className="space-y-2">
        <Label>Regular Expression</Label>
        <div className="flex items-center gap-2">
          <span className="text-xl font-mono text-muted-foreground">/</span>
          <Input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Enter regex pattern..."
            className={`font-mono ${error ? "border-red-500" : ""}`}
          />
          <span className="text-xl font-mono text-muted-foreground">/{flags}</span>
        </div>
        {error && (
          <div className="flex items-center gap-2 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>

      {/* Flags */}
      <div className="space-y-2">
        <Label>Flags</Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="flex items-center space-x-2">
            <Switch id="flag-g" checked={flagG} onCheckedChange={setFlagG} />
            <Label htmlFor="flag-g" className="font-mono cursor-pointer">g <span className="text-xs text-muted-foreground font-sans">global</span></Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="flag-i" checked={flagI} onCheckedChange={setFlagI} />
            <Label htmlFor="flag-i" className="font-mono cursor-pointer">i <span className="text-xs text-muted-foreground font-sans">case-insensitive</span></Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="flag-m" checked={flagM} onCheckedChange={setFlagM} />
            <Label htmlFor="flag-m" className="font-mono cursor-pointer">m <span className="text-xs text-muted-foreground font-sans">multiline</span></Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="flag-s" checked={flagS} onCheckedChange={setFlagS} />
            <Label htmlFor="flag-s" className="font-mono cursor-pointer">s <span className="text-xs text-muted-foreground font-sans">dotall</span></Label>
          </div>
        </div>
      </div>

      {/* Test String */}
      <div className="space-y-2">
        <Label>Test String</Label>
        <Textarea
          value={testString}
          onChange={(e) => setTestString(e.target.value)}
          placeholder="Enter test string to match against..."
          className="min-h-[100px] font-mono"
        />
      </div>

      {/* Highlighted Result */}
      {testString && !error && (
        <div className="space-y-2">
          <Label>Match Preview</Label>
          <div className="bg-muted/50 p-4 rounded-lg font-mono text-sm whitespace-pre-wrap break-all min-h-[60px]">
            {highlightedParts.length > 0 ? (
              highlightedParts.map((part) => {
                if (part.type === "mark") {
                  return (
                    <mark key={part.key} className="bg-yellow-200 dark:bg-yellow-800/50 text-yellow-900 dark:text-yellow-100 rounded px-0.5">
                      {part.content}
                    </mark>
                  );
                }
                return <span key={part.key}>{part.content}</span>;
              })
            ) : (
              <span className="text-muted-foreground">No matches</span>
            )}
          </div>
        </div>
      )}

      {/* Match Results */}
      {!error && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>
              Matches <Badge variant="secondary" className="ml-2">{matches.length}</Badge>
            </Label>
          </div>
          {matches.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No matches found.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {matches.map((m, i) => (
                <Card key={i}>
                  <CardContent className="p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">#{i + 1}</Badge>
                        <span className="font-mono text-sm font-semibold">{m.match}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Index: {m.index}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyValue(m.match, `match-${i}`)}
                        >
                          {copied === `match-${i}` ? (
                            <Check className="w-3.5 h-3.5 text-green-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                    {m.groups.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {m.groups.map((g, gi) => (
                          <Badge key={gi} variant="secondary" className="text-xs font-mono">
                            Group {gi + 1}: {g}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {Object.keys(m.namedGroups).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(m.namedGroups).map(([name, val]) => (
                          <Badge key={name} variant="secondary" className="text-xs font-mono">
                            {name}: {val}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Common Patterns */}
      <div className="space-y-2">
        <Label className="text-muted-foreground">Common Patterns</Label>
        <div className="flex flex-wrap gap-2">
          {commonPatterns.map((p) => (
            <Button
              key={p.name}
              variant="outline"
              size="sm"
              onClick={() => {
                setPattern(p.pattern);
                setFlagG(true);
              }}
              className="text-xs"
            >
              {p.name}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
