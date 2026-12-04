import { useState } from "react";
import { LocateFixed, MapPin, MapPinOff, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const STREETS_EW = ["Oakwood Ave", "Cedar Blvd", "Market St", "Pine St", "Riverside Blvd"];
const STREETS_NS = ["3rd St", "4th St", "5th St", "6th St", "7th St"];

interface LocationPickerProps {
  mode: "map" | "manual";
  address: string;
  landmark: string;
  coordinates: { lat: number; lng: number } | undefined;
  onModeChange: (mode: "map" | "manual") => void;
  onAddressChange: (address: string) => void;
  onLandmarkChange: (landmark: string) => void;
  onCoordinatesChange: (coords: { lat: number; lng: number } | undefined) => void;
  error?: string | undefined;
}

export function LocationPicker({
  mode,
  address,
  landmark,
  coordinates,
  onModeChange,
  onAddressChange,
  onLandmarkChange,
  onCoordinatesChange,
  error,
}: LocationPickerProps) {
  const [pinPos, setPinPos] = useState<{ x: number; y: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | undefined>();

  function handleMapClick(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const xRatio = Math.max(0.05, Math.min(0.95, (event.clientX - rect.left) / rect.width));
    const yRatio = Math.max(0.05, Math.min(0.95, (event.clientY - rect.top) / rect.height));
    setPinPos({ x: xRatio * 100, y: yRatio * 100 });

    const ew = STREETS_EW[Math.min(STREETS_EW.length - 1, Math.floor(yRatio * STREETS_EW.length))] ?? "Market St";
    const ns = STREETS_NS[Math.min(STREETS_NS.length - 1, Math.floor(xRatio * STREETS_NS.length))] ?? "5th St";
    const lat = Number((37.782 - yRatio * 0.014).toFixed(4));
    const lng = Number((-122.428 + xRatio * 0.018).toFixed(4));

    onCoordinatesChange({ lat, lng });
    onAddressChange(`${ew} & ${ns}`);
    setGeoMessage(undefined);
  }

  function handleUseMyLocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoMessage("Location services are unavailable in this browser. Enter the address manually below.");
      onModeChange("manual");
      return;
    }
    setLocating(true);
    setGeoMessage(undefined);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setPinPos({ x: 52, y: 46 });
        onCoordinatesChange({ lat, lng });
        if (!address.trim()) {
          onAddressChange(`GPS Pin (${lat}, ${lng})`);
        }
      },
      () => {
        setLocating(false);
        setGeoMessage("Couldn’t access your GPS location. Tap the map to place a pin or switch to manual address.");
      },
      { timeout: 6000 },
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-border bg-muted/50 p-1" role="tablist" aria-label="Location entry method">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "map"}
            onClick={() => onModeChange("map")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              mode === "map" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Map pin
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "manual"}
            onClick={() => onModeChange("manual")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              mode === "manual" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <MapPinOff className="h-3.5 w-3.5" aria-hidden="true" />
            Manual address
          </button>
        </div>

        {mode === "map" && (
          <Button type="button" variant="outline" size="sm" onClick={handleUseMyLocation} disabled={locating}>
            <LocateFixed className="mr-1.5 h-3.5 w-3.5 text-teal" aria-hidden="true" />
            {locating ? "Locating..." : "Use my location"}
          </Button>
        )}
      </div>

      {mode === "map" ? (
        <div className="space-y-2.5">
          <div
            role="button"
            tabIndex={0}
            aria-label="Interactive street map. Click or tap to place a pin at the road problem."
            onClick={handleMapClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPinPos({ x: 50, y: 50 });
                onCoordinatesChange({ lat: 37.775, lng: -122.419 });
                onAddressChange("Market St & 5th St");
              }
            }}
            className="relative h-48 w-full cursor-crosshair overflow-hidden rounded-xl border border-border bg-secondary/70 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {/* Clean civic street-grid prototype map */}
            <svg className="h-full w-full" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
              <rect width="400" height="200" fill="var(--secondary)" />
              <rect x="20" y="20" width="90" height="55" rx="4" fill="var(--card)" opacity="0.7" />
              <rect x="135" y="20" width="110" height="55" rx="4" fill="var(--card)" opacity="0.7" />
              <rect x="270" y="20" width="105" height="55" rx="4" fill="var(--card)" opacity="0.7" />
              <rect x="20" y="105" width="90" height="75" rx="4" fill="var(--card)" opacity="0.7" />
              <rect x="135" y="105" width="110" height="75" rx="4" fill="var(--accent)" opacity="0.55" />
              <rect x="270" y="105" width="105" height="75" rx="4" fill="var(--card)" opacity="0.7" />
              <path d="M0 90 H400 M0 165 H400 M122 0 V200 M258 0 V200" stroke="var(--border)" strokeWidth="8" />
              <path d="M0 90 H400 M122 0 V200 M258 0 V200" stroke="var(--card)" strokeWidth="1.5" strokeDasharray="6 6" />
            </svg>

            {pinPos ? (
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-all duration-150"
                style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-teal-foreground shadow-md ring-4 ring-teal/25">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            ) : (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-primary/90 px-3.5 py-1.5 text-xs font-medium text-primary-foreground shadow-sm">
                  Tap anywhere on the map to drop a pin
                </span>
              </div>
            )}

            <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-card/90 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              Prototype map · No live tile key
            </span>
          </div>

          {coordinates && (
            <p className="text-xs text-muted-foreground">
              Pinned coordinates: <span className="font-medium text-foreground">{coordinates.lat}, {coordinates.lng}</span>
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Map unavailable or turned off? Enter the street name, nearest house number, or intersection below.
        </p>
      )}

      {geoMessage && (
        <p className="text-xs font-medium text-muted-foreground">{geoMessage}</p>
      )}

      <div className="space-y-2">
        <Label htmlFor="report-address">Street address or intersection</Label>
        <Input
          id="report-address"
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="e.g., 420 Oakwood Ave or Market St & 5th St"
          aria-invalid={Boolean(error)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="report-landmark">
          Nearby landmark <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="report-landmark"
          value={landmark}
          onChange={(e) => onLandmarkChange(e.target.value)}
          placeholder="e.g., Outside the elementary school gate"
        />
      </div>

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}