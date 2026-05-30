"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, Clock } from "lucide-react";

type CronField = "minute" | "hour" | "dayOfMonth" | "month" | "dayOfWeek";

interface Preset {
  name: string;
  expression: string;
  description: string;
}

const presets: Preset[] = [
  { name: "Every minute", expression: "* * * * *", description: "Runs every minute" },
  { name: "Every 5 minutes", expression: "*/5 * * * *", description: "Runs every 5 minutes" },
  { name: "Every 15 minutes", expression: "*/15 * * * *", description: "Runs every 15 minutes" },
  { name: "Every 30 minutes", expression: "*/30 * * * *", description: "Runs every 30 minutes" },
  { name: "Hourly", expression: "0 * * * *", description: "Runs at the start of every hour" },
  { name: "Every 6 hours", expression: "0 */6 * * *", description: "Runs every 6 hours" },
  { name: "Daily at midnight", expression: "0 0 * * *", description: "Runs at 00:00 every day" },
  { name: "Daily at 9 AM", expression: "0 9 * * *", description: "Runs at 09:00 every day" },
  { name: "Weekdays at 9 AM", expression: "0 9 * * 1-5", description: "Runs at 09:00 Monday-Friday" },
  { name: "Weekly (Sunday)", expression: "0 0 * * 0", description: "Runs at midnight every Sunday" },
  { name: "Monthly (1st)", expression: "0 0 1 * *", description: "Runs at midnight on the 1st of every month" },
  { name: "Yearly (Jan 1)", expression: "0 0 1 1 *", description: "Runs at midnight on January 1st" },
];

const months = [
  { value: "1", label: "January" }, { value: "2", label: "February" },
  { value: "3", label: "March" }, { value: "4", label: "April" },
  { value: "5", label: "May" }, { value: "6", label: "June" },
  { value: "7", label: "July" }, { value: "8", label: "August" },
  { value: "9", label: "September" }, { value: "10", label: "October" },
  { value: "11", label: "November" }, { value: "12", label: "December" },
];

const weekdays = [
  { value: "0", label: "Sunday" }, { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" }, { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" }, { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
];

function describeCron(fields: Record<CronField, string>): string {
  const [minute, hour, dayOfMonth, month, dayOfWeek] = [
    fields.minute, fields.hour, fields.dayOfMonth, fields.month, fields.dayOfWeek,
  ];

  const parts: string[] = [];

  // Time
  if (minute === "*" && hour === "*") {
    parts.push("Every minute");
  } else if (hour === "*") {
    if (minute.startsWith("*/")) {
      parts.push(`Every ${minute.slice(2)} minutes`);
    } else {
      parts.push(`At minute ${minute} of every hour`);
    }
  } else if (minute === "*") {
    if (hour.startsWith("*/")) {
      parts.push(`Every minute during every ${hour.slice(2)}th hour`);
    } else {
      parts.push(`Every minute past hour ${hour}`);
    }
  } else {
    if (hour.startsWith("*/")) {
      parts.push(`At minute ${minute}, every ${hour.slice(2)} hours`);
    } else {
      const h = parseInt(hour);
      const m = parseInt(minute);
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
      parts.push(`At ${h12}:${m.toString().padStart(2, "0")} ${ampm}`);
    }
  }

  // Day of month
  if (dayOfMonth !== "*") {
    if (dayOfMonth.startsWith("*/")) {
      parts.push(`every ${dayOfMonth.slice(2)} days`);
    } else {
      parts.push(`on day ${dayOfMonth} of the month`);
    }
  }

  // Month
  if (month !== "*") {
    if (month.startsWith("*/")) {
      parts.push(`every ${month.slice(2)} months`);
    } else {
      const monthNames = month.split(",").map((m) => {
        const idx = parseInt(m) - 1;
        return months[idx]?.label || m;
      });
      parts.push(`in ${monthNames.join(", ")}`);
    }
  }

  // Day of week
  if (dayOfWeek !== "*") {
    if (dayOfWeek.includes("-")) {
      const [start, end] = dayOfWeek.split("-").map(Number);
      const names = [];
      for (let i = start; i <= end; i++) {
        names.push(weekdays.find((w) => w.value === String(i))?.label || String(i));
      }
      parts.push(`on ${names.join(" through ")}`);
    } else if (dayOfWeek.includes(",")) {
      const names = dayOfWeek.split(",").map(
        (d) => weekdays.find((w) => w.value === d)?.label || d
      );
      parts.push(`on ${names.join(", ")}`);
    } else {
      const dayName = weekdays.find((w) => w.value === dayOfWeek)?.label || dayOfWeek;
      parts.push(`on ${dayName}`);
    }
  }

  return parts.join(", ");
}

function getNextExecutions(expression: string, count: number = 5): Date[] {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) return [];

  const [minuteStr, hourStr, dayOfMonthStr, monthStr, dayOfWeekStr] = parts;

  const matches = (val: string, target: number, min: number, max: number): boolean => {
    if (val === "*") return true;
    if (val.startsWith("*/")) {
      const step = parseInt(val.slice(2));
      return step > 0 && (target - min) % step === 0;
    }
    return val.split(",").some((v) => {
      if (v.includes("-")) {
        const [start, end] = v.split("-").map(Number);
        return target >= start && target <= end;
      }
      return parseInt(v) === target;
    });
  };

  const results: Date[] = [];
  const now = new Date();
  now.setSeconds(0, 0);
  now.setMinutes(now.getMinutes() + 1);

  // Cap iterations to prevent infinite loops
  let iter = 0;
  const maxIter = 525600; // 1 year of minutes

  while (results.length < count && iter < maxIter) {
    iter++;
    if (
      matches(minuteStr, now.getMinutes(), 0, 59) &&
      matches(hourStr, now.getHours(), 0, 23) &&
      matches(dayOfMonthStr, now.getDate(), 1, 31) &&
      matches(monthStr, now.getMonth() + 1, 1, 12) &&
      matches(dayOfWeekStr, now.getDay(), 0, 6)
    ) {
      results.push(new Date(now));
    }
    now.setMinutes(now.getMinutes() + 1);
  }

  return results;
}

export function CronExpressionGenerator() {
  const [fields, setFields] = useState<Record<CronField, string>>({
    minute: "*",
    hour: "*",
    dayOfMonth: "*",
    month: "*",
    dayOfWeek: "*",
  });
  const [copied, setCopied] = useState(false);

  const expression = useMemo(() => {
    return `${fields.minute} ${fields.hour} ${fields.dayOfMonth} ${fields.month} ${fields.dayOfWeek}`;
  }, [fields]);

  const description = useMemo(() => {
    try {
      return describeCron(fields);
    } catch {
      return "Unable to parse expression";
    }
  }, [fields]);

  const nextExecutions = useMemo(() => getNextExecutions(expression), [expression]);

  const updateField = (field: CronField, value: string) => {
    setFields((prev) => ({ ...prev, [field]: value }));
  };

  const applyPreset = (preset: Preset) => {
    const parts = preset.expression.split(" ");
    setFields({
      minute: parts[0],
      hour: parts[1],
      dayOfMonth: parts[2],
      month: parts[3],
      dayOfWeek: parts[4],
    });
  };

  const copyExpression = () => {
    navigator.clipboard.writeText(expression);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fieldConfigs: { key: CronField; label: string; placeholder: string; helpText: string }[] = [
    { key: "minute", label: "Minute", placeholder: "*", helpText: "0-59" },
    { key: "hour", label: "Hour", placeholder: "*", helpText: "0-23" },
    { key: "dayOfMonth", label: "Day of Month", placeholder: "*", helpText: "1-31" },
    { key: "month", label: "Month", placeholder: "*", helpText: "1-12" },
    { key: "dayOfWeek", label: "Day of Week", placeholder: "*", helpText: "0-6 (Sun-Sat)" },
  ];

  return (
    <div className="space-y-6">
      {/* Expression Display */}
      <div className="space-y-2">
        <Label>Cron Expression</Label>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-muted/50 p-4 rounded-lg font-mono text-2xl text-center tracking-wider select-all">
            {expression}
          </div>
          <Button variant="outline" size="lg" onClick={copyExpression}>
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Human-Readable Description */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <p className="text-sm font-medium">{description}</p>
        </CardContent>
      </Card>

      {/* Presets */}
      <div className="space-y-2">
        <Label>Common Presets</Label>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.name}
              variant={preset.expression === expression ? "default" : "outline"}
              size="sm"
              onClick={() => applyPreset(preset)}
              className="text-xs"
            >
              {preset.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Field Inputs */}
      <div className="space-y-3">
        <Label>Custom Expression</Label>
        <div className="flex items-center gap-1 mb-2">
          {fieldConfigs.map((fc, i) => (
            <span key={fc.key} className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground font-mono">{fc.label}</span>
              {i < fieldConfigs.length - 1 && <span className="text-xs text-muted-foreground mx-1">|</span>}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {fieldConfigs.map((fc) => (
            <div key={fc.key} className="space-y-1">
              <Input
                value={fields[fc.key]}
                onChange={(e) => updateField(fc.key, e.target.value)}
                placeholder={fc.placeholder}
                className="font-mono text-center"
              />
              <p className="text-[10px] text-center text-muted-foreground">{fc.helpText}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="text-xs">*</Badge> = any
          <Badge variant="secondary" className="text-xs">*/5</Badge> = every 5
          <Badge variant="secondary" className="text-xs">1,3,5</Badge> = list
          <Badge variant="secondary" className="text-xs">1-5</Badge> = range
        </div>
      </div>

      {/* Next Executions */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Next 5 Executions
        </Label>
        <div className="space-y-1">
          {nextExecutions.length > 0 ? (
            nextExecutions.map((date, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/50 p-2 rounded text-sm font-mono">
                <Badge variant="outline" className="text-xs w-6 justify-center">{i + 1}</Badge>
                {date.toLocaleString()}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Unable to compute next executions. Check expression validity.</p>
          )}
        </div>
      </div>
    </div>
  );
}
