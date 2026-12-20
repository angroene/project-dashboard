# ADR 0025 — Reviews waiting on the owner need attention

**Status:** Proposed · **Date:** 2026-12-09 · Builds on ADR 0021 (attention groups)

## Context

An agent published two gate reports as `review` records with status `needs-review`. They did not count anywhere the
user looks first: not on the project tile, not in "requires attention", not in `apd attention`. Only records marked
`requiresAction` (and questions awaiting an answer) count there, and nothing told the agent to set the flag. The user
did not know the reviews were waiting ("I didn't know it was there for review, so it stays hidden currently").

## Decision

- Every `review` record counts as an action (`requiresAction`), whether or not the producer set the flag.
- A review is outstanding while its status is in an `open` or `active` category (`needs-review`, `in-review`): the
  owner's turn. `changes-requested` (`blocked`), `approved`, `done` and `rejected` end it. When the producer sets the
  review back to `needs-review` after a fix, it counts again.
- The rule is the same in every project, on the project tile (`outstandingActions`, `requireAttention`), in the
  Actions attention group and in `apd attention`.

## Consequences

- Reviews already waiting in `needs-review` start counting when this version is deployed.
- A review explicitly marked `requiresAction` in `changes-requested` no longer counts as outstanding (before, every
  status except done and closed did). The producer is the one who acts in that state.
- Like every `requiresAction` record (ADR 0021), a review that no longer waits but is unread is listed under Updates;
  once read, "Show all" lists it under Actions, not Updates.
- Agents do not need to pair a review with a question to make the owner see it. A review that needs a formal
  Approve / Request changes answer with documents to read still goes through the document review skill (a question).

## Rejected alternatives

- **Tell agents to set `requiresAction`:** relies on every agent remembering it; the missed gate reports show that it
  does not hold.
- **Count every record in an open status:** tasks and issues are mostly the agent's own work and would flood the count.
- **A separate "Reviews" attention group:** one more number on every screen for what is an action by the owner.
