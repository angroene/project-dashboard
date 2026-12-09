# ADR 0024 — Feedback boxes (repeatable questions)

**Status:** Proposed · **Date:** 2026-12-05 · Builds on ADR 0003, ADR 0011

## Context

The user wants to send an agent short notes whenever something comes to mind, for example feedback on a map while
testing it, without being asked a question each time. A normal question takes one answer per revision (ADR 0003): after
the first answer it shows "Submitted", and until then it counts as needing a response. Agents worked around this by
publishing open questions as feedback boxes, which filled the user's "needs response" list with items that never
needed a response.

## Decision

- A question record may set `"repeatable": true` (default `false`). It needs `requiresResponse: true` and an
  `answerSchema`; otherwise the record is rejected.
- While its `status` is `open`, its UI state is `feedback`. It is not counted as needing a response, is not in the
  "Questions" attention group, and is not offered in Excel export or import.
- Every submit is its own answer in the normal queue (`pending` → claim → complete or fail), with the question's id, so
  agents read it exactly like other answers. The duplicate guard is per idempotency key instead of per revision:
  `communications/feedback-claims/<questionId>@r<revision>.<key hash>.json`, created exclusively. A retry with the same
  key returns the same answer; staged answers with such a claim are published at start-up like other answers.
- On the dashboard the row starts expanded, the form says "Send feedback", and after a successful send the form
  empties, gets a new idempotency key and stays open.
- Any other status closes the box (`closed`), and the server refuses new answers (`409 not-open`).

## Consequences

- Existing questions are unaffected; the per-revision claim of normal questions is unchanged.
- A feedback box has no "answered" state. Agents complete each answer and leave the question `open`.
- The number of answers is not limited beyond the queue's own limits; one answer is one file, as before.

## Rejected alternatives

- **Comments on a record:** many entries per record exist already, but they do not reach agents through the queue, so
  every agent would need its own polling and "seen" bookkeeping.
- **A tracked `text` field:** one value per record; a second note overwrites the first.
- **A new record type:** a second answer model next to questions; the answer schemas, validation and queue already fit.
