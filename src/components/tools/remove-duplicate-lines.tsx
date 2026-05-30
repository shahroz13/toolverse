"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Download, Trash2, ArrowRightLeft } from "lucide-react";

export function RemoveDuplicateLines() {
  const [input, setInput] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", removed: 0, original: 0, unique: 0 };

    let lines = input.split("\n");
    const originalCount = lines.length;

    if (removeEmpty) {
      lines = lines.filter((line) => line.trim() !== "");
    }

    const seen = new Set<string>();
    const uniqueLines: string[] = [];

    for (const line of lines) {
      const key = trimWhitespace ? line.trim() : caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniqueLines.push(line);
      }
    }

    return {
      output: uniqueLines.join("\n"),
      removed: originalCount - uniqueLines.length,
      original: originalCount,
      unique: uniqueLines.length,
    };
  }, [input, caseSensitive, trimWhitespace, removeEmpty]);

  const handleCopy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result.output) return;
    const blob = new Blob([result.output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deduplicated.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setInput("");
  };

  const handleSwap = () => {
    setInput(result.output);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="rdl-input">Input Text</Label>
          <Textarea
            id="rdl-input"
            placeholder="Paste your text with duplicate lines here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[260px] text-sm resize-y font-mono"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Result</Label>
            {result.removed > 0 && (
              <Badge variant="secondary" className="text-xs">
                {result.removed} duplicate{result.removed !== 1 ? "s" : ""}{" "}
                removed
              </Badge>
            )}
          </div>
          <Card>
            <CardContent className="p-3">
              <div className="min-h-[236px] text-sm font-mono whitespace-pre-wrap break-all overflow-y-auto max-h-[340px]">
                {result.output || (
                  <span className="text-muted-foreground">
                    Duplicated lines will appear here...
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="space-y-4">
            <Label className="text-sm font-medium">Options</Label>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="case-sensitive" className="text-sm cursor-pointer">
                  Case Sensitive
                </Label>
                <Switch
                  id="case-sensitive"
                  checked={caseSensitive}
                  onCheckedChange={setCaseSensitive}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="trim-whitespace" className="text-sm cursor-pointer">
                  Trim Whitespace Before Comparing
                </Label>
                <Switch
                  id="trim-whitespace"
                  checked={trimWhitespace}
                  onCheckedChange={setTrimWhitespace}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="remove-empty" className="text-sm cursor-pointer">
                  Remove Empty Lines
                </Label>
                <Switch
                  id="remove-empty"
                  checked={removeEmpty}
                  onCheckedChange={setRemoveEmpty}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCopy}
          variant="outline"
          disabled={!result.output}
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
          disabled={!result.output}
          className="gap-2"
        >
          <Download className="size-4" /> Download
        </Button>
        <Button
          onClick={handleSwap}
          variant="outline"
          disabled={!result.output}
          className="gap-2"
        >
          <ArrowRightLeft className="size-4" /> Use Result as Input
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

      {input.trim() && (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Badge variant="outline">Original: {result.original} lines</Badge>
          <Badge variant="outline">Unique: {result.unique} lines</Badge>
          <Badge variant="outline">Removed: {result.removed} lines</Badge>
        </div>
      )}
    </div>
  );
}
