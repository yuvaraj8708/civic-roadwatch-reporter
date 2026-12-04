import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Camera, CheckCircle2, MapPin, Search } from "lucide-react";
import heroRoadImg from "@/assets/road-hero.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Be Fixed — Report Road Problems Fast" },
      { name: "description", content: "Snap a photo, pin the location, and report potholes, flooding, or broken streetlights in under two minutes." },
      { property: "og:title", content: "Be Fixed — Report Road Problems Fast" },
      { property: "og:description", content: "Snap a photo, pin the location, and report potholes, flooding, or broken streetlights in under two minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [quickRef, setQuickRef] = useState("");

  function handleQuickTrack(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = quickRef.trim();
    void navigate({ to: "/track", search: { ref: trimmed || undefined } });
  }

  return (
    <div>
      {/* Full-bleed hero with deep navy overlay */}
      <section className="relative overflow-hidden bg-surface-navy text-surface-navy-foreground">
        <img
          src={heroRoadImg}
          alt="Clean city street and crosswalk in morning light"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, color-mix(in oklch, var(--surface-navy) 92%, transparent) 0%, color-mix(in oklch, var(--surface-navy) 72%, transparent) 60%, color-mix(in oklch, var(--teal) 28%, transparent) 100%)",
          }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-xs font-semibold tracking-widest uppercase text-teal">
              Citizen Road Reporting
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
              Spot a road hazard. Get it logged in two minutes.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-surface-navy-foreground/85 sm:text-lg">
              Upload a photo, drop a pin or type the street address, and receive a reference number to follow the repair status.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                size="lg"
                className="h-12 bg-teal px-6 text-base font-semibold text-teal-foreground transition-transform hover:bg-teal/90 active:scale-[0.98]"
              >
                <Link to="/report">
                  Report a road issue
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 border-surface-navy-foreground/30 bg-surface-navy/40 px-6 text-base font-semibold text-surface-navy-foreground hover:bg-surface-navy-foreground/10 hover:text-surface-navy-foreground"
              >
                <Link to="/track" search={{ ref: undefined }}>
                  Track a report
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-18">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Three steps to report a problem
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          <div className="space-y-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-bold text-foreground">1. Describe & snap a photo</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Choose the issue type—pothole, flooding, damaged surface, or broken streetlight—and flag urgent hazards.
            </p>
          </div>
          <div className="space-y-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-bold text-foreground">2. Share the location</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Drop a pin on the map, use GPS, or switch to manual address entry if map access isn’t available.
            </p>
          </div>
          <div className="space-y-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-bold text-foreground">3. Track by reference</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Get an instant reference number on submission and check progress any time on the tracking page.
            </p>
          </div>
        </div>
      </section>

      {/* Quick track band */}
      <section className="border-t border-border bg-secondary/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Already have a reference number?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the latest status of your submitted road report.
            </p>
          </div>
          <form onSubmit={handleQuickTrack} className="flex w-full max-w-sm gap-2">
            <Input
              value={quickRef}
              onChange={(e) => setQuickRef(e.target.value)}
              placeholder="e.g. RD-2026-4182"
              aria-label="Report reference number"
              className="bg-card"
            />
            <Button type="submit" className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90">
              <Search className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Track
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
