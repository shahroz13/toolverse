"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, DollarSign, Users, Copy, CheckCircle, Minus, Plus } from "lucide-react";

const PRESET_TIPS = [10, 15, 18, 20, 25];

export function TipCalculator() {
  const [billAmount, setBillAmount] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [splitCount, setSplitCount] = useState(1);
  const [result, setResult] = useState<{
    tipAmount: number;
    totalAmount: number;
    perPerson: number;
    tipPerPerson: number;
    totalPerPerson: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const calculate = () => {
    const bill = parseFloat(billAmount);
    if (!bill) return;

    const tip = customTip ? parseFloat(customTip) || tipPercent : tipPercent;
    const tipAmount = (bill * tip) / 100;
    const totalAmount = bill + tipAmount;
    const people = Math.max(1, splitCount);
    const perPerson = totalAmount / people;
    const tipPerPerson = tipAmount / people;

    setResult({
      tipAmount,
      totalAmount,
      perPerson,
      tipPerPerson,
      totalPerPerson: perPerson,
    });
  };

  const handleCopy = () => {
    if (!result) return;
    const splitText = splitCount > 1 ? `\nPer Person: $${result.perPerson.toFixed(2)} (${splitCount} people)` : "";
    const text = `Tip: $${result.tipAmount.toFixed(2)}\nTotal: $${result.totalAmount.toFixed(2)}${splitText}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Bill Amount
          </Label>
          <Input
            type="number"
            placeholder="e.g. 85.50"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Tip Percentage</Label>
          <div className="flex flex-wrap gap-2">
            {PRESET_TIPS.map((pct) => (
              <Button
                key={pct}
                variant={tipPercent === pct && !customTip ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setTipPercent(pct);
                  setCustomTip("");
                }}
              >
                {pct}%
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Custom:</Label>
            <Input
              type="number"
              placeholder="e.g. 22"
              value={customTip}
              onChange={(e) => {
                setCustomTip(e.target.value);
                if (e.target.value) setTipPercent(parseFloat(e.target.value) || 0);
              }}
              className="w-28"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Users className="w-4 h-4" /> Split Between
          </Label>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSplitCount(Math.max(1, splitCount - 1))}
              disabled={splitCount <= 1}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <div className="text-xl font-bold w-8 text-center">{splitCount}</div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSplitCount(splitCount + 1)}
            >
              <Plus className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {splitCount === 1 ? "person" : "people"}
            </span>
          </div>
        </div>
      </div>

      <Button onClick={calculate} className="w-full">
        <Calculator className="w-4 h-4 mr-2" /> Calculate Tip
      </Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Total Amount</div>
              <div className="text-4xl font-bold text-green-600">${result.totalAmount.toFixed(2)}</div>
              {splitCount > 1 && (
                <div className="text-lg font-semibold mt-1">
                  ${result.perPerson.toFixed(2)} per person
                </div>
              )}
            </div>

            <Separator />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${parseFloat(billAmount).toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Bill</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-green-600">${result.tipAmount.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Tip ({tipPercent}%)</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${result.totalAmount.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-green-600">${result.perPerson.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">
                  {splitCount > 1 ? "Per Person" : "Your Share"}
                </div>
              </div>
            </div>

            {splitCount > 1 && (
              <div className="flex items-center gap-2 justify-center flex-wrap">
                <Badge variant="secondary">
                  <Users className="w-3 h-3 mr-1" />
                  Split {splitCount} ways
                </Badge>
                <Badge variant="secondary">
                  Tip per person: ${result.tipPerPerson.toFixed(2)}
                </Badge>
              </div>
            )}

            <Button variant="outline" size="sm" onClick={handleCopy} className="w-full">
              {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied!" : "Copy Summary"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
