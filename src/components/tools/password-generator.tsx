"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

export function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const generate = useCallback(() => {
    let chars = "";
    if (uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (numbers) chars += "0123456789";
    if (symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
    if (!chars) { chars = "abcdefghijklmnopqrstuvwxyz"; }

    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    const pwd = Array.from(array, (n) => chars[n % chars.length]).join("");
    setPassword(pwd);
    setHistory((prev) => [pwd, ...prev.slice(0, 4)]);
  }, [length, uppercase, lowercase, numbers, symbols]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStrength = () => {
    let pool = 0;
    if (uppercase) pool += 26;
    if (lowercase) pool += 26;
    if (numbers) pool += 10;
    if (symbols) pool += 28;
    const entropy = Math.log2(Math.pow(pool || 1, length));
    if (entropy < 40) return { label: "Weak", color: "bg-red-500", width: "25%" };
    if (entropy < 60) return { label: "Fair", color: "bg-yellow-500", width: "50%" };
    if (entropy < 80) return { label: "Strong", color: "bg-green-500", width: "75%" };
    return { label: "Very Strong", color: "bg-emerald-600", width: "100%" };
  };

  const strength = getStrength();

  return (
    <div className="space-y-4">
      {password && (
        <Card className="border-2">
          <CardContent className="p-4 space-y-3">
            <div className="font-mono text-lg break-all select-all bg-muted/50 p-3 rounded">
              {password}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div className={`h-full ${strength.color} transition-all duration-300`} style={{ width: strength.width }} />
              </div>
              <span className="text-sm font-medium">{strength.label}</span>
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Password Length: {length}</Label>
          </div>
          <Slider value={[length]} onValueChange={(v) => setLength(v[0])} min={4} max={128} step={1} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>4</span><span>128</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="uppercase">Uppercase (A-Z)</Label>
            <Switch id="uppercase" checked={uppercase} onCheckedChange={setUppercase} />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="lowercase">Lowercase (a-z)</Label>
            <Switch id="lowercase" checked={lowercase} onCheckedChange={setLowercase} />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="numbers">Numbers (0-9)</Label>
            <Switch id="numbers" checked={numbers} onCheckedChange={setNumbers} />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="symbols">Symbols (!@#$)</Label>
            <Switch id="symbols" checked={symbols} onCheckedChange={setSymbols} />
          </div>
        </div>

        <Button onClick={generate} className="w-full" size="lg">
          Generate Password
        </Button>
      </div>

      {history.length > 1 && (
        <div className="space-y-2">
          <Label className="text-muted-foreground">Recent Passwords</Label>
          <div className="space-y-1">
            {history.slice(1).map((p, i) => (
              <div key={i} className="font-mono text-xs bg-muted/50 p-2 rounded break-all">
                {p}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
