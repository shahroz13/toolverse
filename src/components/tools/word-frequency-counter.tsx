"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Copy, Check, Download, BarChart3 } from "lucide-react";

interface WordFreq {
  word: string;
  count: number;
  percentage: number;
}

export function WordFrequencyCounter() {
  const [text, setText] = useState("");
  const [minLength, setMinLength] = useState(1);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [copied, setCopied] = useState(false);

  const frequencies = useMemo(() => {
    if (!text.trim()) return [];

    const words = text
      .toLowerCase()
      .replace(/[^\w\s']/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= minLength && w.trim().length > 0);

    const freqMap = new Map<string, number>();
    const rawWords = text
      .replace(/[^\w\s']/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= minLength && w.trim().length > 0);

    const totalCount = rawWords.length;

    for (const word of rawWords) {
      const key = caseSensitive ? word : word.toLowerCase();
      freqMap.set(key, (freqMap.get(key) || 0) + 1);
    }

    const result: WordFreq[] = Array.from(freqMap.entries())
      .map(([word, count]) => ({
        word,
        count,
        percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return result;
  }, [text, minLength, caseSensitive]);

  const totalWords = frequencies.reduce((sum, f) => sum + f.count, 0);
  const uniqueWords = frequencies.length;

  const handleCopy = async () => {
    if (frequencies.length === 0) return;
    const output = frequencies
      .map((f) => `${f.word}\t${f.count}\t${f.percentage.toFixed(2)}%`)
      .join("\n");
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (frequencies.length === 0) return;
    const csv =
      "Word,Count,Percentage\n" +
      frequencies
        .map((f) => `"${f.word}",${f.count},${f.percentage.toFixed(2)}%`)
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "word-frequency.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxCount = frequencies.length > 0 ? frequencies[0].count : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="wfc-text">Input Text</Label>
        <Textarea
          id="wfc-text"
          placeholder="Paste or type your text here to analyze word frequency..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[180px] text-base resize-y"
        />
      </div>

      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <Label>Minimum Word Length: {minLength}</Label>
              </div>
              <Slider
                value={[minLength]}
                onValueChange={(v) => setMinLength(v[0])}
                min={1}
                max={20}
                step={1}
              />
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="wfc-case" className="text-sm cursor-pointer">
                Case Sensitive
              </Label>
              <Switch
                id="wfc-case"
                checked={caseSensitive}
                onCheckedChange={setCaseSensitive}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {text.trim() && (
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">
            <BarChart3 className="size-3 mr-1" /> {totalWords} total words
          </Badge>
          <Badge variant="secondary">{uniqueWords} unique words</Badge>
        </div>
      )}

      {frequencies.length > 0 && (
        <>
          <div className="flex items-center gap-3 mb-2">
            <Label className="text-sm font-medium">Word Frequency Table</Label>
            <div className="ml-auto flex gap-2">
              <Button
                onClick={handleCopy}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {copied ? (
                  <>
                    <Check className="size-3" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="size-3" /> Copy
                  </>
                )}
              </Button>
              <Button
                onClick={handleDownload}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Download className="size-3" /> CSV
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Word</TableHead>
                      <TableHead className="w-20 text-right">Count</TableHead>
                      <TableHead className="w-24 text-right">%</TableHead>
                      <TableHead className="w-32 hidden sm:table-cell">
                        Bar
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {frequencies.map((f, idx) => (
                      <TableRow key={f.word}>
                        <TableCell className="text-muted-foreground text-xs">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="font-medium font-mono text-sm">
                          {f.word}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {f.count}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground text-sm">
                          {f.percentage.toFixed(1)}%
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{
                                width: `${maxCount > 0 ? (f.count / maxCount) * 100 : 0}%`,
                              }}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
