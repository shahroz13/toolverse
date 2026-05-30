"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  AlertTriangle,
  Search,
  RotateCcw,
  Copy,
  Check,
} from "lucide-react";

interface GrammarError {
  id: number;
  word: string;
  index: number;
  length: number;
  type: string;
  message: string;
  suggestion: string;
}

interface GrammarRule {
  pattern: RegExp;
  type: string;
  message: string;
  getSuggestion: (match: string) => string;
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    pattern: /\btheir\s+(is|was|are|were|been)\b/gi,
    type: "Confusion",
    message: 'Did you mean "there"? "Their" is possessive; "there" refers to a place or is used in "there is/are".',
    getSuggestion: (match) => match.replace(/\btheir\b/gi, "there"),
  },
  {
    pattern: /\bthere\s+(book|car|house|dog|cat|name|mother|father|friend|child|children|house|phone|computer|idea|plan|work|job|team|group)\b/gi,
    type: "Confusion",
    message: 'Did you mean "their"? "There" refers to a place; "their" is possessive.',
    getSuggestion: (match) => match.replace(/\bthere\b/gi, "their"),
  },
  {
    pattern: /\bthey['']re\s+(book|car|house|dog|cat|name|mother|father|friend|child|children|phone|computer|idea|plan|work|job|team)\b/gi,
    type: "Confusion",
    message: 'Did you mean "their"? "They\'re" means "they are"; "their" is possessive.',
    getSuggestion: (match) => match.replace(/\bthey['']re\b/gi, "their"),
  },
  {
    pattern: /\bits\s+(a|the|been|not|very|really|quite|so|too|more|most|also|just|still|already|always|never)\b/gi,
    type: "Confusion",
    message: 'Did you mean "it\'s" (it is)? "Its" is possessive; "it\'s" means "it is".',
    getSuggestion: (match) => match.replace(/\bits\b/gi, "it's"),
  },
  {
    pattern: /\bit['']s\s+(own|name|color|size|shape|weight|value|purpose|meaning|nature|essence)\b/gi,
    type: "Confusion",
    message: 'Did you mean "its"? "It\'s" means "it is"; "its" is possessive.',
    getSuggestion: (match) => match.replace(/\bit['']s\b/gi, "its"),
  },
  {
    pattern: /\byour\s+(welcome|right|wrong|correct|awesome|great|amazing|beautiful|smart|kind|late|early|nice)\b/gi,
    type: "Confusion",
    message: 'Did you mean "you\'re"? "Your" is possessive; "you\'re" means "you are".',
    getSuggestion: (match) => match.replace(/\byour\b/gi, "you're"),
  },
  {
    pattern: /\byou['']re\s+(book|car|house|dog|cat|name|phone|computer|idea|plan|work|job|team|mother|father|friend)\b/gi,
    type: "Confusion",
    message: 'Did you mean "your"? "You\'re" means "you are"; "your" is possessive.',
    getSuggestion: (match) => match.replace(/\byou['']re\b/gi, "your"),
  },
  {
    pattern: /\baffect\b/gi,
    type: "Possible Confusion",
    message: '"Affect" is usually a verb (to influence). If you mean a noun (result), use "effect".',
    getSuggestion: (match) => match.replace(/\baffect\b/gi, "effect"),
  },
  {
    pattern: /\beffect\b/gi,
    type: "Possible Confusion",
    message: '"Effect" is usually a noun (result). If you mean a verb (to influence), use "affect".',
    getSuggestion: (match) => match.replace(/\beffect\b/gi, "affect"),
  },
  {
    pattern: /\bthen\b(?=\s+(better|worse|more|less|greater|smaller|bigger|faster|slower|higher|lower|larger|smaller|rather)\b)/gi,
    type: "Confusion",
    message: 'Did you mean "than"? Use "than" for comparisons, "then" for time/sequence.',
    getSuggestion: (match) => match.replace(/\bthen\b/gi, "than"),
  },
  {
    pattern: /\bmore\s+(better|worse|bigger|smaller|faster|slower|higher|lower|greater|lesser)\b/gi,
    type: "Redundancy",
    message: "Double comparative. Don't use 'more' with a comparative adjective.",
    getSuggestion: (match) => match.replace(/\bmore\s+/gi, ""),
  },
  {
    pattern: /\bloose\b(?=\s+(my|your|his|her|its|our|their|the|a|this|that|some|any|every)\b)/gi,
    type: "Confusion",
    message: 'Did you mean "lose"? "Loose" means not tight; "lose" means to misplace or fail to win.',
    getSuggestion: (match) => match.replace(/\bloose\b/gi, "lose"),
  },
  {
    pattern: /\bweather\b(?=\s+(we|I|you|they|he|she|it|to|or|not|if|whether)\b)/gi,
    type: "Confusion",
    message: 'Did you mean "whether"? "Weather" is about climate; "whether" introduces alternatives.',
    getSuggestion: (match) => match.replace(/\bweather\b/gi, "whether"),
  },
  {
    pattern: /\btoo\s+(two|2)\b/gi,
    type: "Confusion",
    message: 'Incorrect usage. "Too" means also or excessively; "two" is the number 2.',
    getSuggestion: () => "two",
  },
  {
    pattern: /\b(I|i)\s+(is|was)\s+(a|an|the|very|really|quite|so|not)\b/gi,
    type: "Grammar",
    message: 'Subject-verb agreement: "I" should be followed by "am" or "was".',
    getSuggestion: (match) => match.replace(/\bis\b/gi, "am"),
  },
  {
    pattern: /\b(he|she|it)\s+(are|were)\s+(a|an|the|very|really|quite|so|not|going)\b/gi,
    type: "Grammar",
    message: 'Subject-verb agreement: "He/She/It" should be followed by "is" or "was".',
    getSuggestion: (match) => match.replace(/\bare\b/gi, "is").replace(/\bwere\b/gi, "was"),
  },
  {
    pattern: /\b(they|we)\s+(is|was)\s+(a|an|the|very|really|quite|so|not|going)\b/gi,
    type: "Grammar",
    message: 'Subject-verb agreement: "They/We" should be followed by "are" or "were".',
    getSuggestion: (match) => match.replace(/\bis\b/gi, "are").replace(/\bwas\b/gi, "were"),
  },
  {
    pattern: /\bcould of\b/gi,
    type: "Grammar",
    message: 'Did you mean "could have"? "Of" is incorrect after modals like could, should, would.',
    getSuggestion: (match) => match.replace(/\bof\b/gi, "have"),
  },
  {
    pattern: /\bshould of\b/gi,
    type: "Grammar",
    message: 'Did you mean "should have"? "Of" is incorrect after modals.',
    getSuggestion: (match) => match.replace(/\bof\b/gi, "have"),
  },
  {
    pattern: /\bwould of\b/gi,
    type: "Grammar",
    message: 'Did you mean "would have"? "Of" is incorrect after modals.',
    getSuggestion: (match) => match.replace(/\bof\b/gi, "have"),
  },
  {
    pattern: /\b(alot|a lot)\s+of\b/gi,
    type: "Style",
    message: '"A lot of" is informal. Consider "many", "much", "several", or "numerous".',
    getSuggestion: (match) => match.replace(/\b(?:alot|a lot)\s+of\b/gi, "many"),
  },
  {
    pattern: /\bme\s+and\s+(him|her|them|you)\b/gi,
    type: "Grammar",
    message: 'In formal writing, use "he/she/they/you and I" instead of "me and him/her/them/you".',
    getSuggestion: (match) => {
      const pronounMap: Record<string, string> = {
        him: "he and I",
        her: "she and I",
        them: "they and I",
        you: "you and I",
      };
      const lower = match.toLowerCase();
      for (const [key, val] of Object.entries(pronounMap)) {
        if (lower.includes(key)) return val;
      }
      return match;
    },
  },
];

export function GrammarChecker() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const [copied, setCopied] = useState(false);

  const errors = useMemo(() => {
    if (!text.trim()) return [];

    const found: GrammarError[] = [];
    let idCounter = 0;

    for (const rule of GRAMMAR_RULES) {
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
      let match;

      while ((match = regex.exec(text)) !== null) {
        found.push({
          id: idCounter++,
          word: match[0],
          index: match.index,
          length: match[0].length,
          type: rule.type,
          message: rule.message,
          suggestion: rule.getSuggestion(match[0]),
        });
      }
    }

    return found.sort((a, b) => a.index - b.index);
  }, [text, checked]);

  const handleCheck = () => {
    setChecked(true);
  };

  const handleReset = () => {
    setText("");
    setChecked(false);
  };

  const handleCopy = async () => {
    if (errors.length === 0) return;
    const output = errors
      .map(
        (e, i) =>
          `${i + 1}. "${e.word}" → "${e.suggestion}" (${e.type}): ${e.message}`
      )
      .join("\n");
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderHighlightedText = () => {
    if (!checked || errors.length === 0) return text;

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    const uniqueErrors = errors.filter(
      (e, i, arr) => arr.findIndex((x) => x.index === e.index) === i
    );

    for (const error of uniqueErrors) {
      if (error.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>
            {text.slice(lastIndex, error.index)}
          </span>
        );
      }
      parts.push(
        <span
          key={`error-${error.id}`}
          className="bg-yellow-100 dark:bg-yellow-900/40 text-yellow-900 dark:text-yellow-200 underline decoration-wavy decoration-red-500 underline-offset-2 px-0.5 rounded-sm cursor-help"
          title={`${error.message}\nSuggestion: ${error.suggestion}`}
        >
          {text.slice(error.index, error.index + error.length)}
        </span>
      );
      lastIndex = error.index + error.length;
    }

    if (lastIndex < text.length) {
      parts.push(<span key={`text-end`}>{text.slice(lastIndex)}</span>);
    }

    return parts;
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="grammar-text">Enter Text to Check</Label>
          {wordCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {wordCount} words
            </Badge>
          )}
        </div>
        <Textarea
          id="grammar-text"
          placeholder="Type or paste your text here to check for common grammar mistakes..."
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setChecked(false);
          }}
          className="min-h-[180px] text-base resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCheck}
          disabled={!text.trim()}
          className="gap-2"
        >
          <Search className="size-4" /> Check Grammar
        </Button>
        <Button onClick={handleReset} variant="ghost" className="gap-2">
          <RotateCcw className="size-4" /> Reset
        </Button>
        {checked && errors.length > 0 && (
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

      {checked && (
        <>
          {errors.length === 0 ? (
            <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
              <CardContent className="p-6 text-center">
                <CheckCircle className="size-12 mx-auto text-green-500 mb-3" />
                <h3 className="font-semibold text-lg text-green-700 dark:text-green-400">
                  No Issues Found!
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  Your text looks good. No common grammar mistakes were detected.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <Badge variant="destructive" className="gap-1">
                  <AlertTriangle className="size-3" /> {errors.length} issue
                  {errors.length !== 1 ? "s" : ""} found
                </Badge>
                <Badge variant="secondary">
                  {new Set(errors.map((e) => e.type)).size} type
                  {new Set(errors.map((e) => e.type)).size !== 1 ? "s" : ""}
                </Badge>
              </div>

              <div className="space-y-2">
                <Label>Highlighted Text</Label>
                <Card>
                  <CardContent className="p-4">
                    <div className="min-h-[100px] text-base whitespace-pre-wrap break-words leading-relaxed">
                      {renderHighlightedText()}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <Label>Issues Found</Label>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {errors.map((error, idx) => (
                    <Card key={error.id} className="border-yellow-200 dark:border-yellow-800">
                      <CardContent className="p-3">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5">
                            <AlertTriangle className="size-4 text-yellow-500" />
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {error.type}
                              </Badge>
                              <span className="text-sm">
                                <span className="line-through text-red-500 font-mono">
                                  {error.word}
                                </span>
                                {" → "}
                                <span className="text-green-600 dark:text-green-400 font-mono font-medium">
                                  {error.suggestion}
                                </span>
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {error.message}
                            </p>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            #{idx + 1}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      <p className="text-xs text-muted-foreground">
        This tool checks for common grammar mistakes and confusions. It may not
        catch all errors and may flag some correct usages. Always use your
        judgment.
      </p>
    </div>
  );
}
