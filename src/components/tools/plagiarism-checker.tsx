"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  RotateCcw,
  Copy,
  Check,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
} from "lucide-react";

interface MatchRange {
  textA: { start: number; end: number };
  textB: { start: number; end: number };
  phrase: string;
}

function getNgrams(text: string, n: number): Map<string, number[]> {
  const words = text.toLowerCase().replace(/[^\w\s]/g, "").split(/\s+/).filter(Boolean);
  const ngrams = new Map<string, number[]>();

  for (let i = 0; i <= words.length - n; i++) {
    const ngram = words.slice(i, i + n).join(" ");
    if (!ngrams.has(ngram)) {
      ngrams.set(ngram, []);
    }
    ngrams.get(ngram)!.push(i);
  }

  return ngrams;
}

function findMatches(textA: string, textB: string): MatchRange[] {
  const wordsA = textA.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);
  const wordsB = textB.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);

  const ngramSize = 3;
  const ngramsA = getNgrams(textA, ngramSize);
  const ngramsB = getNgrams(textB, ngramSize);

  const matches: MatchRange[] = [];
  const matchedA = new Set<number>();
  const matchedB = new Set<number>();

  for (const [ngram, positionsB] of ngramsB) {
    if (ngramsA.has(ngram)) {
      const positionsA = ngramsA.get(ngram)!;

      for (const posA of positionsA) {
        for (const posB of positionsB) {
          let endA = posA + ngramSize - 1;
          let endB = posB + ngramSize - 1;

          if (
            matchedA.has(posA) ||
            matchedB.has(posB)
          ) {
            continue;
          }

          while (
            endA + 1 < wordsA.length &&
            endB + 1 < wordsB.length &&
            wordsA[endA + 1] === wordsB[endB + 1]
          ) {
            endA++;
            endB++;
          }

          const originalPhraseA = textA
            .split(/\s+/)
            .filter(Boolean)
            .slice(posA, endA + 1)
            .join(" ");

          for (let i = posA; i <= endA; i++) matchedA.add(i);
          for (let i = posB; i <= endB; i++) matchedB.add(i);

          matches.push({
            textA: { start: posA, end: endA },
            textB: { start: posB, end: endB },
            phrase: originalPhraseA,
          });
        }
      }
    }
  }

  return matches;
}

function calculateSimilarity(textA: string, textB: string, matches: MatchRange[]): number {
  const wordsA = textA
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const wordsB = textB
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const matchedWordsA = new Set<number>();
  const matchedWordsB = new Set<number>();

  for (const match of matches) {
    for (let i = match.textA.start; i <= match.textA.end; i++) matchedWordsA.add(i);
    for (let i = match.textB.start; i <= match.textB.end; i++) matchedWordsB.add(i);
  }

  const overlapA = matchedWordsA.size;
  const overlapB = matchedWordsB.size;
  const total = wordsA.length + wordsB.length;

  if (total === 0) return 100;

  return (overlapA + overlapB) / total * 100;
}

export function PlagiarismChecker() {
  const [textA, setTextA] = useState("");
  const [textB, setTextB] = useState("");
  const [checked, setChecked] = useState(false);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    if (!checked) return null;

    const matches = findMatches(textA, textB);
    const similarity = calculateSimilarity(textA, textB, matches);

    return { matches, similarity };
  }, [textA, textB, checked]);

  const handleCheck = () => {
    setChecked(true);
  };

  const handleReset = () => {
    setTextA("");
    setTextB("");
    setChecked(false);
  };

  const handleCopy = async () => {
    if (!analysis) return;
    const output = `Similarity: ${analysis.similarity.toFixed(1)}%\n\nMatching Phrases:\n${analysis.matches.map((m, i) => `${i + 1}. "${m.phrase}"`).join("\n")}`;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderHighlightedText = (
    text: string,
    matchRanges: { start: number; end: number }[]
  ) => {
    const words = text.split(/(\s+)/);
    const wordTokens = text.split(/\s+/).filter(Boolean);
    const highlighted = new Set<number>();

    for (const range of matchRanges) {
      for (let i = range.start; i <= range.end; i++) {
        highlighted.add(i);
      }
    }

    const parts: React.ReactNode[] = [];
    let wordIdx = 0;

    for (const token of words) {
      if (token.trim() === "") {
        parts.push(<span key={`ws-${wordIdx}`}>{token}</span>);
      } else {
        const isHighlighted = highlighted.has(wordIdx);
        parts.push(
          <span
            key={`w-${wordIdx}`}
            className={
              isHighlighted
                ? "bg-red-100 dark:bg-red-900/40 text-red-900 dark:text-red-200 rounded-sm px-0.5"
                : ""
            }
          >
            {token}
          </span>
        );
        wordIdx++;
      }
    }

    return parts;
  };

  const getSimilarityColor = (pct: number) => {
    if (pct < 20) return "text-green-500";
    if (pct < 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getSimilarityIcon = (pct: number) => {
    if (pct < 20) return <ShieldCheck className="size-8 text-green-500" />;
    if (pct < 50) return <ShieldAlert className="size-8 text-yellow-500" />;
    return <ShieldX className="size-8 text-red-500" />;
  };

  const getSimilarityLabel = (pct: number) => {
    if (pct < 20) return "Low Similarity";
    if (pct < 50) return "Moderate Similarity";
    return "High Similarity";
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="plag-text-a">Text A (Original)</Label>
          <Textarea
            id="plag-text-a"
            placeholder="Enter the original text here..."
            value={textA}
            onChange={(e) => {
              setTextA(e.target.value);
              setChecked(false);
            }}
            className="min-h-[200px] text-sm resize-y font-mono"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="plag-text-b">Text B (To Compare)</Label>
          <Textarea
            id="plag-text-b"
            placeholder="Enter the text to compare here..."
            value={textB}
            onChange={(e) => {
              setTextB(e.target.value);
              setChecked(false);
            }}
            className="min-h-[200px] text-sm resize-y font-mono"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCheck}
          disabled={!textA.trim() || !textB.trim()}
          className="gap-2"
        >
          <Search className="size-4" /> Check Similarity
        </Button>
        <Button onClick={handleReset} variant="ghost" className="gap-2">
          <RotateCcw className="size-4" /> Reset
        </Button>
        {checked && analysis && (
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
                <Copy className="size-4" /> Copy Report
              </>
            )}
          </Button>
        )}
      </div>

      {checked && analysis && (
        <>
          <Card className="bg-muted/50">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center gap-2">
                {getSimilarityIcon(analysis.similarity)}
                <div className={`text-4xl font-bold ${getSimilarityColor(analysis.similarity)}`}>
                  {analysis.similarity.toFixed(1)}%
                </div>
                <div className="text-sm font-medium text-muted-foreground">
                  {getSimilarityLabel(analysis.similarity)}
                </div>
                <div className="w-full max-w-sm mt-2">
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 ${
                        analysis.similarity < 20
                          ? "bg-green-500"
                          : analysis.similarity < 50
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      }`}
                      style={{ width: `${Math.min(100, analysis.similarity)}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                  <span>{analysis.matches.length} matching phrase{analysis.matches.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {analysis.matches.length > 0 && (
            <>
              <div className="space-y-2">
                <Label>Text A — Highlighted Matches</Label>
                <Card>
                  <CardContent className="p-4">
                    <div className="min-h-[80px] text-sm font-mono whitespace-pre-wrap break-words leading-relaxed">
                      {renderHighlightedText(
                        textA,
                        analysis.matches.map((m) => m.textA)
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <Label>Text B — Highlighted Matches</Label>
                <Card>
                  <CardContent className="p-4">
                    <div className="min-h-[80px] text-sm font-mono whitespace-pre-wrap break-words leading-relaxed">
                      {renderHighlightedText(
                        textB,
                        analysis.matches.map((m) => m.textB)
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <Label>Matching Phrases</Label>
                <div className="max-h-[200px] overflow-y-auto space-y-2">
                  {analysis.matches.map((match, idx) => (
                    <Card key={idx}>
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="shrink-0 text-xs"
                          >
                            {idx + 1}
                          </Badge>
                          <span className="text-sm font-mono">
                            &quot;{match.phrase}&quot;
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}

          {analysis.matches.length === 0 && (
            <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
              <CardContent className="p-6 text-center">
                <ShieldCheck className="size-12 mx-auto text-green-500 mb-3" />
                <h3 className="font-semibold text-lg text-green-700 dark:text-green-400">
                  No Matching Phrases Found
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  The two texts appear to be significantly different with no
                  common phrases detected.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <p className="text-xs text-muted-foreground">
        This tool compares texts using n-gram matching. It finds common phrases
        between two texts and calculates similarity. It does not search external
        databases — it only compares the two texts you provide.
      </p>
    </div>
  );
}
