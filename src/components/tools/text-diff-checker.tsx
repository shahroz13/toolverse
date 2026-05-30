"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftRight, RotateCcw, Copy, Check } from "lucide-react";

interface DiffLine {
  type: "same" | "added" | "removed" | "changed";
  left: string;
  right: string;
  lineNum: number;
}

function computeDiff(textA: string, textB: string): DiffLine[] {
  const linesA = textA.split("\n");
  const linesB = textB.split("\n");
  const maxLen = Math.max(linesA.length, linesB.length);
  const result: DiffLine[] = [];

  for (let i = 0; i < maxLen; i++) {
    const left = i < linesA.length ? linesA[i] : "";
    const right = i < linesB.length ? linesB[i] : "";

    if (i >= linesA.length) {
      result.push({ type: "added", left: "", right, lineNum: i + 1 });
    } else if (i >= linesB.length) {
      result.push({ type: "removed", left, right: "", lineNum: i + 1 });
    } else if (left === right) {
      result.push({ type: "same", left, right, lineNum: i + 1 });
    } else {
      result.push({ type: "changed", left, right, lineNum: i + 1 });
    }
  }

  return result;
}

export function TextDiffChecker() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [showDiff, setShowDiff] = useState(false);
  const [copied, setCopied] = useState(false);

  const diffResult = useMemo(
    () => (showDiff ? computeDiff(textA, textB) : []),
    [showDiff, textA, textB]
  );

  const stats = useMemo(() => {
    const added = diffResult.filter((d) => d.type === "added").length;
    const removed = diffResult.filter((d) => d.type === "removed").length;
    const changed = diffResult.filter((d) => d.type === "changed").length;
    const same = diffResult.filter((d) => d.type === "same").length;
    return { added, removed, changed, same, total: diffResult.length };
  }, [diffResult]);

  const handleCompare = () => {
    setShowDiff(true);
  };

  const handleReset = () => {
    setTextA("");
    setTextB("");
    setShowDiff(false);
  };

  const handleCopy = async () => {
    const output = diffResult
      .map((d) => {
        const prefix =
          d.type === "added"
            ? "+ "
            : d.type === "removed"
              ? "- "
              : d.type === "changed"
                ? "~ "
                : "  ";
        return `${prefix}L${d.lineNum}: ${
          d.type === "removed" || d.type === "changed" ? d.left : d.right
        }`;
      })
      .join("\n");
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="diff-text-a">Original Text</Label>
          <Textarea
            id="diff-text-a"
            placeholder="Enter the original text here..."
            value={textA}
            onChange={(e) => {
              setTextA(e.target.value);
              setShowDiff(false);
            }}
            className="min-h-[220px] text-sm resize-y font-mono"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="diff-text-b">Modified Text</Label>
          <Textarea
            id="diff-text-b"
            placeholder="Enter the modified text here..."
            value={textB}
            onChange={(e) => {
              setTextB(e.target.value);
              setShowDiff(false);
            }}
            className="min-h-[220px] text-sm resize-y font-mono"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCompare}
          disabled={!textA.trim() && !textB.trim()}
          className="gap-2"
        >
          <ArrowLeftRight className="size-4" /> Compare
        </Button>
        <Button onClick={handleReset} variant="ghost" className="gap-2">
          <RotateCcw className="size-4" /> Reset
        </Button>
        {showDiff && diffResult.length > 0 && (
          <Button
            onClick={handleCopy}
            variant="outline"
            className="gap-2 ml-auto"
          >
            {copied ? (
              <>
                <Check className="size-4" /> Copied!
              </>
            ) : (
              <>
                <Copy className="size-4" /> Copy Diff
              </>
            )}
          </Button>
        )}
      </div>

      {showDiff && (
        <>
          <div className="flex flex-wrap gap-3">
            <Badge variant="default">{stats.total} total lines</Badge>
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
              {stats.added} added
            </Badge>
            <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
              {stats.removed} removed
            </Badge>
            <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
              {stats.changed} changed
            </Badge>
            <Badge variant="secondary">{stats.same} unchanged</Badge>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-sm font-mono">
                  <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm">
                    <tr>
                      <th className="w-12 px-2 py-2 text-left text-muted-foreground text-xs">
                        Line
                      </th>
                      <th className="w-10 px-2 py-2 text-left text-muted-foreground text-xs"></th>
                      <th className="px-2 py-2 text-left text-muted-foreground text-xs">
                        Original
                      </th>
                      <th className="px-2 py-2 text-left text-muted-foreground text-xs">
                        Modified
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffResult.map((d, idx) => (
                      <tr
                        key={idx}
                        className={
                          d.type === "added"
                            ? "bg-green-50 dark:bg-green-950/30"
                            : d.type === "removed"
                              ? "bg-red-50 dark:bg-red-950/30"
                              : d.type === "changed"
                                ? "bg-yellow-50 dark:bg-yellow-950/30"
                                : ""
                        }
                      >
                        <td className="px-2 py-1 text-muted-foreground text-xs select-none">
                          {d.lineNum}
                        </td>
                        <td className="px-2 py-1 text-xs select-none">
                          {d.type === "added" && (
                            <span className="text-green-600 dark:text-green-400 font-bold">
                              +
                            </span>
                          )}
                          {d.type === "removed" && (
                            <span className="text-red-600 dark:text-red-400 font-bold">
                              −
                            </span>
                          )}
                          {d.type === "changed" && (
                            <span className="text-yellow-600 dark:text-yellow-400 font-bold">
                              ~
                            </span>
                          )}
                          {d.type === "same" && (
                            <span className="text-muted-foreground"> </span>
                          )}
                        </td>
                        <td className="px-2 py-1 whitespace-pre-wrap break-all">
                          {d.left || "\u00A0"}
                        </td>
                        <td className="px-2 py-1 whitespace-pre-wrap break-all">
                          {d.right || "\u00A0"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
