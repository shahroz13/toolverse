"use client";

import { useState, useMemo } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, AlertTriangle, CheckCircle2, Clock, Shield } from "lucide-react";

interface JwtHeader {
  alg?: string;
  typ?: string;
  [key: string]: unknown;
}

interface JwtPayload {
  exp?: number;
  iat?: number;
  nbf?: number;
  iss?: string;
  sub?: string;
  aud?: string | string[];
  [key: string]: unknown;
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  if (pad) base64 += "=".repeat(4 - pad);
  try {
    return decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
  } catch {
    return atob(base64);
  }
}

function parseJwt(token: string): {
  header: JwtHeader | null;
  payload: JwtPayload | null;
  signature: string | null;
  error: string | null;
} {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return { header: null, payload: null, signature: null, error: "Invalid JWT: must have 3 parts separated by dots" };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0])) as JwtHeader;
    const payload = JSON.parse(base64UrlDecode(parts[1])) as JwtPayload;
    const signature = parts[2];
    return { header, payload, signature, error: null };
  } catch (e) {
    return { header: null, payload: null, signature: null, error: `Failed to parse JWT: ${e instanceof Error ? e.message : "Unknown error"}` };
  }
}

function formatTimestamp(ts: number): string {
  try {
    const date = new Date(ts * 1000);
    return date.toLocaleString();
  } catch {
    return "Invalid date";
  }
}

function isExpired(payload: JwtPayload | null): boolean | null {
  if (!payload?.exp) return null;
  return Date.now() / 1000 > payload.exp;
}

export function JwtDecoder() {
  const [token, setToken] = useState("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MjQ5MjQ4MDB9.4S6qX7F8r5LzG3dN9mW2vK8jH5tY6bQ0pA1cE3fR7uI");
  const [copied, setCopied] = useState<string | null>(null);

  const parsed = useMemo(() => parseJwt(token), [token]);

  const expired = isExpired(parsed.payload);

  const copyValue = (value: string, id: string) => {
    navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatJson = (obj: unknown): string => {
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return "Invalid JSON";
    }
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="space-y-2">
        <Label>JWT Token</Label>
        <Textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste your JWT token here..."
          className="min-h-[100px] font-mono text-sm break-all"
        />
      </div>

      {/* Validation Status */}
      {token.trim() && (
        <Card className={parsed.error ? "border-red-500/50" : "border-green-500/50"}>
          <CardContent className="p-3 flex items-center gap-2">
            {parsed.error ? (
              <>
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-sm text-red-600">{parsed.error}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span className="text-sm text-green-600">Valid JWT structure</span>
                {parsed.header?.alg && (
                  <Badge variant="secondary" className="ml-2">
                    <Shield className="w-3 h-3 mr-1" />
                    {parsed.header.alg}
                  </Badge>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {parsed.header && parsed.payload && (
        <>
          {/* Expiry Info */}
          {parsed.payload.exp && (
            <Card className={expired ? "border-red-500/50" : "border-green-500/50"}>
              <CardContent className="p-3 flex items-center gap-2">
                <Clock className={`w-5 h-5 ${expired ? "text-red-500" : "text-green-500"}`} />
                <span className={`text-sm ${expired ? "text-red-600" : "text-green-600"}`}>
                  {expired ? "Token expired" : "Token not expired"}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  Expires: {formatTimestamp(parsed.payload.exp)}
                </span>
              </CardContent>
            </Card>
          )}

          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline">HEADER</Badge>
                <span className="text-xs text-muted-foreground">Algorithm & Token Type</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyValue(formatJson(parsed.header), "header")}
              >
                {copied === "header" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <pre className="bg-muted/50 p-4 rounded-lg font-mono text-sm overflow-x-auto select-all">
              {formatJson(parsed.header)}
            </pre>
          </div>

          {/* Payload */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline">PAYLOAD</Badge>
                <span className="text-xs text-muted-foreground">Data</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyValue(formatJson(parsed.payload), "payload")}
              >
                {copied === "payload" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <pre className="bg-muted/50 p-4 rounded-lg font-mono text-sm overflow-x-auto select-all">
              {formatJson(parsed.payload)}
            </pre>
          </div>

          {/* Known Claims */}
          <div className="space-y-2">
            <Label className="text-muted-foreground">Standard Claims</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {parsed.payload.iss && (
                <Card><CardContent className="p-2 text-sm"><strong>Issuer (iss):</strong> {String(parsed.payload.iss)}</CardContent></Card>
              )}
              {parsed.payload.sub && (
                <Card><CardContent className="p-2 text-sm"><strong>Subject (sub):</strong> {String(parsed.payload.sub)}</CardContent></Card>
              )}
              {parsed.payload.aud && (
                <Card><CardContent className="p-2 text-sm"><strong>Audience (aud):</strong> {Array.isArray(parsed.payload.aud) ? parsed.payload.aud.join(", ") : String(parsed.payload.aud)}</CardContent></Card>
              )}
              {parsed.payload.iat && (
                <Card><CardContent className="p-2 text-sm"><strong>Issued At (iat):</strong> {formatTimestamp(parsed.payload.iat)}</CardContent></Card>
              )}
              {parsed.payload.nbf && (
                <Card><CardContent className="p-2 text-sm"><strong>Not Before (nbf):</strong> {formatTimestamp(parsed.payload.nbf)}</CardContent></Card>
              )}
              {parsed.payload.exp && (
                <Card><CardContent className="p-2 text-sm"><strong>Expires (exp):</strong> {formatTimestamp(parsed.payload.exp)}</CardContent></Card>
              )}
            </div>
          </div>

          {/* Signature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline">SIGNATURE</Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => parsed.signature && copyValue(parsed.signature, "signature")}
              >
                {copied === "signature" ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg font-mono text-sm break-all select-all">
              {parsed.signature}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
