"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function UrlEncoder() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const process = () => {
    try {
      if (!input.trim()) { setOutput(""); setError(""); return; }
      if (mode === "encode") {
        setOutput(encodeURIComponent(input));
        setError("");
      } else {
        setOutput(decodeURIComponent(input));
        setError("");
      }
    } catch {
      setError(mode === "encode" ? "Failed to encode the input." : "Invalid percent-encoded string. Please check your input.");
      setOutput("");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const switchMode = () => {
    setMode(mode === "encode" ? "decode" : "encode");
    setInput(output);
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          <Button variant={mode === "encode" ? "default" : "outline"} onClick={() => setMode("encode")}>Encode</Button>
          <Button variant={mode === "decode" ? "default" : "outline"} onClick={() => setMode("decode")}>Decode</Button>
        </div>
        <Button variant="ghost" size="sm" onClick={switchMode} className="text-xs">⇄ Swap</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{mode === "encode" ? "Plain Text / URL" : "Encoded URL"}</label>
          <Textarea
            placeholder={mode === "encode" ? "Enter text or URL to encode..." : "Enter encoded URL to decode..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[200px] font-mono text-sm resize-y"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Output</label>
            {output && (
              <Button variant="outline" size="sm" onClick={copyToClipboard} className="text-xs">
                {copied ? "Copied!" : "Copy"}
              </Button>
            )}
          </div>
          <Textarea
            readOnly
            value={output}
            placeholder="Result will appear here..."
            className="min-h-[200px] font-mono text-sm resize-y bg-muted/30"
          />
        </div>
      </div>
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-3 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}
      <Button onClick={process} className="w-full sm:w-auto">
        {mode === "encode" ? "Encode URL" : "Decode URL"}
      </Button>
    </div>
  );
}
