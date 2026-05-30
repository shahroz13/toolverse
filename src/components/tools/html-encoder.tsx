"use client";

import { useState, useMemo } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Copy, Check, ArrowDownUp, Download } from "lucide-react";

const htmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "©": "&copy;",
  "®": "&reg;",
  "™": "&trade;",
  " ": "&nbsp;",
  "—": "&mdash;",
  "–": "&ndash;",
  "°": "&deg;",
  "±": "&plusmn;",
  "×": "&times;",
  "÷": "&divide;",
  "€": "&euro;",
  "£": "&pound;",
  "¥": "&yen;",
  "¢": "&cent;",
  "§": "&sect;",
  "¶": "&para;",
  "•": "&bull;",
  "…": "&hellip;",
  "«": "&laquo;",
  "»": "&raquo;",
  "←": "&larr;",
  "→": "&rarr;",
  "↑": "&uarr;",
  "↓": "&darr;",
};

function encodeHtml(text: string): string {
  return text.replace(/[&<>"']|[^\x00-\x7F]/g, (char) => {
    if (htmlEntities[char]) return htmlEntities[char];
    return `&#${char.charCodeAt(0)};`;
  });
}

function decodeHtml(text: string): string {
  const textarea = typeof document !== "undefined" ? document.createElement("textarea") : null;
  if (!textarea) return text;

  const decodeEntity = (entity: string): string => {
    textarea.innerHTML = entity;
    return textarea.value;
  };

  return text.replace(/&(?:#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (match) => {
    return decodeEntity(match);
  });
}

export function HtmlEncoder() {
  const [input, setInput] = useState('<p>Hello "World" & welcome to ToolVerse © 2024</p>');
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return "";
    return mode === "encode" ? encodeHtml(input) : decodeHtml(input);
  }, [input, mode]);

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadOutput = () => {
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "encode" ? "encoded.txt" : "decoded.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const swapMode = () => {
    setInput(output);
    setMode(mode === "encode" ? "decode" : "encode");
  };

  const sampleInputs = [
    { label: "HTML with entities", value: '<p>Hello "World" & welcome</p>' },
    { label: "Special characters", value: "© 2024 • ToolVerse™ — All Rights Reserved" },
    { label: "Encoded HTML", value: "&lt;p&gt;Hello &amp; Welcome&lt;/p&gt;" },
    { label: "Numeric entities", value: "&#169; 2024 &#8226; ToolVerse&#8482;" },
  ];

  return (
    <div className="space-y-6">
      <Tabs value={mode} onValueChange={(v) => setMode(v as "encode" | "decode")}>
        <TabsList className="w-full">
          <TabsTrigger value="encode" className="flex-1">Encode</TabsTrigger>
          <TabsTrigger value="decode" className="flex-1">Decode</TabsTrigger>
        </TabsList>
        <TabsContent value="encode">
          <p className="text-sm text-muted-foreground">
            Convert special characters and HTML reserved characters to their entity equivalents.
          </p>
        </TabsContent>
        <TabsContent value="decode">
          <p className="text-sm text-muted-foreground">
            Convert HTML entities back to their original characters.
          </p>
        </TabsContent>
      </Tabs>

      {/* Input */}
      <div className="space-y-2">
        <Label>{mode === "encode" ? "Plain Text / HTML Input" : "Encoded HTML Input"}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === "encode" ? "Enter text to encode..." : "Enter HTML entities to decode..."}
          className="min-h-[120px] font-mono"
        />
      </div>

      {/* Swap Button */}
      <div className="flex justify-center">
        <Button variant="outline" size="sm" onClick={swapMode}>
          <ArrowDownUp className="w-4 h-4 mr-2" />
          Swap & Convert
        </Button>
      </div>

      {/* Output */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>{mode === "encode" ? "Encoded Output" : "Decoded Output"}</Label>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadOutput}>
              <Download className="w-3.5 h-3.5 mr-1" /> Download
            </Button>
            <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output}>
              {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </div>
        <div className="bg-muted/50 p-4 rounded-lg font-mono text-sm min-h-[120px] break-all whitespace-pre-wrap select-all">
          {output || <span className="text-muted-foreground">Output will appear here...</span>}
        </div>
      </div>

      {/* Entity Reference */}
      <div className="space-y-2">
        <Label className="text-muted-foreground">Common HTML Entities</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {Object.entries(htmlEntities)
            .filter(([, entity]) => entity.startsWith("&") && !entity.startsWith("&#"))
            .slice(0, 16)
            .map(([char, entity]) => (
              <Card
                key={entity}
                className="cursor-pointer hover:shadow-sm transition-shadow"
                onClick={() => {
                  navigator.clipboard.writeText(entity);
                }}
              >
                <CardContent className="p-2 flex items-center justify-between">
                  <span className="text-lg">{char}</span>
                  <Badge variant="secondary" className="font-mono text-xs">{entity}</Badge>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>

      {/* Quick Samples */}
      <div className="space-y-2">
        <Label className="text-muted-foreground">Quick Samples</Label>
        <div className="flex flex-wrap gap-2">
          {sampleInputs.map((sample) => (
            <Button
              key={sample.label}
              variant="outline"
              size="sm"
              onClick={() => setInput(sample.value)}
              className="text-xs"
            >
              {sample.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
