"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [indent, setIndent] = useState(2);

  const formatJson = () => {
    try {
      if (!input.trim()) { setError(""); setOutput(""); return; }
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indent));
      setError("");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const minifyJson = () => {
    try {
      if (!input.trim()) return;
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError("");
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Input JSON</label>
          <Textarea
            placeholder='Paste your JSON here, e.g. {"name":"John","age":30}'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[250px] font-mono text-sm resize-y"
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
            placeholder="Formatted JSON will appear here..."
            className="min-h-[250px] font-mono text-sm resize-y bg-muted/30"
          />
        </div>
      </div>
      {error && (
        <Card className="border-destructive">
          <CardContent className="p-3 text-sm text-destructive">
            <strong>Invalid JSON:</strong> {error}
          </CardContent>
        </Card>
      )}
      <div className="flex flex-wrap gap-2 items-center">
        <Button onClick={formatJson}>Format / Validate</Button>
        <Button variant="outline" onClick={minifyJson}>Minify</Button>
        <div className="flex items-center gap-2 ml-2">
          <span className="text-sm text-muted-foreground">Indent:</span>
          {[2, 4].map((i) => (
            <Button
              key={i}
              variant={indent === i ? "default" : "outline"}
              size="sm"
              onClick={() => setIndent(i)}
            >
              {i} spaces
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
