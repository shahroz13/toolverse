"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export function UuidGenerator() {
  const [count, setCount] = useState(1);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState("");
  const [uppercase, setUppercase] = useState(false);
  const [noDashes, setNoDashes] = useState(false);

  const generate = () => {
    const results: string[] = [];
    for (let i = 0; i < Math.min(count, 100); i++) {
      let uuid = crypto.randomUUID();
      if (uppercase) uuid = uuid.toUpperCase();
      if (noDashes) uuid = uuid.replace(/-/g, "");
      results.push(uuid);
    }
    setUuids(results);
  };

  const copySingle = (uuid: string, idx: number) => {
    navigator.clipboard.writeText(uuid);
    setCopied(String(idx));
    setTimeout(() => setCopied(""), 2000);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.join("\n"));
    setCopied("all");
    setTimeout(() => setCopied(""), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="space-y-2">
          <Label>Number of UUIDs</Label>
          <Input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))} className="w-[120px]" />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="rounded" />
            Uppercase
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={noDashes} onChange={(e) => setNoDashes(e.target.checked)} className="rounded" />
            No dashes
          </label>
        </div>
        <Button onClick={generate}>Generate UUIDs</Button>
      </div>
      {uuids.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-muted-foreground">{uuids.length} UUID{uuids.length > 1 ? "s" : ""} generated</Label>
              {uuids.length > 1 && (
                <Button variant="outline" size="sm" onClick={copyAll} className="text-xs">
                  {copied === "all" ? "Copied!" : "Copy All"}
                </Button>
              )}
            </div>
            <div className="space-y-1 max-h-[300px] overflow-y-auto">
              {uuids.map((uuid, i) => (
                <div key={i} className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                  <code className="font-mono text-sm flex-1 break-all">{uuid}</code>
                  <Button variant="ghost" size="sm" onClick={() => copySingle(uuid, i)} className="text-xs shrink-0">
                    {copied === String(i) ? "Copied!" : "Copy"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
