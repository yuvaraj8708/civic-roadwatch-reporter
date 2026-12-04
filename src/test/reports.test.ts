import { describe, expect, it } from "vitest";
import {
  findReportByReference,
  generateReferenceNumber,
  reportFormSchema,
} from "@/lib/reports";

describe("Be Fixed report validation and tracking", () => {
  it("accepts a valid road report with manual address", () => {
    const result = reportFormSchema.safeParse({
      issueType: "pothole",
      urgent: true,
      description: "Deep pothole near the right curb on 5th Street.",
      locationMode: "manual",
      address: "420 Oakwood Ave",
      contactEmail: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects descriptions that are too short or missing addresses", () => {
    const result = reportFormSchema.safeParse({
      issueType: "flooding",
      urgent: false,
      description: "Wet",
      locationMode: "manual",
      address: "1st",
    });
    expect(result.success).toBe(false);
  });

  it("finds sample reports case-insensitively by reference number", () => {
    const report = findReportByReference("rd-2026-4182");
    expect(report).not.toBeNull();
    expect(report?.issueType).toBe("pothole");
  });

  it("generates reference numbers in RD-YYYY-XXXX format", () => {
    expect(generateReferenceNumber()).toMatch(/^RD-\d{4}-\d{4}$/);
  });
});