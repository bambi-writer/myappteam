// Owner: qa-tester · Requirements: G1, G3, A2 (timezone-handling)
import { describe, expect, it } from "vitest";
import { easternDateKey, easternToUtc, formatEasternDay, formatEasternRange, formatEasternTime, isFuture } from "../../shared/time";

describe("Eastern time helpers", () => {
  it("[A2] converts 2:00 PM ET in winter (EST, UTC-5)", () => {
    expect(easternToUtc("2026-03-03", "14:00")).toBe("2026-03-03T19:00:00.000Z");
  });
  it("[A2] converts 2:00 PM ET in summer (EDT, UTC-4)", () => {
    expect(easternToUtc("2026-07-14", "14:00")).toBe("2026-07-14T18:00:00.000Z");
  });
  it("[A2] handles the spring-forward day 2026-03-08 on both sides of the change", () => {
    expect(easternToUtc("2026-03-08", "01:30")).toBe("2026-03-08T06:30:00.000Z");
    expect(easternToUtc("2026-03-08", "14:00")).toBe("2026-03-08T18:00:00.000Z");
  });
  it("[A2] rejects a time that does not exist (2:30 AM on 2026-03-08)", () => {
    expect(easternToUtc("2026-03-08", "02:30")).toBeNull();
  });
  it("[A2] handles the fall-back day 2026-11-01", () => {
    expect(easternToUtc("2026-11-01", "14:00")).toBe("2026-11-01T19:00:00.000Z");
    expect(easternToUtc("2026-10-31", "14:00")).toBe("2026-10-31T18:00:00.000Z");
  });
  it("[A2] rejects malformed dates and times", () => {
    expect(easternToUtc("2026-02-30", "14:00")).toBeNull();
    expect(easternToUtc("2026-3-3", "14:00")).toBeNull();
    expect(easternToUtc("2026-03-03", "24:00")).toBeNull();
    expect(easternToUtc("2026-03-03", "2pm")).toBeNull();
  });
  it("[G1] round-trips: stored UTC shows back as the entered Eastern time, with the zone named", () => {
    for (const [d, tm, label] of [
      ["2026-03-03", "14:00", "2:00 PM EST"],
      ["2026-03-09", "14:00", "2:00 PM EDT"],
      ["2026-11-02", "09:30", "9:30 AM EST"],
    ] as const) {
      expect(formatEasternTime(easternToUtc(d, tm)!)).toBe(label);
    }
  });
  it("[G1] formats the day and groups by the Eastern calendar date, not UTC", () => {
    // 11:30 PM EST on Mar 3 is already Mar 4 in UTC.
    const iso = easternToUtc("2026-03-03", "23:30")!;
    expect(iso.startsWith("2026-03-04")).toBe(true);
    expect(easternDateKey(iso)).toBe("2026-03-03");
    expect(formatEasternDay(iso)).toBe("Tuesday, March 3, 2026");
  });
  it("[G3] formats a range with the zone named", () => {
    expect(formatEasternRange("2026-03-03T19:00:00.000Z", 60)).toBe("Tuesday, March 3, 2026, 2:00–3:00 PM EST");
  });
  it("[G3] keeps both AM/PM markers when a range crosses noon", () => {
    expect(formatEasternRange(easternToUtc("2026-03-03", "11:30")!, 60)).toBe("Tuesday, March 3, 2026, 11:30 AM–12:30 PM EST");
  });
  it("[G1] remote guest elsewhere: display is Eastern regardless of the viewer's zone", () => {
    // A guest in California sees 2:00 PM EST (11:00 AM their time), clearly labelled as Eastern.
    expect(formatEasternTime("2026-03-03T19:00:00.000Z")).toContain("EST");
  });
  it("[G1] isFuture compares epoch milliseconds", () => {
    expect(isFuture("2026-03-03T19:00:00.000Z", Date.parse("2026-03-03T18:59:59.999Z"))).toBe(true);
    expect(isFuture("2026-03-03T19:00:00.000Z", Date.parse("2026-03-03T19:00:00.000Z"))).toBe(false);
  });
});
