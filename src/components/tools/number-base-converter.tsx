"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, ArrowRightLeft } from "lucide-react";

type Base = "2" | "8" | "10" | "16";

const baseLabels: Record<Base, string> = {
  "2": "Binary",
  "8": "Octal",
  "10": "Decimal",
  "16": "Hexadecimal",
};

const basePrefixes: Record<Base, string> = {
  "2": "0b",
  "8": "0o",
  "10": "",
  "16": "0x",
};

function isValidInBase(value: string, base: Base): boolean {
  if (!value || value === "-") return true;
  const chars: Record<Base, string> = {
    "2": "01",
    "8": "01234567",
    "10": "0123456789",
    "16": "0123456789abcdefABCDEF",
  };
  const stripped = value.startsWith("-") ? value.slice(1) : value;
  return [...stripped].every((c) => chars[base].includes(c));
}

function convertValue(value: string, fromBase: Base, toBase: Base): string {
  if (!value) return "";
  try {
    const isNeg = value.startsWith("-");
    const positive = isNeg ? value.slice(1) : value;
    const decimal = parseInt(positive, parseInt(fromBase));
    if (isNaN(decimal)) return "Invalid";
    const result = decimal.toString(parseInt(toBase)).toUpperCase();
    return isNeg ? "-" + result : result;
  } catch {
    return "Invalid";
  }
}

export function NumberBaseConverter() {
  const [inputValue, setInputValue] = useState("255");
  const [fromBase, setFromBase] = useState<Base>("10");
  const [copied, setCopied] = useState<string | null>(null);

  const isValid = useMemo(() => isValidInBase(inputValue, fromBase), [inputValue, fromBase]);

  const conversions = useMemo(() => {
    if (!isValid || !inputValue) return null;
    const bases: Base[] = ["2", "8", "10", "16"];
    const result: Record<Base, string> = {} as Record<Base, string>;
    for (const b of bases) {
      result[b] = convertValue(inputValue, fromBase, b);
    }
    return result;
  }, [inputValue, fromBase, isValid]);

  const copyValue = (value: string, base: Base) => {
    navigator.clipboard.writeText(value);
    setCopied(base);
    setTimeout(() => setCopied(null), 2000);
  };

  const swapBases = (targetBase: Base) => {
    if (conversions && conversions[targetBase] !== "Invalid") {
      setInputValue(conversions[targetBase]);
      setFromBase(targetBase);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-3 items-end">
          <div className="space-y-2">
            <Label>Input Value</Label>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter a number..."
              className={`font-mono text-lg ${!isValid ? "border-red-500 focus-visible:ring-red-500" : ""}`}
            />
            {!isValid && (
              <p className="text-xs text-red-500">Invalid digit for {baseLabels[fromBase]} base</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>From Base</Label>
            <div className="flex gap-1">
              {(Object.keys(baseLabels) as Base[]).map((b) => (
                <Button
                  key={b}
                  variant={fromBase === b ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFromBase(b)}
                  className="min-w-[70px]"
                >
                  {baseLabels[b]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All Bases Result */}
      {conversions && isValid && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(baseLabels) as Base[]).map((base) => {
            const value = conversions[base];
            const isCurrent = base === fromBase;
            return (
              <Card
                key={base}
                className={`cursor-pointer hover:shadow-md transition-all ${isCurrent ? "border-primary ring-1 ring-primary/20" : ""}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={isCurrent ? "default" : "secondary"}>
                        Base {base}
                      </Badge>
                      <span className="text-sm font-medium">{baseLabels[base]}</span>
                      {isCurrent && (
                        <Badge variant="outline" className="text-xs">Input</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {!isCurrent && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => swapBases(base)}
                          title="Use as input"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyValue(basePrefixes[base] + value, base)}
                      >
                        {copied === base ? (
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="font-mono text-lg break-all bg-muted/50 p-2 rounded select-all">
                    {basePrefixes[base] && (
                      <span className="text-muted-foreground">{basePrefixes[base]}</span>
                    )}
                    {value}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick Reference */}
      <div className="space-y-2">
        <Label className="text-muted-foreground">Quick Examples</Label>
        <div className="flex flex-wrap gap-2">
          {[
            { val: "255", base: "10" as Base, label: "255 (Dec)" },
            { val: "FF", base: "16" as Base, label: "FF (Hex)" },
            { val: "11111111", base: "2" as Base, label: "11111111 (Bin)" },
            { val: "377", base: "8" as Base, label: "377 (Oct)" },
            { val: "42", base: "10" as Base, label: "42 (Dec)" },
            { val: "100", base: "10" as Base, label: "100 (Dec)" },
          ].map((ex) => (
            <Button
              key={ex.label}
              variant="outline"
              size="sm"
              onClick={() => {
                setInputValue(ex.val);
                setFromBase(ex.base);
              }}
              className="font-mono text-xs"
            >
              {ex.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
