"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, DollarSign, Percent, Clock, Copy, Download, CheckCircle, TrendingUp } from "lucide-react";

interface CompoundResult {
  finalAmount: number;
  interestEarned: number;
  principal: number;
  effectiveRate: number;
  yearlyBreakdown: {
    year: number;
    startBalance: number;
    interestEarned: number;
    endBalance: number;
  }[];
}

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [time, setTime] = useState("");
  const [compounding, setCompounding] = useState<"1" | "4" | "12" | "365">("12");
  const [result, setResult] = useState<CompoundResult | null>(null);
  const [copied, setCopied] = useState(false);

  const compoundingLabels: Record<string, string> = {
    "1": "Yearly",
    "4": "Quarterly",
    "12": "Monthly",
    "365": "Daily",
  };

  const calculate = () => {
    const P = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(time);
    const n = parseFloat(compounding);

    if (!P || !r || !t) return;

    const finalAmount = P * Math.pow(1 + r / 100 / n, n * t);
    const interestEarned = finalAmount - P;
    const effectiveRate = (Math.pow(1 + r / 100 / n, n) - 1) * 100;

    const yearlyBreakdown: CompoundResult["yearlyBreakdown"] = [];

    for (let year = 1; year <= t; year++) {
      const startBalance = P * Math.pow(1 + r / 100 / n, n * (year - 1));
      const endBalance = P * Math.pow(1 + r / 100 / n, n * year);
      const yearInterest = endBalance - startBalance;
      yearlyBreakdown.push({
        year,
        startBalance,
        interestEarned: yearInterest,
        endBalance,
      });
    }

    setResult({ finalAmount, interestEarned, principal: P, effectiveRate, yearlyBreakdown });
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `Final Amount: $${result.finalAmount.toFixed(2)}\nInterest Earned: $${result.interestEarned.toFixed(2)}\nEffective Rate: ${result.effectiveRate.toFixed(2)}%`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const headers = "Year,Start Balance ($),Interest Earned ($),End Balance ($)";
    const rows = result.yearlyBreakdown.map(
      (s) => `${s.year},${s.startBalance.toFixed(2)},${s.interestEarned.toFixed(2)},${s.endBalance.toFixed(2)}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "compound-interest.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Principal Amount
          </Label>
          <Input
            type="number"
            placeholder="e.g. 10000"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Percent className="w-4 h-4" /> Annual Interest Rate (%)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 7.5"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Clock className="w-4 h-4" /> Time Period (Years)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 10"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Compounding Frequency</Label>
          <Select value={compounding} onValueChange={(v) => setCompounding(v as "1" | "4" | "12" | "365")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="365">Daily</SelectItem>
              <SelectItem value="12">Monthly</SelectItem>
              <SelectItem value="4">Quarterly</SelectItem>
              <SelectItem value="1">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button onClick={calculate} className="w-full">
        <Calculator className="w-4 h-4 mr-2" /> Calculate Compound Interest
      </Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Final Amount</div>
              <div className="text-4xl font-bold text-green-600">${result.finalAmount.toFixed(2)}</div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${result.principal.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Principal</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-green-600">${result.interestEarned.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Interest Earned</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-green-600">{result.effectiveRate.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground">Effective Rate</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">{((result.interestEarned / result.principal) * 100).toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Total Return</div>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center">
              <Badge variant="secondary" className="gap-1">
                <TrendingUp className="w-3 h-3" />
                Your money grew {((result.finalAmount / result.principal - 1) * 100).toFixed(1)}% over {parseFloat(time)} years
              </Badge>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy} className="flex-1">
                {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied!" : "Copy Summary"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload} className="flex-1">
                <Download className="w-4 h-4 mr-1" /> Download CSV
              </Button>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-semibold mb-2">Year-by-Year Growth</h4>
              <div className="max-h-96 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Year</TableHead>
                      <TableHead>Start Balance ($)</TableHead>
                      <TableHead>Interest Earned ($)</TableHead>
                      <TableHead>End Balance ($)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.yearlyBreakdown.map((row) => (
                      <TableRow key={row.year}>
                        <TableCell className="font-medium">{row.year}</TableCell>
                        <TableCell>{row.startBalance.toFixed(2)}</TableCell>
                        <TableCell className="text-green-600">{row.interestEarned.toFixed(2)}</TableCell>
                        <TableCell className="font-semibold">{row.endBalance.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
