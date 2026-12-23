import { z } from "zod";

import type { api } from "./api";

export type DeletionReceipt = Awaited<ReturnType<typeof api.deleteProfile>>;
const recoveryDeadline = z.string().datetime({ offset: true });

export function recoveryExpired(deadline: string, now = Date.now()): boolean {
  return !recoveryDeadline.safeParse(deadline).success || !(Date.parse(deadline) > now);
}

/** Reject damaged or expired reminders before showing a restore action. */
export function parseReceipt(value: string): DeletionReceipt | null {
  try {
    const candidate: unknown = JSON.parse(value);
    if (!candidate || typeof candidate !== "object") return null;
    const receipt = candidate as Record<string, unknown>;
    if (
      !Array.isArray(receipt.erased_immediately) ||
      !receipt.erased_immediately.every((field) => typeof field === "string") ||
      typeof receipt.recoverable_until !== "string" ||
      recoveryExpired(receipt.recoverable_until)
    ) {
      return null;
    }
    return {
      erased_immediately: receipt.erased_immediately,
      recoverable_until: receipt.recoverable_until,
    };
  } catch {
    return null;
  }
}
