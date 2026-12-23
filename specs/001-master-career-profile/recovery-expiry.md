# Live recovery deadline — issue 205

Implemented and verified on 2026-12-23; publication is tracked by issue 205.

## Bug and change

The settings screen validated a saved recovery receipt only on initial load.
A page left open past its deadline still offered Restore despite the backend
rejecting recovery after the window. The screen now checks its deadline every
second, disables Restore and shows an English/Japanese expiry notice. The
submission handler also checks the current deadline before calling the API,
so a delayed timer cannot authorize a stale request. The server remains the
authority for recovery eligibility; the browser clock is only a UI guard.

This implements the existing recovery-window requirements (FR-025/FR-026),
without changing the server deadline or claiming that expiry means the purge
job has executed. The reminder is removed by the existing validation on reload.

## Evidence and limits

- Full web suite: 116 tests passed; TypeScript noEmit passed.
- Japanese message catalog: 417 keys, complete.
- Changing the deadline comparison to allow equality made the new boundary
  regression fail. Temporary mutation restored byte-for-byte.
- Full local API suite (including pending audit edits): 1,496 passed, 3 skipped.
- Worker suite: 15 passed against a fresh test database.
- All 30 profile browser cases passed in development and production mode,
  including 12 deletion cases and crossing the deadline while settings stays open.
  Browser tests use an HTTP fixture API; they do not exercise a live backend.
- Chromium, local PostgreSQL, Git metadata, and vault access are now available.
  The remaining feature-005 mutation audit is still incomplete.

## Handoff

Issue: https://github.com/joshuel09/step-job/issues/205 (project: In progress).
Source: `apps/web/components/profile/danger-zone.tsx`,
`apps/web/lib/deletion-receipt.ts`; tests: `deletion-receipt.test.ts` and
`tests/profile-browser/deletion.spec.ts`.

The existing #202 export/receipt fixes and this #205 improvement share one PR.
Preserve the unrelated #203 API audit changes separately. Full T066 is not complete.
