import { z } from "zod";

export const ISSUE_TYPES = [
  { id: "pothole", label: "Pothole", hint: "Deep hole or broken asphalt" },
  { id: "damaged-road", label: "Damaged road", hint: "Cracks, uneven surface, or debris" },
  { id: "flooding", label: "Flooding", hint: "Standing water or blocked drain" },
  { id: "streetlight", label: "Broken streetlight", hint: "Dark lamp or flickering pole" },
  { id: "other", label: "Other hazard", hint: "Signage, guardrail, or curb issue" },
] as const;

export type IssueType = (typeof ISSUE_TYPES)[number]["id"];

export type ReportStatus = "submitted" | "under_review" | "scheduled" | "resolved";

export interface RoadReport {
  referenceNumber: string;
  issueType: IssueType;
  urgent: boolean;
  description: string;
  locationMode: "map" | "manual";
  address: string;
  landmark?: string;
  coordinates?: { lat: number; lng: number };
  photoDataUrl?: string;
  photoName?: string;
  contactEmail?: string;
  status: ReportStatus;
  statusNote: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export const STATUS_STEPS: { id: ReportStatus; label: string; description: string }[] = [
  { id: "submitted", label: "Submitted", description: "Report logged with photo and location" },
  { id: "under_review", label: "Under review", description: "Checked by road maintenance team" },
  { id: "scheduled", label: "Crew scheduled", description: "Assigned to a field repair crew" },
  { id: "resolved", label: "Resolved", description: "Repair completed and verified" },
];

export const reportFormSchema = z.object({
  issueType: z.enum(["pothole", "damaged-road", "flooding", "streetlight", "other"], {
    message: "Select the type of road problem.",
  }),
  urgent: z.boolean(),
  description: z
    .string()
    .trim()
    .min(10, "Add at least 10 characters so crews know what to look for.")
    .max(500, "Keep the description under 500 characters."),
  locationMode: z.enum(["map", "manual"]),
  address: z
    .string()
    .trim()
    .min(5, "Enter a street address, intersection, or pin a location on the map.")
    .max(200, "Address must be under 200 characters."),
  landmark: z.string().trim().max(140, "Landmark note must be under 140 characters.").optional(),
  contactEmail: z
    .string()
    .trim()
    .email("Enter a valid email address or leave this field blank.")
    .max(255)
    .optional()
    .or(z.literal("")),
});

const STORAGE_KEY = "roadwatch_reports_v1";

export const SAMPLE_REPORTS: RoadReport[] = [
  {
    referenceNumber: "RD-2026-4182",
    issueType: "pothole",
    urgent: true,
    description: "Deep pothole in the right lane just past the bus stop, forcing cars to swerve.",
    locationMode: "map",
    address: "420 Oakwood Ave & 5th St",
    coordinates: { lat: 37.7792, lng: -122.4191 },
    status: "scheduled",
    statusNote: "Patching crew scheduled for tomorrow morning (sample data).",
    createdAt: "2026-12-02T09:15:00Z",
    updatedAt: "2026-12-03T14:30:00Z",
    isSample: true,
  },
  {
    referenceNumber: "RD-2026-3904",
    issueType: "flooding",
    urgent: false,
    description: "Storm drain clogged with leaves; water pools across the pedestrian crosswalk.",
    locationMode: "manual",
    address: "Near 118 Riverside Blvd",
    landmark: "Opposite the public library entrance",
    status: "under_review",
    statusNote: "Logged for drainage inspection (sample data).",
    createdAt: "2026-12-03T16:40:00Z",
    updatedAt: "2026-12-04T08:10:00Z",
    isSample: true,
  },
  {
    referenceNumber: "RD-2026-3510",
    issueType: "streetlight",
    urgent: false,
    description: "Streetlight pole #14 is completely dark at the corner crossing.",
    locationMode: "map",
    address: "Pine St & Maple Way",
    coordinates: { lat: 37.7748, lng: -122.4235 },
    status: "resolved",
    statusNote: "Lamp fixture replaced and tested (sample data).",
    createdAt: "2026-11-28T19:05:00Z",
    updatedAt: "2026-12-01T11:20:00Z",
    isSample: true,
  },
];

export function generateReferenceNumber(): string {
  const year = new Date().getFullYear();
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `RD-${year}-${digits}`;
}

export function getStoredReports(): RoadReport[] {
  if (typeof window === "undefined") return SAMPLE_REPORTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_REPORTS;
    const parsed = JSON.parse(raw) as RoadReport[];
    if (!Array.isArray(parsed)) return SAMPLE_REPORTS;
    const byRef = new Map<string, RoadReport>();
    for (const item of SAMPLE_REPORTS) byRef.set(item.referenceNumber, item);
    for (const item of parsed) byRef.set(item.referenceNumber, item);
    return Array.from(byRef.values());
  } catch {
    return SAMPLE_REPORTS;
  }
}

export function saveReport(report: RoadReport): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing = raw ? (JSON.parse(raw) as RoadReport[]) : [];
    const next = [report, ...existing.filter((r) => r.referenceNumber !== report.referenceNumber)];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function findReportByReference(ref: string): RoadReport | null {
  const normalized = ref.trim().toUpperCase();
  if (!normalized) return null;
  return getStoredReports().find((r) => r.referenceNumber.toUpperCase() === normalized) ?? null;
}

export function getIssueLabel(type: IssueType): string {
  return ISSUE_TYPES.find((t) => t.id === type)?.label ?? "Road issue";
}