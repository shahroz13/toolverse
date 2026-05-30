"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function BmiCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [result, setResult] = useState<{ bmi: number; category: string; color: string; advice: string } | null>(null);

  const calculate = () => {
    let bmi = 0;
    if (unit === "metric") {
      const w = parseFloat(weight);
      const h = parseFloat(height) / 100; // cm to m
      if (!w || !h) return;
      bmi = w / (h * h);
    } else {
      const w = parseFloat(weight); // lbs
      const ft = parseFloat(heightFt) || 0;
      const inches = parseFloat(heightIn) || 0;
      const totalInches = ft * 12 + inches;
      if (!w || !totalInches) return;
      bmi = (w * 703) / (totalInches * totalInches);
    }

    let category = "";
    let color = "";
    let advice = "";

    if (bmi < 18.5) {
      category = "Underweight";
      color = "text-yellow-600";
      advice = "Consider consulting a healthcare professional about gaining weight through a balanced diet.";
    } else if (bmi < 25) {
      category = "Normal weight";
      color = "text-green-600";
      advice = "Great! You are within the healthy weight range. Maintain a balanced diet and regular exercise.";
    } else if (bmi < 30) {
      category = "Overweight";
      color = "text-orange-600";
      advice = "Consider increasing physical activity and improving dietary habits to reach a healthier weight.";
    } else {
      category = "Obese";
      color = "text-red-600";
      advice = "It is recommended to consult a healthcare professional for a personalized weight management plan.";
    }

    setResult({ bmi: Math.round(bmi * 10) / 10, category, color, advice });
  };

  const getCategoryPosition = () => {
    if (!result) return 0;
    const bmi = result.bmi;
    if (bmi < 18.5) return (bmi / 18.5) * 25;
    if (bmi < 25) return 25 + ((bmi - 18.5) / 6.5) * 25;
    if (bmi < 30) return 50 + ((bmi - 25) / 5) * 25;
    return 75 + Math.min(((bmi - 30) / 10) * 25, 25);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 mb-2">
        <Button variant={unit === "metric" ? "default" : "outline"} onClick={() => setUnit("metric")} size="sm">
          Metric (kg/cm)
        </Button>
        <Button variant={unit === "imperial" ? "default" : "outline"} onClick={() => setUnit("imperial")} size="sm">
          Imperial (lbs/ft)
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Weight ({unit === "metric" ? "kg" : "lbs"})</Label>
          <Input
            type="number"
            placeholder={unit === "metric" ? "e.g. 70" : "e.g. 154"}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>
        {unit === "metric" ? (
          <div className="space-y-2">
            <Label>Height (cm)</Label>
            <Input
              type="number"
              placeholder="e.g. 175"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Feet</Label>
              <Input type="number" placeholder="5" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Inches</Label>
              <Input type="number" placeholder="9" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} />
            </div>
          </div>
        )}
      </div>

      <Button onClick={calculate} className="w-full">Calculate BMI</Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-5xl font-bold">{result.bmi}</div>
              <div className={`text-lg font-semibold mt-1 ${result.color}`}>{result.category}</div>
            </div>
            <div className="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-yellow-400 via-green-400 via-50% via-orange-400 to-red-500">
              <div
                className="absolute top-0 w-1 h-full bg-black shadow-md transition-all duration-500"
                style={{ left: `${getCategoryPosition()}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Underweight</span>
              <span>Normal</span>
              <span>Overweight</span>
              <span>Obese</span>
            </div>
            <p className="text-sm text-muted-foreground">{result.advice}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
