"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Copy,
  Check,
  Download,
  Trash2,
  ArrowDownAZ,
  ArrowUpZA,
  Shuffle,
  Ruler,
  Hash,
} from "lucide-react";

type SortMode = "alpha" | "alpha-reverse" | "random" | "length" | "number";

const SORT_OPTIONS: { value: SortMode; label: string; icon: React.ReactNode }[] =
  [
    { value: "alpha", label: "Alphabetical (A→Z)", icon: <ArrowDownAZ className="size-4" /> },
    {
      value: "alpha-reverse",
      label: "Reverse (Z→A)",
      icon: <ArrowUpZA className="size-4" />,
    },
    { value: "random", label: "Random Shuffle", icon: <Shuffle className="size-4" /> },
    { value: "length", label: "By Length", icon: <Ruler className="size-4" /> },
    { value: "number", label: "By Number", icon: <Hash className="size-4" /> },
  ];

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function TextSorter() {
  const [input, setInput] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("alpha");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return "";

    const lines = input.split("\n");

    switch (sortMode) {
      case "alpha":
        return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
      case "alpha-reverse":
        return [...lines].sort((a, b) => b.localeCompare(a)).join("\n");
      case "random":
        return shuffleArray(lines).join("\n");
      case "length":
        return [...lines].sort((a, b) => a.length - b.length).join("\n");
      case "number": {
        return [...lines].sort((a, b) => {
          const numA = parseFloat(a.match(/-?\d+(\.\d+)?/)?.[0] || "0");
          const numB = parseFloat(b.match(/-?\d+(\.\d+)?/)?.[0] || "0");
          return numA - numB;
        }).join("\n");
      }
      default:
        return lines.join("\n");
    }
  }, [input, sortMode]);

  const lineCount = input.trim() ? input.split("\n").length : 0;

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sorted.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setInput("");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Sort Method</Label>
        <div className="flex flex-wrap gap-2">
          {SORT_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              variant={sortMode === opt.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSortMode(opt.value)}
              className="gap-2"
            >
              {opt.icon}
              <span className="hidden sm:inline">{opt.label}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="sorter-input">Input Text</Label>
            {lineCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {lineCount} lines
              </Badge>
            )}
          </div>
          <Textarea
            id="sorter-input"
            placeholder="Enter text with multiple lines to sort..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[280px] text-sm resize-y font-mono"
          />
        </div>
        <div className="space-y-2">
          <Label>Sorted Result</Label>
          <Card>
            <CardContent className="p-3">
              <div className="min-h-[256px] text-sm font-mono whitespace-pre-wrap break-all overflow-y-auto max-h-[360px]">
                {result || (
                  <span className="text-muted-foreground">
                    Sorted lines will appear here...
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCopy}
          variant="outline"
          disabled={!result}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="size-4" /> Copied!
            </>
          ) : (
            <>
              <Copy className="size-4" /> Copy Result
            </>
          )}
        </Button>
        <Button
          onClick={handleDownload}
          variant="outline"
          disabled={!result}
          className="gap-2"
        >
          <Download className="size-4" /> Download
        </Button>
        <Button
          onClick={handleClear}
          variant="ghost"
          disabled={!input}
          className="gap-2"
        >
          <Trash2 className="size-4" /> Clear
        </Button>
      </div>
    </div>
  );
}
