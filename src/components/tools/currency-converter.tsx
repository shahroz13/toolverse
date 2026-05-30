"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRightLeft, Copy, CheckCircle, DollarSign, Info } from "lucide-react";

const EXCHANGE_RATES: Record<string, { rate: number; name: string; flag: string }> = {
  USD: { rate: 1.0, name: "US Dollar", flag: "🇺🇸" },
  EUR: { rate: 0.92, name: "Euro", flag: "🇪🇺" },
  GBP: { rate: 0.79, name: "British Pound", flag: "🇬🇧" },
  PKR: { rate: 278.5, name: "Pakistani Rupee", flag: "🇵🇰" },
  INR: { rate: 83.5, name: "Indian Rupee", flag: "🇮🇳" },
  SAR: { rate: 3.75, name: "Saudi Riyal", flag: "🇸🇦" },
  AED: { rate: 3.67, name: "UAE Dirham", flag: "🇦🇪" },
  AUD: { rate: 1.54, name: "Australian Dollar", flag: "🇦🇺" },
  CAD: { rate: 1.36, name: "Canadian Dollar", flag: "🇨🇦" },
  CHF: { rate: 0.88, name: "Swiss Franc", flag: "🇨🇭" },
  CNY: { rate: 7.24, name: "Chinese Yuan", flag: "🇨🇳" },
  JPY: { rate: 150.5, name: "Japanese Yen", flag: "🇯🇵" },
  KRW: { rate: 1335.0, name: "South Korean Won", flag: "🇰🇷" },
  SGD: { rate: 1.34, name: "Singapore Dollar", flag: "🇸🇬" },
  HKD: { rate: 7.82, name: "Hong Kong Dollar", flag: "🇭🇰" },
  MXN: { rate: 17.15, name: "Mexican Peso", flag: "🇲🇽" },
  BRL: { rate: 4.97, name: "Brazilian Real", flag: "🇧🇷" },
  ZAR: { rate: 18.6, name: "South African Rand", flag: "🇿🇦" },
  TRY: { rate: 30.2, name: "Turkish Lira", flag: "🇹🇷" },
  RUB: { rate: 92.5, name: "Russian Ruble", flag: "🇷🇺" },
  SEK: { rate: 10.45, name: "Swedish Krona", flag: "🇸🇪" },
  NOK: { rate: 10.65, name: "Norwegian Krone", flag: "🇳🇴" },
  DKK: { rate: 6.88, name: "Danish Krone", flag: "🇩🇰" },
  PLN: { rate: 4.02, name: "Polish Zloty", flag: "🇵🇱" },
  THB: { rate: 35.5, name: "Thai Baht", flag: "🇹🇭" },
  MYR: { rate: 4.72, name: "Malaysian Ringgit", flag: "🇲🇾" },
  PHP: { rate: 56.2, name: "Philippine Peso", flag: "🇵🇭" },
  IDR: { rate: 15750.0, name: "Indonesian Rupiah", flag: "🇮🇩" },
  EGP: { rate: 30.9, name: "Egyptian Pound", flag: "🇪🇬" },
  NGN: { rate: 1550.0, name: "Nigerian Naira", flag: "🇳🇬" },
  BDT: { rate: 110.5, name: "Bangladeshi Taka", flag: "🇧🇩" },
};

const currencyCodes = Object.keys(EXCHANGE_RATES).sort((a, b) => {
  if (a === "USD") return -1;
  if (b === "USD") return 1;
  return a.localeCompare(b);
});

export function CurrencyConverter() {
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const num = parseFloat(amount) || 0;
    const fromRate = EXCHANGE_RATES[fromCurrency]?.rate || 1;
    const toRate = EXCHANGE_RATES[toCurrency]?.rate || 1;

    const inUSD = num / fromRate;
    const converted = inUSD * toRate;

    const reverseRate = fromRate / toRate;
    const forwardRate = toRate / fromRate;

    return { converted, reverseRate, forwardRate, inUSD };
  }, [amount, fromCurrency, toCurrency]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleCopy = () => {
    const text = `${amount} ${fromCurrency} = ${result.converted.toFixed(4)} ${toCurrency}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatAmount = (val: number, code: string) => {
    const currency = EXCHANGE_RATES[code];
    if (!currency) return val.toFixed(2);
    if (code === "JPY" || code === "KRW" || code === "IDR") return val.toFixed(0);
    if (currency.rate > 100) return val.toFixed(2);
    return val.toFixed(4);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <DollarSign className="w-4 h-4" /> Amount
          </Label>
          <Input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
          <div className="space-y-2">
            <Label>From</Label>
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {currencyCodes.map((code) => (
                  <SelectItem key={code} value={code}>
                    {EXCHANGE_RATES[code].flag} {code} - {EXCHANGE_RATES[code].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" size="icon" onClick={handleSwap} className="mb-0.5">
            <ArrowRightLeft className="w-4 h-4" />
          </Button>

          <div className="space-y-2">
            <Label>To</Label>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {currencyCodes.map((code) => (
                  <SelectItem key={code} value={code}>
                    {EXCHANGE_RATES[code].flag} {code} - {EXCHANGE_RATES[code].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Card className="border-2">
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <div className="text-sm text-muted-foreground">
              {EXCHANGE_RATES[fromCurrency].flag} {parseFloat(amount || "0").toLocaleString()} {fromCurrency}
            </div>
            <div className="text-4xl font-bold text-green-600 mt-1">
              {EXCHANGE_RATES[toCurrency].flag} {formatAmount(result.converted, toCurrency)} {toCurrency}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="text-center bg-muted/50 rounded-lg p-3">
              <div className="text-sm font-bold">{result.forwardRate.toFixed(4)}</div>
              <div className="text-xs text-muted-foreground">
                {fromCurrency}/{toCurrency} rate
              </div>
            </div>
            <div className="text-center bg-muted/50 rounded-lg p-3">
              <div className="text-sm font-bold">{result.reverseRate.toFixed(4)}</div>
              <div className="text-xs text-muted-foreground">
                {toCurrency}/{fromCurrency} rate
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <Badge variant="secondary" className="gap-1">
              <Info className="w-3 h-3" />
              Mid-market rate (approximate)
            </Badge>
          </div>

          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>1 {fromCurrency}</span>
              <span>{formatAmount(result.forwardRate, toCurrency)} {toCurrency}</span>
            </div>
            <div className="flex justify-between">
              <span>1 {toCurrency}</span>
              <span>{formatAmount(result.reverseRate, fromCurrency)} {fromCurrency}</span>
            </div>
            <div className="flex justify-between">
              <span>Mid-value in USD</span>
              <span>${result.inUSD.toFixed(4)}</span>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={handleCopy} className="w-full">
            {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
            {copied ? "Copied!" : "Copy Conversion"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
