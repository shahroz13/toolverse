"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Globe, MapPin, Clock, Wifi, Building2, RefreshCw, Loader2, Copy, Check } from "lucide-react";

interface IpInfo {
  ip: string;
  city: string;
  region: string;
  country_name: string;
  country_code: string;
  timezone: string;
  isp: string;
  latitude: number;
  longitude: number;
  org: string;
  postal: string;
  asn: string;
}

export function IpAddressLookup() {
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchIpInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://ipapi.co/json/");
      if (!res.ok) throw new Error("Failed to fetch IP information");
      const data = await res.json();
      setIpInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIpInfo();
  }, []);

  const handleCopyIp = () => {
    if (!ipInfo?.ip) return;
    navigator.clipboard.writeText(ipInfo.ip);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateTextMap = (lat: number, lon: number): string[] => {
    const map: string[] = [];
    const latIdx = Math.round((90 - lat) / 15);
    const lonIdx = Math.round((lon + 180) / 15);

    for (let r = 0; r < 13; r++) {
      let row = "";
      for (let c = 0; c < 25; c++) {
        if (r === latIdx && c === lonIdx) {
          row += "📍";
        } else if (r === 0 || r === 12 || c === 0 || c === 24) {
          row += "·";
        } else {
          row += " ";
        }
      }
      map.push(row);
    }
    return map;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Detecting your IP address...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 space-y-4">
        <p className="text-red-500">{error}</p>
        <Button onClick={fetchIpInfo} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!ipInfo) return null;

  const textMap = generateTextMap(ipInfo.latitude, ipInfo.longitude);

  return (
    <div className="space-y-6">
      {/* IP Address Header */}
      <Card className="border-2">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Your IP Address</p>
                <p className="text-2xl font-bold font-mono">{ipInfo.ip}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{ipInfo.country_code}</Badge>
              <Button variant="outline" size="sm" onClick={handleCopyIp}>
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Location</span>
            </div>
            <p className="font-semibold">{ipInfo.city}, {ipInfo.region}</p>
            <p className="text-sm text-muted-foreground">{ipInfo.country_name}</p>
            {ipInfo.postal && <p className="text-sm text-muted-foreground">Postal: {ipInfo.postal}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Timezone</span>
            </div>
            <p className="font-semibold">{ipInfo.timezone}</p>
            <p className="text-sm text-muted-foreground">Current time: {new Date().toLocaleTimeString("en-US", { timeZone: ipInfo.timezone })}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Wifi className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">ISP</span>
            </div>
            <p className="font-semibold">{ipInfo.isp || "N/A"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Organization</span>
            </div>
            <p className="font-semibold">{ipInfo.org || "N/A"}</p>
            {ipInfo.asn && <p className="text-sm text-muted-foreground">ASN: {ipInfo.asn}</p>}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Approximate Location on Text Map */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="font-medium">Approximate Location</span>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 font-mono text-xs leading-relaxed overflow-x-auto">
            {textMap.map((row, i) => (
              <div key={i} className="whitespace-pre">{row}</div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Coordinates: {ipInfo.latitude.toFixed(4)}°, {ipInfo.longitude.toFixed(4)}°
          </p>
        </CardContent>
      </Card>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={fetchIpInfo} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Info
        </Button>
      </div>
    </div>
  );
}
