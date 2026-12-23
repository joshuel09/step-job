# Live recovery deadline — issue 205

Implemented on 2026-12-23; publication is tracked by PR 206.

## Bug and change

The settings screen checked a saved receipt only on initial load, so a page
left open across its recovery deadline gave no updated feedback. It now shows
a localized advisory at the deadline. A deadline timer handles fractional
seconds, re-arms long windows within the browser timer limit, and has a
one-second fallback for browser clock changes.

The server remains authoritative: local expiry never disables an already-open
Restore action or prevents the request. A fast browser clock must not deny a
recovery the server still allows. Existing reload-time expired-reminder cleanup
is unchanged. The notice does not claim that a purge job has executed.

Receipt dates use the existing Zod dependency to reject impossible calendar
dates, including February 30/31, while accepting leap days and timezone offsets.
Authenticated export uses the existing API-client session mechanism. HTTP and
network failures show localized feedback stating that no file was downloaded.

## Verification

- Full web suite: 121 tests passed; Japanese catalog: 417 keys, complete.
- Deadline boundary regression detects a comparison that incorrectly allows
  equality. Temporary mutation restored byte-for-byte.
- Full local API suite, including separate pending audit edits: 1,496 passed,
  3 skipped. Worker suite: 15 passed against a fresh test database.
- Before review amendments, 30 profile browser cases passed in both development
  and production mode. The revised browser case also asserts that a server can
  authorize recovery after local expiry; rerun results are tracked in the PR.
- Browser tests use an HTTP fixture API, not a live backend.

## Handoff

PR: https://github.com/joshuel09/step-job/pull/206
Issues: #202 (export/receipt validation), #205 (live deadline feedback).

Keep unrelated #203 API mutation-audit work separate. Full T066 is incomplete:
305 recorded cases and 218 pending in the explicit 523-case inventory.
