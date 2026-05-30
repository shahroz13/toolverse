"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Globe, Plus, X, Clock, MapPin } from "lucide-react";

interface CityClock {
  id: string;
  city: string;
  timezone: string;
  country: string;
}

const PRESET_CITIES: CityClock[] = [
  { id: "new-york", city: "New York", timezone: "America/New_York", country: "USA" },
  { id: "london", city: "London", timezone: "Europe/London", country: "UK" },
  { id: "dubai", city: "Dubai", timezone: "Asia/Dubai", country: "UAE" },
  { id: "karachi", city: "Karachi", timezone: "Asia/Karachi", country: "Pakistan" },
  { id: "mumbai", city: "Mumbai", timezone: "Asia/Kolkata", country: "India" },
  { id: "tokyo", city: "Tokyo", timezone: "Asia/Tokyo", country: "Japan" },
  { id: "sydney", city: "Sydney", timezone: "Australia/Sydney", country: "Australia" },
  { id: "paris", city: "Paris", timezone: "Europe/Paris", country: "France" },
  { id: "berlin", city: "Berlin", timezone: "Europe/Berlin", country: "Germany" },
  { id: "moscow", city: "Moscow", timezone: "Europe/Moscow", country: "Russia" },
  { id: "beijing", city: "Beijing", timezone: "Asia/Shanghai", country: "China" },
  { id: "los-angeles", city: "Los Angeles", timezone: "America/Los_Angeles", country: "USA" },
  { id: "chicago", city: "Chicago", timezone: "America/Chicago", country: "USA" },
  { id: "sao-paulo", city: "São Paulo", timezone: "America/Sao_Paulo", country: "Brazil" },
  { id: "singapore", city: "Singapore", timezone: "Asia/Singapore", country: "Singapore" },
  { id: "seoul", city: "Seoul", timezone: "Asia/Seoul", country: "South Korea" },
  { id: "cairo", city: "Cairo", timezone: "Africa/Cairo", country: "Egypt" },
  { id: "istanbul", city: "Istanbul", timezone: "Europe/Istanbul", country: "Turkey" },
  { id: "bangkok", city: "Bangkok", timezone: "Asia/Bangkok", country: "Thailand" },
  { id: "jakarta", city: "Jakarta", timezone: "Asia/Jakarta", country: "Indonesia" },
];

export function WorldClock() {
  const [activeCities, setActiveCities] = useState<CityClock[]>([
    PRESET_CITIES[0],
    PRESET_CITIES[1],
    PRESET_CITIES[4],
    PRESET_CITIES[5],
    PRESET_CITIES[6],
  ]);
  const [now, setNow] = useState(Date.now());
  const [showPresets, setShowPresets] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addCity = (city: CityClock) => {
    if (!activeCities.find((c) => c.id === city.id)) {
      setActiveCities((prev) => [...prev, city]);
    }
    setShowPresets(false);
  };

  const removeCity = (id: string) => {
    setActiveCities((prev) => prev.filter((c) => c.id !== id));
  };

  const getTimeForZone = (timezone: string): string => {
    return new Date(now).toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const getDateForZone = (timezone: string): string => {
    return new Date(now).toLocaleDateString("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getOffsetLabel = (timezone: string): string => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        timeZoneName: "shortOffset",
      });
      const parts = formatter.formatToParts(new Date(now));
      const offsetPart = parts.find((p) => p.type === "timeZoneName");
      return offsetPart?.value || timezone;
    } catch {
      return timezone;
    }
  };

  const isDayTime = (timezone: string): boolean => {
    const hour = parseInt(
      new Date(now).toLocaleTimeString("en-US", {
        timeZone: timezone,
        hour: "numeric",
        hour12: false,
      })
    );
    return hour >= 6 && hour < 18;
  };

  const availablePresets = PRESET_CITIES.filter(
    (c) => !activeCities.find((a) => a.id === c.id)
  );

  return (
    <div className="space-y-6">
      {/* Header with add button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          <span className="font-semibold text-lg">World Clock</span>
          <Badge variant="secondary">{activeCities.length} cities</Badge>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowPresets(!showPresets)}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Add City
        </Button>
      </div>

      {/* Preset Cities */}
      {showPresets && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-3">Select a city to add:</p>
            <div className="flex flex-wrap gap-2">
              {availablePresets.map((city) => (
                <Button
                  key={city.id}
                  variant="secondary"
                  size="sm"
                  onClick={() => addCity(city)}
                  className="gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  {city.city}
                </Button>
              ))}
            </div>
            {availablePresets.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">All cities added!</p>
            )}
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Clock Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeCities.map((city) => {
          const isDay = isDayTime(city.timezone);
          return (
            <Card key={city.id} className="relative group">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{isDay ? "☀️" : "🌙"}</span>
                      <h3 className="font-semibold">{city.city}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground">{city.country}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeCity(city.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>

                <div className="text-3xl font-bold font-mono tracking-tight">
                  {getTimeForZone(city.timezone)}
                </div>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-muted-foreground">
                    {getDateForZone(city.timezone)}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {getOffsetLabel(city.timezone)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {activeCities.length === 0 && (
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No cities added. Click &quot;Add City&quot; to get started.</p>
        </div>
      )}
    </div>
  );
}
