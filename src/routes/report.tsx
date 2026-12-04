import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PhotoUpload } from "@/components/PhotoUpload";
import { LocationPicker } from "@/components/LocationPicker";
import {
  generateReferenceNumber,
  getIssueLabel,
  ISSUE_TYPES,
  reportFormSchema,
  saveReport,
  type IssueType,
  type RoadReport,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report a Road Issue — Be Fixed" },
      { name: "description", content: "Describe a road hazard, upload a photo, and share the location to get a tracking reference number." },
      { property: "og:title", content: "Report a Road Issue — Be Fixed" },
      { property: "og:description", content: "Describe a road hazard, upload a photo, and share the location to get a tracking reference number." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportPage,
});

interface FormErrors {
  issueType?: string | undefined;
  description?: string | undefined;
  address?: string | undefined;
  contactEmail?: string | undefined;
  photo?: string | undefined;
}

function ReportPage() {
  const [issueType, setIssueType] = useState<IssueType | "">("");
  const [urgent, setUrgent] = useState(false);
  const [description, setDescription] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [photoName, setPhotoName] = useState<string | undefined>();
  const [locationMode, setLocationMode] = useState<"map" | "manual">("map");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | undefined>();
  const [contactEmail, setContactEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<RoadReport | null>(null);

  // Calculate completion progress across the 3 core parts: issue+description, photo, location
  const completedParts =
    (issueType && description.trim().length >= 10 ? 1 : 0) +
    (photoDataUrl ? 1 : 0) +
    (address.trim().length >= 5 ? 1 : 0);
  const progressPercent = Math.round((completedParts / 3) * 100);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = reportFormSchema.safeParse({
      issueType: issueType || undefined,
      urgent,
      description,
      locationMode,
      address,
      landmark: landmark || undefined,
      contactEmail,
    });

    const nextErrors: FormErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormErrors | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
    }
    if (!photoDataUrl) {
      nextErrors.photo = "Upload a photo of the road problem so crews can assess it.";
    }

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      setErrors(nextErrors);
      toast.error("Please check the highlighted fields before submitting.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    window.setTimeout(() => {
      const now = new Date().toISOString();
      const newReport: RoadReport = {
        referenceNumber: generateReferenceNumber(),
        issueType: parsed.data.issueType,
        urgent: parsed.data.urgent,
        description: parsed.data.description,
        locationMode: parsed.data.locationMode,
        address: parsed.data.address,
        ...(parsed.data.landmark ? { landmark: parsed.data.landmark } : {}),
        ...(coordinates ? { coordinates } : {}),
        ...(photoDataUrl ? { photoDataUrl } : {}),
        ...(photoName ? { photoName } : {}),
        ...(parsed.data.contactEmail ? { contactEmail: parsed.data.contactEmail } : {}),
        status: "submitted",
        statusNote: "Logged locally in this prototype. Connect a city backend to dispatch repair crews.",
        createdAt: now,
        updatedAt: now,
      };
      saveReport(newReport);
      setSubmitting(false);
      setSubmittedReport(newReport);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 350);
  }

  function resetForm() {
    setIssueType("");
    setUrgent(false);
    setDescription("");
    setPhotoDataUrl(undefined);
    setPhotoName(undefined);
    setAddress("");
    setLandmark("");
    setCoordinates(undefined);
    setContactEmail("");
    setErrors({});
    setSubmittedReport(null);
  }

  if (submittedReport) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14 animate-fade-up">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-teal">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Report saved</h1>
              <p className="text-sm text-muted-foreground">Keep your reference number to check status later.</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/35 bg-accent/45 px-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Reference number
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold tracking-tight text-foreground">
                {submittedReport.referenceNumber}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(submittedReport.referenceNumber);
                toast.success("Reference number copied");
              }}
            >
              <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Copy
            </Button>
          </div>

          <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">Issue type</span>
              <span className="font-semibold text-foreground">{getIssueLabel(submittedReport.issueType)}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">Priority</span>
              <span className={cn("font-semibold", submittedReport.urgent ? "text-urgent-foreground" : "text-foreground")}>
                {submittedReport.urgent ? "Urgent safety hazard" : "Standard"}
              </span>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="text-muted-foreground">Location</span>
              <span className="text-right font-medium text-foreground">{submittedReport.address}</span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-urgent/40 bg-urgent-soft px-4 py-3 text-xs leading-relaxed text-urgent-foreground">
            <strong>Prototype notice:</strong> This report is saved in your browser for demonstration and has{" "}
            <strong>not</strong> been sent to a city authority. For an immediate road emergency, contact local emergency services.
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-11 flex-1 bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
              <Link to="/track" search={{ ref: submittedReport.referenceNumber }}>
                Track this report
              </Link>
            </Button>
            <Button type="button" variant="outline" className="h-11 flex-1" onClick={resetForm}>
              Submit another report
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12 animate-fade-up">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Report a road problem
        </h1>
        <p className="text-base text-muted-foreground">
          Share only the essentials: what’s wrong, a clear photo, and where it is.
        </p>
      </div>

      {/* Progress indicator */}
      <div className="mt-6 space-y-1.5" aria-label="Form completion progress">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>Form progress</span>
          <span>{completedParts} of 3 essentials ready</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-teal transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-8 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
        {/* 1. Problem details */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">1. What is the problem?</h2>

          <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Road problem type">
            {ISSUE_TYPES.map((item) => {
              const selected = issueType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setIssueType(item.id);
                    setErrors((prev) => ({ ...prev, issueType: undefined }));
                  }}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all",
                    selected
                      ? "border-teal bg-accent/55 ring-2 ring-teal/25"
                      : "border-border bg-background hover:border-primary/40",
                  )}
                >
                  <span className="text-sm font-semibold text-foreground">{item.label}</span>
                  <span className="mt-0.5 text-xs text-muted-foreground">{item.hint}</span>
                </button>
              );
            })}
          </div>
          {errors.issueType && (
            <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.issueType}</span>
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="report-description">Short description</Label>
            <Textarea
              id="report-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder="Describe the size, lane affected, or safety impact..."
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          {/* Urgent hazard toggle with warm amber accent */}
          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
              urgent ? "border-urgent bg-urgent-soft" : "border-border bg-muted/30 hover:bg-muted/50",
            )}
          >
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-urgent"
            />
            <div className="space-y-0.5">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <AlertTriangle className="h-4 w-4 text-urgent" aria-hidden="true" />
                Mark as urgent safety hazard
              </span>
              <span className="block text-xs text-muted-foreground">
                Use this if the issue blocks traffic, causes active flooding, or risks immediate injury.
              </span>
            </div>
          </label>
        </section>

        {/* 2. Photo */}
        <section className="space-y-3 border-t border-border pt-6">
          <h2 className="text-lg font-bold text-foreground">2. Upload a photo</h2>
          <PhotoUpload
            photoDataUrl={photoDataUrl}
            photoName={photoName}
            onChange={(url, name) => {
              setPhotoDataUrl(url);
              setPhotoName(name);
              setErrors((prev) => ({ ...prev, photo: undefined }));
            }}
            error={errors.photo}
          />
        </section>

        {/* 3. Location */}
        <section className="space-y-3 border-t border-border pt-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <MapPin className="h-5 w-5 text-teal" aria-hidden="true" />
            3. Where is the problem?
          </h2>
          <LocationPicker
            mode={locationMode}
            address={address}
            landmark={landmark}
            coordinates={coordinates}
            onModeChange={setLocationMode}
            onAddressChange={(val) => {
              setAddress(val);
              setErrors((prev) => ({ ...prev, address: undefined }));
            }}
            onLandmarkChange={setLandmark}
            onCoordinatesChange={setCoordinates}
            error={errors.address}
          />
        </section>

        {/* Optional contact */}
        <section className="space-y-2 border-t border-border pt-6">
          <Label htmlFor="report-email">
            Email for status updates <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="report-email"
            type="email"
            value={contactEmail}
            onChange={(e) => {
              setContactEmail(e.target.value);
              setErrors((prev) => ({ ...prev, contactEmail: undefined }));
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.contactEmail)}
          />
          {errors.contactEmail && (
            <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.contactEmail}</span>
            </p>
          )}
        </section>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full bg-teal text-base font-semibold text-teal-foreground transition-transform hover:bg-teal/90 active:scale-[0.99]"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Saving report...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" aria-hidden="true" />
              Submit road report
            </>
          )}
        </Button>
      </form>
    </div>
  );
}