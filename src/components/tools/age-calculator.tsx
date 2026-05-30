"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split("T")[0]);
  const [result, setResult] = useState<{
    years: number; months: number; days: number;
    totalDays: number; totalWeeks: number; totalMonths: number;
    nextBirthday: number; zodiac: string;
  } | null>(null);

  const calculate = () => {
    const birth = new Date(birthDate);
    const target = new Date(targetDate);
    if (isNaN(birth.getTime()) || isNaN(target.getTime()) || birth > target) return;

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((target.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    // Next birthday
    const nextBirthday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday <= target) {
      nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
    }
    const daysUntilBirthday = Math.ceil((nextBirthday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

    // Zodiac sign
    const zodiacSigns = [
      { name: "Capricorn", end: [1, 19] }, { name: "Aquarius", end: [2, 18] },
      { name: "Pisces", end: [3, 20] }, { name: "Aries", end: [4, 19] },
      { name: "Taurus", end: [5, 20] }, { name: "Gemini", end: [6, 20] },
      { name: "Cancer", end: [7, 22] }, { name: "Leo", end: [8, 22] },
      { name: "Virgo", end: [9, 22] }, { name: "Libra", end: [10, 22] },
      { name: "Scorpio", end: [11, 21] }, { name: "Sagittarius", end: [12, 21] },
      { name: "Capricorn", end: [12, 31] },
    ];
    const m = birth.getMonth() + 1;
    const d = birth.getDate();
    const zodiac = zodiacSigns.find((z) => m < z.end[0] || (m === z.end[0] && d <= z.end[1]))?.name || "Capricorn";

    setResult({ years, months, days, totalDays, totalWeeks, totalMonths, nextBirthday: daysUntilBirthday, zodiac });
  };

  const stats = result ? [
    { label: "Years", value: result.years },
    { label: "Months", value: result.months },
    { label: "Days", value: result.days },
    { label: "Total Months", value: result.totalMonths },
    { label: "Total Weeks", value: result.totalWeeks.toLocaleString() },
    { label: "Total Days", value: result.totalDays.toLocaleString() },
    { label: "Next Birthday", value: `${result.nextBirthday} days` },
    { label: "Zodiac Sign", value: result.zodiac },
  ] : [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date of Birth</Label>
          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Age at Date</Label>
          <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </div>
      </div>

      <Button onClick={calculate} className="w-full">Calculate Age</Button>

      {result && (
        <Card className="border-2">
          <CardContent className="p-6 space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold">
                {result.years} <span className="text-lg font-normal text-muted-foreground">years, </span>
                {result.months} <span className="text-lg font-normal text-muted-foreground">months, </span>
                {result.days} <span className="text-lg font-normal text-muted-foreground">days</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center bg-muted/50 rounded-lg p-3">
                  <div className="text-xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
