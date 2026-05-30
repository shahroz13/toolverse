"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export function PercentageCalculator() {
  const [mode, setMode] = useState<"whatIs" | "whatPercent" | "change">("whatIs");
  const [val1, setVal1] = useState("");
  const [val2, setVal2] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const calculate = () => {
    const a = parseFloat(val1);
    const b = parseFloat(val2);
    if (isNaN(a) || isNaN(b)) return;

    if (mode === "whatIs") {
      setResult(`${a}% of ${b} = <strong>${(a / 100 * b).toFixed(2)}</strong>`);
    } else if (mode === "whatPercent") {
      if (b === 0) { setResult("Cannot divide by zero"); return; }
      setResult(`${a} is <strong>${(a / b * 100).toFixed(2)}%</strong> of ${b}`);
    } else {
      if (a === 0) { setResult("Cannot calculate change from zero"); return; }
      const change = ((b - a) / Math.abs(a)) * 100;
      const direction = change >= 0 ? "increase" : "decrease";
      setResult(`Change from ${a} to ${b}: <strong>${Math.abs(change).toFixed(2)}% ${direction}</strong>`);
    }
  };

  const modes = [
    { id: "whatIs" as const, label: "What is X% of Y?", placeholder1: "Percentage (X)", placeholder2: "Number (Y)" },
    { id: "whatPercent" as const, label: "X is what % of Y?", placeholder1: "Number (X)", placeholder2: "Number (Y)" },
    { id: "change" as const, label: "Percentage Change", placeholder1: "From value", placeholder2: "To value" },
  ];

  const currentMode = modes.find((m) => m.id === mode)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => (
          <Button
            key={m.id}
            variant={mode === m.id ? "default" : "outline"}
            size="sm"
            onClick={() => { setMode(m.id); setResult(null); }}
          >
            {m.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{currentMode.placeholder1}</Label>
          <Input
            type="number"
            placeholder={currentMode.placeholder1}
            value={val1}
            onChange={(e) => setVal1(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>{currentMode.placeholder2}</Label>
          <Input
            type="number"
            placeholder={currentMode.placeholder2}
            value={val2}
            onChange={(e) => setVal2(e.target.value)}
          />
        </div>
      </div>

      <Button onClick={calculate} className="w-full">Calculate</Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold" dangerouslySetInnerHTML={{ __html: result }} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
