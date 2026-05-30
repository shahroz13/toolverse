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
import { Calculator, DollarSign, Copy, CheckCircle, Users, Receipt } from "lucide-react";

type FilingStatus = "single" | "married" | "head";

interface BracketResult {
  range: string;
  rate: number;
  taxableInBracket: number;
  taxInBracket: number;
}

interface TaxResult {
  grossIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  federalTax: number;
  effectiveRate: number;
  marginalRate: number;
  takeHomePay: number;
  monthlyTakeHome: number;
  bracketBreakdown: BracketResult[];
}

const TAX_BRACKETS_2024: Record<FilingStatus, { min: number; max: number; rate: number }[]> = {
  single: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
  married: [
    { min: 0, max: 23200, rate: 0.10 },
    { min: 23200, max: 94300, rate: 0.12 },
    { min: 94300, max: 201050, rate: 0.22 },
    { min: 201050, max: 383900, rate: 0.24 },
    { min: 383900, max: 487450, rate: 0.32 },
    { min: 487450, max: 731200, rate: 0.35 },
    { min: 731200, max: Infinity, rate: 0.37 },
  ],
  head: [
    { min: 0, max: 16550, rate: 0.10 },
    { min: 16550, max: 63100, rate: 0.12 },
    { min: 63100, max: 100500, rate: 0.22 },
    { min: 100500, max: 191950, rate: 0.24 },
    { min: 191950, max: 243700, rate: 0.32 },
    { min: 243700, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
};

const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 14600,
  married: 29200,
  head: 21900,
};

export function SalaryTaxCalculator() {
  const [grossSalary, setGrossSalary] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState<"annual" | "monthly">("annual");
  const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");
  const [deductionType, setDeductionType] = useState<"standard" | "custom">("standard");
  const [customDeduction, setCustomDeduction] = useState("");
  const [result, setResult] = useState<TaxResult | null>(null);
  const [copied, setCopied] = useState(false);

  const calculate = () => {
    const rawSalary = parseFloat(grossSalary);
    if (!rawSalary) return;

    const annualGross = salaryPeriod === "monthly" ? rawSalary * 12 : rawSalary;
    const deductions =
      deductionType === "standard"
        ? STANDARD_DEDUCTION[filingStatus]
        : parseFloat(customDeduction) || 0;

    const taxableIncome = Math.max(0, annualGross - deductions);
    const brackets = TAX_BRACKETS_2024[filingStatus];

    let totalTax = 0;
    let marginalRate = 0;
    const bracketBreakdown: BracketResult[] = [];

    for (const bracket of brackets) {
      if (taxableIncome <= bracket.min) break;

      const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
      const taxInBracket = taxableInBracket * bracket.rate;
      totalTax += taxInBracket;
      marginalRate = bracket.rate;

      const maxLabel = bracket.max === Infinity ? "and above" : `$${bracket.max.toLocaleString()}`;
      bracketBreakdown.push({
        range: `$${bracket.min.toLocaleString()} - ${maxLabel}`,
        rate: bracket.rate * 100,
        taxableInBracket,
        taxInBracket,
      });
    }

    const effectiveRate = annualGross > 0 ? (totalTax / annualGross) * 100 : 0;
    const takeHomePay = annualGross - totalTax;
    const monthlyTakeHome = takeHomePay / 12;

    setResult({
      grossIncome: annualGross,
      totalDeductions: deductions,
      taxableIncome,
      federalTax: totalTax,
      effectiveRate,
      marginalRate: marginalRate * 100,
      takeHomePay,
      monthlyTakeHome,
      bracketBreakdown,
    });
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `Federal Tax: $${result.federalTax.toFixed(2)}\nEffective Rate: ${result.effectiveRate.toFixed(2)}%\nTake-Home: $${result.takeHomePay.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Gross Salary
          </Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="e.g. 85000"
              value={grossSalary}
              onChange={(e) => setGrossSalary(e.target.value)}
              className="flex-1"
            />
            <Select value={salaryPeriod} onValueChange={(v) => setSalaryPeriod(v as "annual" | "monthly")}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="annual">Annual</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Users className="w-4 h-4" /> Filing Status
          </Label>
          <Select value={filingStatus} onValueChange={(v) => setFilingStatus(v as FilingStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Single</SelectItem>
              <SelectItem value="married">Married Filing Jointly</SelectItem>
              <SelectItem value="head">Head of Household</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Receipt className="w-4 h-4" /> Deduction Type
          </Label>
          <Select value={deductionType} onValueChange={(v) => setDeductionType(v as "standard" | "custom")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">
                Standard (${STANDARD_DEDUCTION[filingStatus].toLocaleString()})
              </SelectItem>
              <SelectItem value="custom">Custom Deduction</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {deductionType === "custom" && (
          <div className="space-y-2">
            <Label>Custom Deduction Amount ($)</Label>
            <Input
              type="number"
              placeholder="e.g. 20000"
              value={customDeduction}
              onChange={(e) => setCustomDeduction(e.target.value)}
            />
          </div>
        )}
      </div>

      <Button onClick={calculate} className="w-full">
        <Calculator className="w-4 h-4 mr-2" /> Calculate Tax
      </Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Annual Take-Home Pay</div>
              <div className="text-4xl font-bold text-green-600">${result.takeHomePay.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground mt-1">
                ${result.monthlyTakeHome.toFixed(2)} / month
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">${result.grossIncome.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Gross Income</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold text-red-500">${result.federalTax.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Federal Tax</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">{result.effectiveRate.toFixed(2)}%</div>
                <div className="text-xs text-muted-foreground">Effective Rate</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-bold">{result.marginalRate}%</div>
                <div className="text-xs text-muted-foreground">Marginal Rate</div>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center flex-wrap">
              <Badge variant="secondary">
                Deductions: ${result.totalDeductions.toLocaleString()}
              </Badge>
              <Badge variant="secondary">
                Taxable: ${result.taxableIncome.toLocaleString()}
              </Badge>
            </div>

            <Button variant="outline" size="sm" onClick={handleCopy} className="w-full">
              {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? "Copied!" : "Copy Summary"}
            </Button>

            <Separator />

            <div>
              <h4 className="text-sm font-semibold mb-2">Tax Bracket Breakdown (2024)</h4>
              <div className="max-h-80 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bracket Range</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Taxable Amount</TableHead>
                      <TableHead>Tax Owed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.bracketBreakdown.map((bracket, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-xs">{bracket.range}</TableCell>
                        <TableCell>{bracket.rate}%</TableCell>
                        <TableCell>${bracket.taxableInBracket.toFixed(2)}</TableCell>
                        <TableCell className="text-red-500">${bracket.taxInBracket.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-bold bg-muted/50">
                      <TableCell colSpan={2}>Total</TableCell>
                      <TableCell>${result.taxableIncome.toFixed(2)}</TableCell>
                      <TableCell className="text-red-500">${result.federalTax.toFixed(2)}</TableCell>
                    </TableRow>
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
