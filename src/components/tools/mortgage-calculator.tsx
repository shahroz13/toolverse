"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calculator,
  DollarSign,
  Percent,
  Home,
  Shield,
  Landmark,
  Copy,
  Download,
  CheckCircle,
} from "lucide-react";

interface MortgageResult {
  homePrice: number;
  downPayment: number;
  downPaymentPercent: number;
  loanAmount: number;
  loanTermYears: number;
  interestRate: number;
  monthlyPrincipalInterest: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyPMI: number;
  totalMonthlyPayment: number;
  totalInterest: number;
  totalPropertyTax: number;
  totalInsurance: number;
  totalPMI: number;
  totalCost: number;
  schedule: {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    propertyTax: number;
    insurance: number;
    pmi: number;
    balance: number;
  }[];
}

export function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState("");
  const [downPaymentValue, setDownPaymentValue] = useState("");
  const [downPaymentType, setDownPaymentType] = useState<"percent" | "dollars">("percent");
  const [loanTerm, setLoanTerm] = useState("30");
  const [interestRate, setInterestRate] = useState("");
  const [propertyTax, setPropertyTax] = useState("");
  const [insurance, setInsurance] = useState("");
  const [result, setResult] = useState<MortgageResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("summary");

  const calculate = () => {
    const price = parseFloat(homePrice);
    const rate = parseFloat(interestRate);
    const term = parseFloat(loanTerm);

    if (!price || !rate || !term) return;

    // Calculate down payment
    let downPay: number;
    if (downPaymentType === "percent") {
      const pct = parseFloat(downPaymentValue) || 20;
      downPay = (price * pct) / 100;
    } else {
      downPay = parseFloat(downPaymentValue) || 0;
    }

    const loanAmount = price - downPay;
    const downPayPercent = (downPay / price) * 100;

    if (loanAmount <= 0) return;

    const monthlyRate = rate / 100 / 12;
    const n = term * 12;

    // Monthly P&I
    let monthlyPI: number;
    if (monthlyRate === 0) {
      monthlyPI = loanAmount / n;
    } else {
      monthlyPI =
        (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, n)) /
        (Math.pow(1 + monthlyRate, n) - 1);
    }

    // Annual costs
    const annualTax = parseFloat(propertyTax) || 0;
    const annualInsurance = parseFloat(insurance) || 0;
    const monthlyTax = annualTax / 12;
    const monthlyIns = annualInsurance / 12;

    // PMI (Private Mortgage Insurance) - required if down payment < 20%
    const pmiRate = downPayPercent < 20 ? 0.005 : 0; // ~0.5% annually
    const monthlyPMI = (loanAmount * pmiRate) / 12;

    const totalMonthly = monthlyPI + monthlyTax + monthlyIns + monthlyPMI;

    // Amortization schedule
    const schedule: MortgageResult["schedule"] = [];
    let balance = loanAmount;
    let pmiMonths = 0;

    for (let i = 1; i <= n; i++) {
      const interestPart = balance * monthlyRate;
      const principalPart = monthlyPI - interestPart;
      balance -= principalPart;
      if (balance < 0) balance = 0;

      // PMI drops off when balance reaches 78% of original loan
      const pmi = balance > loanAmount * 0.78 ? monthlyPMI : 0;
      if (pmi > 0) pmiMonths = i;

      schedule.push({
        month: i,
        payment: monthlyPI + monthlyTax + monthlyIns + pmi,
        principal: principalPart,
        interest: interestPart,
        propertyTax: monthlyTax,
        insurance: monthlyIns,
        pmi,
        balance,
      });
    }

    const totalInterest = monthlyPI * n - loanAmount;
    const totalPropertyTax = annualTax * term;
    const totalInsurance = annualInsurance * term;
    const totalPMI = monthlyPMI * pmiMonths;

    setResult({
      homePrice: price,
      downPayment: downPay,
      downPaymentPercent,
      loanAmount,
      loanTermYears: term,
      interestRate: rate,
      monthlyPrincipalInterest: monthlyPI,
      monthlyPropertyTax: monthlyTax,
      monthlyInsurance: monthlyIns,
      monthlyPMI,
      totalMonthlyPayment: totalMonthly,
      totalInterest,
      totalPropertyTax,
      totalInsurance,
      totalPMI,
      totalCost: monthlyPI * n + totalPropertyTax + totalInsurance + totalPMI + downPay,
      schedule,
    });
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `Monthly Payment: $${result.totalMonthlyPayment.toFixed(2)}\nP&I: $${result.monthlyPrincipalInterest.toFixed(2)}\nTotal Interest: $${result.totalInterest.toFixed(2)}\nTotal Cost: $${result.totalCost.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const headers = "Month,Payment ($),Principal ($),Interest ($),Tax ($),Insurance ($),PMI ($),Balance ($)";
    const rows = result.schedule.map(
      (s) =>
        `${s.month},${s.payment.toFixed(2)},${s.principal.toFixed(2)},${s.interest.toFixed(2)},${s.propertyTax.toFixed(2)},${s.insurance.toFixed(2)},${s.pmi.toFixed(2)},${s.balance.toFixed(2)}`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mortgage-amortization.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Home className="w-4 h-4" /> Home Price
          </Label>
          <Input
            type="number"
            placeholder="e.g. 350000"
            value={homePrice}
            onChange={(e) => setHomePrice(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Down Payment</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder={downPaymentType === "percent" ? "e.g. 20" : "e.g. 70000"}
              value={downPaymentValue}
              onChange={(e) => setDownPaymentValue(e.target.value)}
              className="flex-1"
            />
            <Select
              value={downPaymentType}
              onValueChange={(v) => setDownPaymentType(v as "percent" | "dollars")}
            >
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">% </SelectItem>
                <SelectItem value="dollars">$</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Landmark className="w-4 h-4" /> Loan Term
          </Label>
          <Select value={loanTerm} onValueChange={setLoanTerm}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 Years</SelectItem>
              <SelectItem value="20">20 Years</SelectItem>
              <SelectItem value="30">30 Years</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Percent className="w-4 h-4" /> Interest Rate (%)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 6.5"
            value={interestRate}
            onChange={(e) => setInterestRate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Annual Property Tax ($)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 3500"
            value={propertyTax}
            onChange={(e) => setPropertyTax(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Shield className="w-4 h-4" /> Annual Home Insurance ($)
          </Label>
          <Input
            type="number"
            placeholder="e.g. 1200"
            value={insurance}
            onChange={(e) => setInsurance(e.target.value)}
          />
        </div>
      </div>

      <Button onClick={calculate} className="w-full">
        <Calculator className="w-4 h-4 mr-2" /> Calculate Mortgage
      </Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Monthly Payment (PITI)</div>
              <div className="text-4xl font-bold text-green-600">
                ${result.totalMonthlyPayment.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                Principal & Interest + Tax + Insurance
                {result.monthlyPMI > 0 ? " + PMI" : ""}
              </div>
            </div>

            <Separator />

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                <TabsTrigger value="summary" className="flex-1">
                  Summary
                </TabsTrigger>
                <TabsTrigger value="breakdown" className="flex-1">
                  Breakdown
                </TabsTrigger>
                <TabsTrigger value="schedule" className="flex-1">
                  Amortization
                </TabsTrigger>
              </TabsList>

              <TabsContent value="summary" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result.loanAmount.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Loan Amount</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result.downPayment.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">
                      Down Payment ({result.downPaymentPercent.toFixed(1)}%)
                    </div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold text-orange-600">
                      ${result.totalInterest.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Interest</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">
                      ${result.totalCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Cost of Loan</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">{result.loanTermYears} yr</div>
                    <div className="text-xs text-muted-foreground">Loan Term</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">{result.interestRate}%</div>
                    <div className="text-xs text-muted-foreground">Interest Rate</div>
                  </div>
                </div>

                {result.monthlyPMI > 0 && (
                  <div className="flex items-center gap-2 justify-center flex-wrap">
                    <Badge variant="destructive">
                      PMI: ${result.monthlyPMI.toFixed(2)}/mo (down payment &lt; 20%)
                    </Badge>
                    <Badge variant="secondary">
                      Total PMI: ${result.totalPMI.toFixed(2)}
                    </Badge>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopy} className="flex-1">
                    {copied ? (
                      <CheckCircle className="w-4 h-4 mr-1" />
                    ) : (
                      <Copy className="w-4 h-4 mr-1" />
                    )}
                    {copied ? "Copied!" : "Copy Summary"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload} className="flex-1">
                    <Download className="w-4 h-4 mr-1" /> Download CSV
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="breakdown" className="space-y-4 mt-4">
                <h4 className="text-sm font-semibold">Monthly Payment Breakdown</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-600" />
                      <span className="text-sm">Principal & Interest</span>
                    </div>
                    <span className="font-bold">${result.monthlyPrincipalInterest.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      <span className="text-sm">Property Tax</span>
                    </div>
                    <span className="font-bold">${result.monthlyPropertyTax.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-purple-500" />
                      <span className="text-sm">Home Insurance</span>
                    </div>
                    <span className="font-bold">${result.monthlyInsurance.toFixed(2)}</span>
                  </div>
                  {result.monthlyPMI > 0 && (
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <span className="text-sm">PMI</span>
                      </div>
                      <span className="font-bold">${result.monthlyPMI.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <h4 className="text-sm font-semibold">Total Cost Over {result.loanTermYears} Years</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">${result.downPayment.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Down Payment</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">
                      ${(result.monthlyPrincipalInterest * result.loanTermYears * 12).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </div>
                    <div className="text-xs text-muted-foreground">P&I Payments</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold text-orange-600">
                      ${result.totalInterest.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Interest</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-lg font-bold">
                      ${(result.totalPropertyTax + result.totalInsurance + result.totalPMI).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </div>
                    <div className="text-xs text-muted-foreground">Tax + Ins + PMI</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-center">
                  <Badge variant="secondary">
                    Interest is{" "}
                    {((result.totalInterest / result.loanAmount) * 100).toFixed(1)}% of loan
                  </Badge>
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="space-y-4 mt-4">
                <h4 className="text-sm font-semibold">Amortization Schedule</h4>
                <div className="max-h-96 overflow-y-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Principal</TableHead>
                        <TableHead>Interest</TableHead>
                        <TableHead>Balance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.schedule.map((row) => (
                        <TableRow key={row.month}>
                          <TableCell>{row.month}</TableCell>
                          <TableCell>${row.payment.toFixed(2)}</TableCell>
                          <TableCell>${row.principal.toFixed(2)}</TableCell>
                          <TableCell className="text-red-500">${row.interest.toFixed(2)}</TableCell>
                          <TableCell>${row.balance.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
