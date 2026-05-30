"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Copy, Check, Shield, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";

function estimateCrackTime(password: string): string {
  if (!password) return "";
  let poolSize = 0;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 33;

  if (poolSize === 0) return "Instantly";

  const combinations = Math.pow(poolSize, password.length);
  const guessesPerSecond = 1e10;
  const seconds = combinations / guessesPerSecond / 2;

  if (seconds < 1) return "Instantly";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 31536000 * 1e6) return `${Math.round(seconds / 31536000 / 1000)} thousand years`;
  if (seconds < 31536000 * 1e9) return `${Math.round(seconds / 31536000 / 1e6)} million years`;
  if (seconds < 31536000 * 1e12) return `${Math.round(seconds / 31536000 / 1e9)} billion years`;
  return "Centuries+";
}

function getStrengthLevel(password: string): {
  level: number;
  label: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
} {
  if (!password) return { level: 0, label: "Enter a password", color: "", bgColor: "bg-muted", icon: <Shield className="w-5 h-5 text-muted-foreground" /> };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (!/(.)\1{2,}/.test(password)) score++;
  if (!/^[a-zA-Z]+$/.test(password) && !/^[0-9]+$/.test(password)) score++;

  if (score <= 3) return { level: 1, label: "Weak", color: "bg-red-500", bgColor: "bg-red-500", icon: <ShieldX className="w-5 h-5 text-red-500" /> };
  if (score <= 5) return { level: 2, label: "Fair", color: "bg-orange-500", bgColor: "bg-orange-500", icon: <ShieldAlert className="w-5 h-5 text-orange-500" /> };
  if (score <= 7) return { level: 3, label: "Strong", color: "bg-green-500", bgColor: "bg-green-500", icon: <ShieldCheck className="w-5 h-5 text-green-500" /> };
  return { level: 4, label: "Very Strong", color: "bg-emerald-600", bgColor: "bg-emerald-600", icon: <ShieldCheck className="w-5 h-5 text-emerald-600" /> };
}

export function PasswordStrengthChecker() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const strength = useMemo(() => getStrengthLevel(password), [password]);
  const crackTime = useMemo(() => estimateCrackTime(password), [password]);

  const checks = useMemo(() => [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "Uppercase letter (A-Z)", met: /[A-Z]/.test(password) },
    { label: "Lowercase letter (a-z)", met: /[a-z]/.test(password) },
    { label: "Number (0-9)", met: /[0-9]/.test(password) },
    { label: "Special character (!@#$...)", met: /[^a-zA-Z0-9]/.test(password) },
  ], [password]);

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const strengthPercent = strength.level * 25;

  return (
    <div className="space-y-6">
      {/* Password Input */}
      <div className="space-y-2">
        <Label htmlFor="password-input" className="text-base font-medium">Enter Password</Label>
        <div className="relative">
          <Input
            id="password-input"
            type={showPassword ? "text" : "password"}
            placeholder="Type your password here..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-20 text-base"
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handleCopy}
              disabled={!password}
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Strength Bar */}
      {password && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {strength.icon}
                <span className="font-semibold text-lg">{strength.label}</span>
              </div>
              {password && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Estimated crack time</p>
                  <p className="font-medium text-sm">{crackTime}</p>
                </div>
              )}
            </div>

            {/* Strength Bar */}
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${strength.bgColor} transition-all duration-500 ease-out rounded-full`}
                style={{ width: `${strengthPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Weak</span>
              <span>Fair</span>
              <span>Strong</span>
              <span>Very Strong</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Checklist */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Requirements</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {checks.map((check) => (
            <div key={check.label} className="flex items-center gap-2">
              <Checkbox checked={check.met} disabled className={check.met ? "border-green-500 data-[state=checked]:bg-green-500" : ""} />
              <span className={`text-sm ${check.met ? "text-green-600 dark:text-green-400 font-medium" : "text-muted-foreground"}`}>
                {check.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Password Length Info */}
      {password && (
        <div className="text-sm text-muted-foreground">
          Password length: <span className="font-medium text-foreground">{password.length}</span> characters
        </div>
      )}
    </div>
  );
}
