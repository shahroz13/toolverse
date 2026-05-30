"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function Base64Encoder() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);

  const process = () => {
    try {
      if (!input.trim()) { setOutput(""); setError(""); return; }
      if (mode === "encode") {
        let encoded = btoa(unescape(encodeURIComponent(input)));
        if (urlSafe) {
          encoded = encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        }
        setOutput(encoded);
        setError("");
      } else {
        let decoded = input;
        if (urlSafe) {
          decoded = decoded.replace(/-/g, "+").replace(/_/g, "/");
          while (decoded.length % 4) decoded += "=";
        }
        setOutput(decodeURIComponent(escape(atob(decoded))));
        setError("");
      }
    } catch {
      setError(mode === "encode" ? "Failed to encode the input text." : "Invalid Base64 string. Please check your input.");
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
          <Button variant={mode === "encode" ? "default" : "outline"} onClick={() => setMode("encode")}>
            Encode
          </Button>
          <Button variant={mode === "decode" ? "default" : "outline"} onClick={() => setMode("decode")}>
            Decode
          </Button>
        </div>
        <Button variant="ghost" size="sm" onClick={switchMode} className="text-xs">
          ⇄ Swap Input/Output
        </Button>
        <div className="flex items-center gap-2 ml-auto">
          <Switch id="urlsafe" checked={urlSafe} onCheckedChange={setUrlSafe} />
          <Label htmlFor="urlsafe" className="text-sm">URL-safe</Label>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{mode === "encode" ? "Plain Text" : "Base64 String"}</label>
          <Textarea
            placeholder={mode === "encode" ? "Enter text to encode..." : "Enter Base64 string to decode..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[200px] font-mono text-sm resize-y"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{mode === "encode" ? "Base64 Output" : "Decoded Text"}</label>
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
        {mode === "encode" ? "Encode to Base64" : "Decode from Base64"}
      </Button>
    </div>
  );
}
