"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountValue, setDiscountValue] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [taxRate, setTaxRate] = useState("");
  const [result, setResult] = useState<{
    savings: number; finalPrice: number; discountAmount: number; priceAfterDiscount: number; taxAmount: number;
  } | null>(null);

  const calculate = () => {
    const price = parseFloat(originalPrice);
    const discount = parseFloat(discountValue);
    const tax = parseFloat(taxRate) || 0;
    if (isNaN(price) || isNaN(discount)) return;

    const discountAmount = discountType === "percent" ? (price * discount) / 100 : discount;
    const priceAfterDiscount = price - discountAmount;
    const taxAmount = (priceAfterDiscount * tax) / 100;
    const finalPrice = priceAfterDiscount + taxAmount;

    setResult({
      savings: discountAmount,
      finalPrice: Math.max(0, finalPrice),
      discountAmount,
      priceAfterDiscount: Math.max(0, priceAfterDiscount),
      taxAmount,
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Original Price ($)</Label>
          <Input type="number" placeholder="e.g. 99.99" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Discount</Label>
          <div className="flex gap-2">
            <Input type="number" placeholder="e.g. 20" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
            <Select value={discountType} onValueChange={(v) => setDiscountType(v as "percent" | "fixed")}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">% Off</SelectItem>
                <SelectItem value="fixed">$ Off</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Tax Rate % (optional)</Label>
          <Input type="number" placeholder="e.g. 8.5" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
        </div>
      </div>

      <Button onClick={calculate} className="w-full">Calculate Discount</Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-3">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Final Price</div>
              <div className="text-4xl font-bold text-green-600">${result.finalPrice.toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-xl font-bold text-red-500">-${result.savings.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">You Save</div>
              </div>
              <div className="text-center bg-muted/50 rounded-lg p-3">
                <div className="text-xl font-bold">${result.priceAfterDiscount.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">After Discount</div>
              </div>
              {result.taxAmount > 0 && (
                <>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-xl font-bold">${result.taxAmount.toFixed(2)}</div>
                    <div className="text-xs text-muted-foreground">Tax Amount</div>
                  </div>
                  <div className="text-center bg-muted/50 rounded-lg p-3">
                    <div className="text-xl font-bold text-green-600">{((result.savings / parseFloat(originalPrice)) * 100).toFixed(1)}%</div>
                    <div className="text-xs text-muted-foreground">Total Discount</div>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
