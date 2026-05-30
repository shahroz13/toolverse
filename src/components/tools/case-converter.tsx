"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CaseConverter() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState("");

  const conversions = [
    { id: "upper", label: "UPPERCASE", desc: "All letters uppercase", fn: (t: string) => t.toUpperCase() },
    { id: "lower", label: "lowercase", desc: "All letters lowercase", fn: (t: string) => t.toLowerCase() },
    { id: "title", label: "Title Case", desc: "Capitalize each word", fn: (t: string) => t.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) },
    { id: "sentence", label: "Sentence case", desc: "Capitalize each sentence", fn: (t: string) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase().replace(/([.!?]\s*)(\w)/g, (_, p, l) => p + l.toUpperCase()) },
    { id: "camel", label: "camelCase", desc: "JavaScript variables", fn: (t: string) => t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
    { id: "pascal", label: "PascalCase", desc: "Class naming", fn: (t: string) => { const c = t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, ch) => ch.toUpperCase()); return c.charAt(0).toUpperCase() + c.slice(1); } },
    { id: "snake", label: "snake_case", desc: "Python / Database", fn: (t: string) => t.toLowerCase().replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "") },
    { id: "kebab", label: "kebab-case", desc: "URL-friendly", fn: (t: string) => t.toLowerCase().replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "") },
    { id: "toggle", label: "tOGGLE cASE", desc: "Swap case", fn: (t: string) => t.split("").map((c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join("") },
  ];

  const copyToClipboard = (convertedText: string, id: string) => {
    navigator.clipboard.writeText(convertedText);
    setCopied(id);
    setTimeout(() => setCopied(""), 2000);
  };

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="Type or paste your text here to convert between different cases..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="min-h-[150px] text-base resize-y"
      />
      {text && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {conversions.map((conv) => {
            const result = conv.fn(text);
            return (
              <Card key={conv.id} className="group hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">{conv.label}</div>
                      <div className="text-xs text-muted-foreground">{conv.desc}</div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => copyToClipboard(result, conv.id)} className="text-xs">
                      {copied === conv.id ? "Copied!" : "Copy"}
                    </Button>
                  </div>
                  <div className="text-sm bg-muted/50 p-2 rounded break-all max-h-[80px] overflow-y-auto">
                    {result}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
