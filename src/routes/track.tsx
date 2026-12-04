import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, MapPin, Search } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  findReportByReference,
  getIssueLabel,
  SAMPLE_REPORTS,
  STATUS_STEPS,
  type RoadReport,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

const trackSearchSchema = z.object({
  ref: z.string().optional(),
});

export const Route = createFileRoute("/track")({
  validateSearch: (search) => trackSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Track a Report — Be Fixed" },
      { name: "description", content: "Check the status of a submitted road problem report using your reference number." },
      { property: "og:title", content: "Track a Report — Be Fixed" },
      { property: "og:description", content: "Check the status of a submitted road problem report using your reference number." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrackPage,
});

function TrackPage() {
  const { ref: initialRef } = Route.useSearch();
  const [query, setQuery] = useState(initialRef ?? "");
  const [searchedRef, setSearchedRef] = useState<string | null>(initialRef ?? null);
  const [report, setReport] = useState<RoadReport | null>(null);

  useEffect(() => {
    if (initialRef) {
      setQuery(initialRef);
      setSearchedRef(initialRef);
      setReport(findReportByReference(initialRef));
    }
  }, [initialRef]);

  function runLookup(reference: string) {
    const trimmed = reference.trim();
    setQuery(trimmed);
    setSearchedRef(trimmed || null);
    setReport(trimmed ? findReportByReference(trimmed) : null);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    runLookup(query);
  }

  const activeStepIndex = report
    ? STATUS_STEPS.findIndex((step) => step.id === report.status)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 animate-fade-up">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Track a report
        </h1>
        <p className="text-base text-muted-foreground">
          Enter the reference number from your confirmation screen to check its current status.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter reference number (e.g. RD-2026-4182)"
          aria-label="Report reference number"
          className="h-11 bg-card text-base"
        />
        <Button type="submit" className="h-11 bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">
          <Search className="mr-2 h-4 w-4" aria-hidden="true" />
          Check status
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Try a sample report:</span>
        {SAMPLE_REPORTS.map((sample) => (
          <button
            key={sample.referenceNumber}
            type="button"
            onClick={() => runLookup(sample.referenceNumber)}
            className="rounded-md border border-border bg-card px-2.5 py-1 font-medium text-foreground transition-colors hover:border-teal hover:bg-accent/50"
          >
            {sample.referenceNumber}
          </button>
        ))}
      </div>

      {searchedRef && !report && (
        <div role="status" className="mt-8 rounded-xl border border-border bg-card p-6 text-center">
          <p className="font-display text-lg font-bold text-foreground">
            No report found for “{searchedRef}”
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Double-check the reference number, or submit a new road report. Reports created in this prototype are stored only in this browser.
          </p>
          <Button asChild className="mt-4 bg-teal text-teal-foreground hover:bg-teal/90">
            <Link to="/report">Report a road issue</Link>
          </Button>
        </div>
      )}

      {report && (
        <article className="mt-8 space-y-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                Reference {report.referenceNumber}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-foreground">
                {getIssueLabel(report.issueType)}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {report.urgent && (
                <span className="inline-flex items-center gap-1 rounded-full bg-urgent-soft px-3 py-1 text-xs font-semibold text-urgent-foreground">
                  <AlertTriangle className="h-3.5 w-3.5 text-urgent" aria-hidden="true" />
                  Urgent hazard
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
                <Clock className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                {STATUS_STEPS[activeStepIndex]?.label ?? "Submitted"}
              </span>
            </div>
          </div>

          {/* Status progress timeline */}
          <ol className="grid gap-3 sm:grid-cols-4" aria-label="Report progress">
            {STATUS_STEPS.map((step, index) => {
              const done = index <= activeStepIndex;
              return (
                <li
                  key={step.id}
                  className={cn(
                    "rounded-xl border p-3 transition-colors",
                    done ? "border-teal/50 bg-accent/40" : "border-border bg-muted/30",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2
                      className={cn("h-4 w-4 shrink-0", done ? "text-teal" : "text-muted-foreground/40")}
                      aria-hidden="true"
                    />
                    <span className={cn("text-xs font-bold", done ? "text-foreground" : "text-muted-foreground")}>
                      {step.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
                </li>
              );
            })}
          </ol>

          <div className="rounded-xl bg-secondary/70 p-4 text-sm text-foreground">
            <p className="font-semibold">Latest update</p>
            <p className="mt-0.5 text-muted-foreground">{report.statusNote}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Location</p>
              <p className="flex items-start gap-1.5 text-sm font-medium text-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <span>{report.address}</span>
              </p>
              {report.landmark && <p className="text-xs text-muted-foreground">Landmark: {report.landmark}</p>}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</p>
              <p className="text-sm text-foreground">{report.description}</p>
            </div>
          </div>

          {report.photoDataUrl && (
            <div className="overflow-hidden rounded-xl border border-border">
              <img src={report.photoDataUrl} alt="Submitted road issue" className="max-h-64 w-full object-cover" />
            </div>
          )}

          <p className="border-t border-border pt-4 text-xs text-muted-foreground">
            {report.isSample
              ? "This is sample prototype data to demonstrate report tracking."
              : "Prototype notice: this report is stored locally in your browser and has not been transmitted to a city authority."}
          </p>
        </article>
      )}
    </div>
  );
}