"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, DollarSign, Percent, Clock, Copy, Download, CheckCircle, CreditCard } from "lucide-react";

interface PayoffResult {
  balance: number;
  apr: number;
  monthlyPayment: number;
  monthsToPayoff: number;
  totalInterest: number;
  totalPaid: number;
  schedule: {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
  }[];
}

function calculatePayoff(balance: number, apr: number, monthlyPayment: number): PayoffResult | null {
  const monthlyRate = apr / 100 / 12;
  if (monthlyRate === 0) {
    const months = Math.ceil(balance / monthlyPayment);
    return {
      balance,
      apr,
      monthlyPayment,
      monthsToPayoff: months,
      totalInterest: 0,
      totalPaid: balance,
      schedule: Array.from({ length: months }, (_, i) => {
        const interest = 0;
        const principal = Math.min(monthlyPayment, balance - i * monthlyPayment);
        const remaining = Math.max(0, balance - (i + 1) * monthlyPayment);
        return { month: i + 1, payment: principal, principal, interest, balance: remaining };
      }),
    };
  }

  if (monthlyPayment <= balance * monthlyRate) {
    return null; // Payment too low
  }

  const n = Math.log(monthlyPayment / (monthlyPayment - balance * monthlyRate)) / Math.log(1 + monthlyRate);
  const monthsToPayoff = Math.ceil(n);

  const schedule: PayoffResult["schedule"] = [];
  let remaining = balance;
  let totalInterest = 0;

  for (let i = 1; i <= monthsToPayoff; i++) {
    const interest = remaining * monthlyRate;
    let payment = monthlyPayment;
    let principal = payment - interest;

    if (remaining + interest <= payment) {
      payment = remaining + interest;
      principal = remaining;
    }

    remaining -= principal;
    totalInterest += interest;

    schedule.push({
      month: i,
      payment: Math.round(payment * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(Math.max(0, remaining) * 100) / 100,
    });

    if (remaining <= 0) break;
  }

  return {
    balance,
    apr,
    monthlyPayment,
    monthsToPayoff,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPaid: Math.round((balance + totalInterest) * 100) / 100,
    schedule,
  };
}

function calculateRequiredPayment(balance: number, apr: number, months: number): number {
  const monthlyRate = apr / 100 / 12;
  if (monthlyRate === 0) return balance / months;
  return (balance * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

export function CreditCardPayoffCalculator() {
  const [mode, setMode] = useState<"payment" | "months">("payment");

  // Mode 1: Fixed payment
  const [balance1, setBalance1] = useState("");
  const [apr1, setApr1] = useState("");
  const [monthlyPayment1, setMonthlyPayment1] = useState("");
  const [result1, setResult1] = useState<PayoffResult | null>(null);
  const [error1, setError1] = useState("");

  // Mode 2: Fixed months
  const [balance2, setBalance2] = useState("");
  const [apr2, setApr2] = useState("");
  const [targetMonths, setTargetMonths] = useState("");
  const [result2, setResult2] = useState<{ requiredPayment: number; totalInterest: number; totalPaid: number } | null>(null);

  const [copied, setCopied] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  const calculateByPayment = () => {
    setError1("");
    const bal = parseFloat(balance1);
    const apr = parseFloat(apr1);
    const payment = parseFloat(monthlyPayment1);

    if (!bal || !apr || !payment) return;

    const res = calculatePayoff(bal, apr, payment);
    if (!res) {
      setError1("Monthly payment is too low! It must exceed the monthly interest charge.");
      setResult1(null);
      return;
    }
    setResult1(res);
    setShowSchedule(false);
  };

  const calculateByMonths = () => {
    const bal = parseFloat(balance2);
    const apr = parseFloat(apr2);
    const months = parseFloat(targetMonths);

    if (!bal || !apr || !months) return;

    const requiredPayment = calculateRequiredPayment(bal, apr, months);
    const totalPaid = requiredPayment * months;
    const totalInterest = totalPaid - bal;

    setResult2({
      requiredPayment: Math.round(requiredPayment * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalPaid: Math.round(totalPaid * 100) / 100,
    });
  };

  const handleCopy = () => {
    const res = result1;
    if (!res) return;
    const text = `Months to Payoff: ${res.monthsToPayoff}\nTotal Interest: $${res.totalInterest.toFixed(2)}\nTotal Paid: $${res.totalPaid.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result1) return;
    const headers = "Month,Payment ($),Principal ($),Interest ($),Balance ($)";
    const rows = result1.schedule.map(
      (s) => `${s.month},${s.payment.toFixed(2)},${s.principal.toFixed(2)},${s.interest.toFixed(2)},${s.balance.toFixed(2)}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "credit-card-payoff.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Tabs value={mode} onValueChange={(v) => setMode(v as "payment" | "months")}>
        <TabsList className="w-full">
          <TabsTrigger value="payment" className="flex-1">
            <CreditCard className="w-4 h-4 mr-1" /> By Monthly Payment
          </TabsTrigger>
          <TabsTrigger value="months" className="flex-1">
            <Clock className="w-4 h-4 mr-1" /> By Target Months
          </TabsTrigger>
        </TabsList>

        <TabsContent value="payment" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" /> Current Balance
              </Label>
              <Input
                type="number"
                placeholder="e.g. 5000"
                value={balance1}
                onChange={(e) => setBalance1(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Percent className="w-4 h-4" /> APR (%)
              </Label>
              <Input
                type="number"
                placeholder="e.g. 24.99"
                value={apr1}
                onChange={(e) => setApr1(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Monthly Payment ($)</Label>
              <Input
                type="number"
                placeholder="e.g. 200"
                value={monthlyPayment1}
                onChange={(e) => setMonthlyPayment1(e.target.value)}
              />
            </div>
          </div>

          {error1 && (
            <div className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 p-3 rounded-md text-sm">
              {error1}
            </div>
          )}

          <Button onClick={calculateByPayment} className="w-full">
            <Calculator className="w-4 h-4 mr-2" /> Calculate Payoff
          </Button>

          {result1 && (
            <Card className="border-2">
              <CardContent className="p-6 space-y-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Months to Pay Off</div>
                  <div className="text-4xl font-bold text-green-600">{result1.monthsToPayoff}</div>
                  <div className="text-sm text-muted-foreground">
                    ({Math.floor(result1.monthsToPayoff / 12)} years, {result1.monthsToPayoff % 12} months)
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result1.balance.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Balance</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold text-orange-600">${result1.totalInterest.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Total Interest</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result1.totalPaid.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Total Paid</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result1.monthlyPayment.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Monthly Payment</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-center flex-wrap">
                  <Badge variant="secondary">
                    Interest is {((result1.totalInterest / result1.balance) * 100).toFixed(1)}% of balance
                  </Badge>
                  <Badge variant="destructive">
                    APR: {result1.apr}%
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

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSchedule(!showSchedule)}
                  className="w-full"
                >
                  {showSchedule ? "Hide" : "Show"} Amortization Schedule
                </Button>

                {showSchedule && (
                  <div className="max-h-96 overflow-y-auto rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead>Payment ($)</TableHead>
                          <TableHead>Principal ($)</TableHead>
                          <TableHead>Interest ($)</TableHead>
                          <TableHead>Balance ($)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result1.schedule.map((row) => (
                          <TableRow key={row.month}>
                            <TableCell>{row.month}</TableCell>
                            <TableCell>{row.payment.toFixed(2)}</TableCell>
                            <TableCell>{row.principal.toFixed(2)}</TableCell>
                            <TableCell className="text-red-500">{row.interest.toFixed(2)}</TableCell>
                            <TableCell>{row.balance.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="months" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" /> Current Balance
              </Label>
              <Input
                type="number"
                placeholder="e.g. 5000"
                value={balance2}
                onChange={(e) => setBalance2(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Percent className="w-4 h-4" /> APR (%)
              </Label>
              <Input
                type="number"
                placeholder="e.g. 24.99"
                value={apr2}
                onChange={(e) => setApr2(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Clock className="w-4 h-4" /> Payoff In (Months)
              </Label>
              <Input
                type="number"
                placeholder="e.g. 12"
                value={targetMonths}
                onChange={(e) => setTargetMonths(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={calculateByMonths} className="w-full">
            <Calculator className="w-4 h-4 mr-2" /> Calculate Required Payment
          </Button>

          {result2 && (
            <Card className="border-2">
              <CardContent className="p-6 space-y-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Required Monthly Payment</div>
                  <div className="text-4xl font-bold text-green-600">${result2.requiredPayment.toFixed(2)}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    to pay off in {targetMonths} months
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${parseFloat(balance2).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Balance</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold text-orange-600">${result2.totalInterest.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Total Interest</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result2.totalPaid.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Total Paid</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-center">
                  <Badge variant="secondary">
                    Pay ${(result2.requiredPayment * 2).toFixed(2)}/mo to finish in ~{Math.ceil(parseFloat(targetMonths) / 2)} months
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
