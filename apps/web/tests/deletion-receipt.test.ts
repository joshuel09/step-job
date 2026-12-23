import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseReceipt, recoveryExpired } from "../lib/deletion-receipt";

const NOW = new Date("2026-12-04T12:00:00Z");
const receipt = {
  erased_immediately: ["dummy-field"],
  recoverable_until: "2026-12-05T12:00:00Z",
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("the saved deletion receipt", () => {
  it("expires exactly at the deadline, including while a page stays open", () => {
    vi.setSystemTime(new Date(receipt.recoverable_until).getTime() - 1);
    expect(recoveryExpired(receipt.recoverable_until)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(recoveryExpired(receipt.recoverable_until)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(recoveryExpired(receipt.recoverable_until)).toBe(true);
  });

  it("does not offer recovery for an invalid deadline", () => {
    expect(recoveryExpired("not-a-date")).toBe(true);
  });
  it("keeps the restore deadline and erased fields for a valid reminder", () => {
    expect(parseReceipt(JSON.stringify(receipt))).toEqual(receipt);
  });

  it.each([
    ["unparseable date", "not-a-date"],
    ["impossible February 30", "2027-02-30T00:00:00Z"],
    ["impossible February 31", "2027-02-31T00:00:00Z"],
    ["non-leap February 29", "2027-02-29T00:00:00Z"],
    ["expired deadline", "2026-12-03T12:00:00Z"],
    ["deadline equal to now", NOW.toISOString()],
  ])("rejects an %s", (_, recoverable_until) => {
    expect(parseReceipt(JSON.stringify({ ...receipt, recoverable_until }))).toBeNull();
  });

  it.each([
    null,
    7,
    [],
    {},
    { ...receipt, erased_immediately: [7] },
    { ...receipt, erased_immediately: [null] },
    { ...receipt, erased_immediately: "dummy-field" },
    { ...receipt, recoverable_until: null },
    { ...receipt, recoverable_until: 123 },
  ])("rejects a damaged reminder: %j", (damaged) => {
    expect(parseReceipt(JSON.stringify(damaged))).toBeNull();
  });

  it("rejects broken JSON", () => {
    expect(parseReceipt("{")).toBeNull();
  });

  it.each(["2028-02-29T00:00:00Z", "2028-02-29T00:00:00+09:00"])(
    "accepts a real leap-day deadline: %s", (recoverable_until) => {
      const leapDay = { ...receipt, recoverable_until };
      expect(parseReceipt(JSON.stringify(leapDay))).toEqual(leapDay);
    },
  );

  it("accepts an empty erased-fields list", () => {
    const empty = { ...receipt, erased_immediately: [] };
    expect(parseReceipt(JSON.stringify(empty))).toEqual(empty);
  });

  it("does not return extra fields stored in the browser", () => {
    expect(parseReceipt(JSON.stringify({ ...receipt, extra: "ignored" }))).toEqual(receipt);
  });
});
