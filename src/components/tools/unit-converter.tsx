"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

type UnitCategory = "length" | "weight" | "temperature" | "area" | "volume" | "speed" | "data" | "time";

interface UnitDef {
  name: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const unitData: Record<UnitCategory, { label: string; units: Record<string, UnitDef> }> = {
  length: {
    label: "Length",
    units: {
      m: { name: "Meter (m)", toBase: (v) => v, fromBase: (v) => v },
      km: { name: "Kilometer (km)", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      cm: { name: "Centimeter (cm)", toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      mm: { name: "Millimeter (mm)", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      mi: { name: "Mile (mi)", toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      yd: { name: "Yard (yd)", toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      ft: { name: "Foot (ft)", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      in: { name: "Inch (in)", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    },
  },
  weight: {
    label: "Weight",
    units: {
      kg: { name: "Kilogram (kg)", toBase: (v) => v, fromBase: (v) => v },
      g: { name: "Gram (g)", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      mg: { name: "Milligram (mg)", toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
      lb: { name: "Pound (lb)", toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
      oz: { name: "Ounce (oz)", toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
      t: { name: "Metric Ton (t)", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    },
  },
  temperature: {
    label: "Temperature",
    units: {
      c: { name: "Celsius (°C)", toBase: (v) => v, fromBase: (v) => v },
      f: { name: "Fahrenheit (°F)", toBase: (v) => (v - 32) * 5 / 9, fromBase: (v) => v * 9 / 5 + 32 },
      k: { name: "Kelvin (K)", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    },
  },
  area: {
    label: "Area",
    units: {
      m2: { name: "Square Meter (m²)", toBase: (v) => v, fromBase: (v) => v },
      km2: { name: "Square Kilometer (km²)", toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
      ft2: { name: "Square Foot (ft²)", toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
      acre: { name: "Acre", toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
      ha: { name: "Hectare", toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
    },
  },
  volume: {
    label: "Volume",
    units: {
      l: { name: "Liter (L)", toBase: (v) => v, fromBase: (v) => v },
      ml: { name: "Milliliter (mL)", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      gal: { name: "US Gallon", toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
      qt: { name: "US Quart", toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353 },
      cup: { name: "US Cup", toBase: (v) => v * 0.236588, fromBase: (v) => v / 0.236588 },
    },
  },
  speed: {
    label: "Speed",
    units: {
      mps: { name: "Meters/sec (m/s)", toBase: (v) => v, fromBase: (v) => v },
      kmh: { name: "Km/hour", toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      mph: { name: "Miles/hour", toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      kn: { name: "Knot", toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    },
  },
  data: {
    label: "Digital Storage",
    units: {
      b: { name: "Byte (B)", toBase: (v) => v, fromBase: (v) => v },
      kb: { name: "Kilobyte (KB)", toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      mb: { name: "Megabyte (MB)", toBase: (v) => v * 1048576, fromBase: (v) => v / 1048576 },
      gb: { name: "Gigabyte (GB)", toBase: (v) => v * 1073741824, fromBase: (v) => v / 1073741824 },
      tb: { name: "Terabyte (TB)", toBase: (v) => v * 1099511627776, fromBase: (v) => v / 1099511627776 },
    },
  },
  time: {
    label: "Time",
    units: {
      s: { name: "Second", toBase: (v) => v, fromBase: (v) => v },
      min: { name: "Minute", toBase: (v) => v * 60, fromBase: (v) => v / 60 },
      hr: { name: "Hour", toBase: (v) => v * 3600, fromBase: (v) => v / 3600 },
      day: { name: "Day", toBase: (v) => v * 86400, fromBase: (v) => v / 86400 },
      wk: { name: "Week", toBase: (v) => v * 604800, fromBase: (v) => v / 604800 },
      mo: { name: "Month (30d)", toBase: (v) => v * 2592000, fromBase: (v) => v / 2592000 },
      yr: { name: "Year (365d)", toBase: (v) => v * 31536000, fromBase: (v) => v / 31536000 },
    },
  },
};

export function UnitConverter() {
  const categories = Object.keys(unitData) as UnitCategory[];
  const [category, setCategory] = useState<UnitCategory>("length");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");
  const [fromValue, setFromValue] = useState("1");
  const [toValue, setToValue] = useState("");

  const convert = (val: string, from: string, to: string) => {
    const v = parseFloat(val);
    if (isNaN(v)) { setToValue(""); return; }
    const base = unitData[category].units[from].toBase(v);
    const result = unitData[category].units[to].fromBase(base);
    setToValue(result.toPrecision(10).replace(/\.?0+$/, ""));
  };

  const handleCategoryChange = (cat: UnitCategory) => {
    setCategory(cat);
    const units = Object.keys(unitData[cat].units);
    setFromUnit(units[0]);
    setToUnit(units[1] || units[0]);
    setFromValue("1");
    setToValue("");
  };

  const handleFromChange = (val: string) => {
    setFromValue(val);
    convert(val, fromUnit, toUnit);
  };

  const swap = () => {
    const tmpUnit = fromUnit;
    const tmpVal = fromValue;
    setFromUnit(toUnit);
    setToUnit(tmpUnit);
    setFromValue(toValue);
    convert(toValue, toUnit, tmpUnit);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              category === cat ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
            }`}
          >
            {unitData[cat].label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div className="space-y-2">
              <Label>From</Label>
              <Select value={fromUnit} onValueChange={(v) => { setFromUnit(v); convert(fromValue, v, toUnit); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(unitData[category].units).map(([key, def]) => (
                    <SelectItem key={key} value={key}>{def.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                value={fromValue}
                onChange={(e) => handleFromChange(e.target.value)}
                placeholder="Enter value"
              />
            </div>
            <button
              onClick={swap}
              className="h-10 w-10 rounded-full border-2 flex items-center justify-center hover:bg-muted transition-colors self-center"
              aria-label="Swap units"
            >
              ⇄
            </button>
            <div className="space-y-2">
              <Label>To</Label>
              <Select value={toUnit} onValueChange={(v) => { setToUnit(v); convert(fromValue, fromUnit, v); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(unitData[category].units).map(([key, def]) => (
                    <SelectItem key={key} value={key}>{def.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="text"
                readOnly
                value={toValue}
                placeholder="Result"
                className="bg-muted/30 font-semibold"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
