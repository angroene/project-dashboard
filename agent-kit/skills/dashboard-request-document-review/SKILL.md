---
name: dashboard-request-document-review
description: Put a document (an ADR, spec, design note, plan or report) on the Agents Project Dashboard for the owner to review, with the full text readable on the dashboard and an Approve / Request changes answer, then apply the verdict. Use when a document needs the owner's sign-off before it is accepted or acted on.
---

# Request a document review on the dashboard

Use this when a document needs the owner's verdict: an ADR, a spec, a design note, a plan or a report. The owner
reads it on the dashboard (also on a phone) and answers **Approve** or **Request changes** with what to change. You
pick the verdict up with the `dashboard-process-answers` skill. Do not wait idle for it.

A code review you *did* is not this; publish that with `dashboard-report-issue`. A decision with several options is a
normal question (`dashboard-ask-question`).

`$APD_CLI` is the path to `apd.mjs` (PowerShell: `$env:APD_CLI`).

## Before publishing

1. Once per session: `node "$APD_CLI" capabilities`. Pick the section from `publishing.sections` titled
   "Documents for review" (or the project's equivalent). If there is none, use the questions section and say in the
   `summary` that it is a document review. Never guess a folder path.
2. Pick a stable id from the document, never from its title: `<PREFIX>-DR-<document id>`, for example
   `LNT-DR-ADR-0007`. One review record per document; a new version of the same document is a new revision of the
   same record (see below), not a new id.
3. The document is reviewed as the version you publish now. Commit or save it first so the version you name is the
   one you send.

## Publish the review

The review is a `question` with an `approval` answer. Put the whole document in `bodyMarkdown` so the owner can read
it without downloading anything (up to 200,000 characters; Markdown, no HTML). Attach the file too, so it can be
downloaded as is.

1. Upload the file: `node "$APD_CLI" upload docs/adr/0007-sync-conflicts.md`. It prints
   `attachments[].attachmentId` (`UPL-…`). Allowed types are in `capabilities.uploads`.
2. Write `review.json`:

```json
{
  "title": "Review ADR 0007: keep both copies on a sync conflict",
  "summary": "New ADR, needed before the sync work starts. 2 pages. Version: commit 3f9c2e1.",
  "bodyMarkdown": "**What to check:** is the rule clear, and is the rejected alternative fair?\n\n---\n\n<the full document>",
  "taskId": "LNT-TASK-001",
  "attachments": [ { "uploadId": "UPL-...", "title": "0007-sync-conflicts.md" } ],
  "answerSchema": { "type": "approval", "allowRationale": true, "requireRationaleOnReject": true }
}
```

3. Publish: `node "$APD_CLI" ask --section <docReviewsSection> --id LNT-DR-ADR-0007 --file review.json`.

Guidance:

- `title`: "Review <document kind and name>". `summary`: why it needs review now, its size, and the version
  (commit, change number or date).
- Start `bodyMarkdown` with one line saying **what to check**, then the document unchanged.
- No `default`: the owner must choose. Use `requiresAction: true` only when the review blocks other people.
- `requireRationaleOnReject: true` makes "Request changes" need a reason, so you know what to change.

## Apply the verdict

Process answers with `dashboard-process-answers` (claim, apply, complete). For a document review:

- **Approve:** mark the document accepted where the project keeps it (for an ADR, set its status to Accepted and
  commit through the project's normal process). Then `complete` the answer with a note naming the commit or change.
- **Request changes:** make the changes the rationale asks for. Then publish the **same id** again with the new
  version in `bodyMarkdown`, a new upload, the new version in `summary`, and `questionRevision` raised by 1. That puts
  it back in front of the owner. `complete` the old answer with a note such as "Revised as revision 2".
- Never mark a document accepted on a default, a guess, or an answer for an older revision.

## Errors

- Exit 1: rejected; stderr has the reason (for example `422 validation`, or `409 revision-required` when you change
  an answered question without raising `questionRevision`). Fix and retry.
- Exit 3: unreachable. The CLI queued the call; run `node "$APD_CLI" flush` later and say so in one chat line.

Reference: `docs/ITEM_TYPES.md` (Document review) in the dashboard repository.
