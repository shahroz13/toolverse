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
import { Calculator, DollarSign, Percent, Clock, Copy, Download, CheckCircle } from "lucide-react";

interface EMIResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  schedule: {
    month: number;
    emi: number;
    principal: number;
    interest: number;
    balance: number;
  }[];
}

export function EmiCalculator() {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [loanTenure, setLoanTenure] = useState("");
  const [tenureType, setTenureType] = useState<"months" | "years">("years");
  const [result, setResult] = useState<EMIResult | null>(null);
  const [copied, setCopied] = useState(false);

  const calculate = () => {
    const P = parseFloat(loanAmount);
    const annualRate = parseFloat(interestRate);
    const tenure = parseFloat(loanTenure);

    if (!P || !annualRate || !tenure) return;

    const N = tenureType === "years" ? tenure * 12 : tenure;
    const R = annualRate / 12 / 100;

    let emi: number;
    if (R === 0) {
      emi = P / N;
    } else {
      emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
    }

    const totalPayment = emi * N;
    const totalInterest = totalPayment - P;

    const schedule: EMIResult["schedule"] = [];
    let balance = P;

    for (let i = 1; i <= N; i++) {
      const interestPart = balance * R;
      const principalPart = emi - interestPart;
      balance -= principalPart;
      if (balance < 0) balance = 0;
      schedule.push({
        month: i,
        emi: emi,
        principal: principalPart,
        interest: interestPart,
        balance: balance,
      });
    }

    setResult({ emi, totalInterest, totalPayment, principal: P, schedule });
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `EMI: $${result.emi.toFixed(2)}\nTotal Interest: $${result.totalInterest.toFixed(2)}\nTotal Payment: $${result.totalPayment.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const headers = "Month,EMI ($),Principal ($),Interest ($),Balance ($)";
    const rows = result.schedule.map(
      (s) => `${s.month},${s.emi.toFixed(2)},${s.principal.toFixed(2)},${s.interest.toFixed(2)},${s.balance.toFixed(2)}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "emi-amortization.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Loan Amount
          </Label>
          <Input
            type="number"
            placeholder="e.g. 250000"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Percent className="w-4 h-4" /> Annual Interest Rate (%)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 7.5"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Clock className="w-4 h-4" /> Loan Tenure
          </Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="e.g. 20"
              value={loanTenure}
              onChange={(e) => setLoanTenure(e.target.value)}
              className="flex-1"
            />
            <Select value={tenureType} onValueChange={(v) => setTenureType(v as "months" | "years")}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="years">Years</SelectItem>
                <SelectItem value="months">Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Button onClick={calculate} className="w-full">
        <Calculator className="w-4 h-4 mr-2" /> Calculate EMI
      </Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Monthly EMI</div>
              <div className="text-4xl font-bold text-green-600">${result.emi.toFixed(2)}</div>
            </div>

            <Separator />

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${result.principal.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Principal</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-orange-600">${result.totalInterest.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Total Interest</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${result.totalPayment.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Total Payment</div>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center">
              <Badge variant="secondary">
                Interest is {((result.totalInterest / result.principal) * 100).toFixed(1)}% of principal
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
              <h4 className="text-sm font-semibold mb-2">Monthly Amortization Schedule</h4>
              <div className="max-h-96 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead>EMI ($)</TableHead>
                      <TableHead>Principal ($)</TableHead>
                      <TableHead>Interest ($)</TableHead>
                      <TableHead>Balance ($)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.schedule.map((row) => (
                      <TableRow key={row.month}>
                        <TableCell>{row.month}</TableCell>
                        <TableCell>{row.emi.toFixed(2)}</TableCell>
                        <TableCell>{row.principal.toFixed(2)}</TableCell>
                        <TableCell>{row.interest.toFixed(2)}</TableCell>
                        <TableCell>{row.balance.toFixed(2)}</TableCell>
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
