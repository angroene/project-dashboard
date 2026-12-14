# ADR 0027 — The Blocked count opens the blocked records

**Status:** Proposed · **Date:** 2026-12-14

## Context

A project's header shows how many records are blocked: non-question records whose status falls in the `blocked`
category. The other counts in the header ("Need your response", "Actions to do", "Unread updates") are links that
open an attention group. The Blocked count was plain text. The owner saw "1 blocked" and could not get to the record.

Blocked is not an attention state. A blocked record may also be unread or need an action, and the attention groups
hold each record in at most one group.

## Decision

- `GET /api/projects/:projectId/blocked` returns `BlockedResponse { total, items }`: the blocked records as record
  summaries, newest first, at most 100 listed. `total` always equals the header's Blocked count.
- The header count and this endpoint share one rule (`isBlocked` in the store), so they cannot disagree.
- The Blocked count is a button. It opens a list under the counts, in place. Each entry links to the record in its tab.
  The list is fetched only when it is opened, and it refreshes on every record change.

## Rejected alternatives

- **A "Blocked" attention group.** Attention groups hold each record in at most one group, and they mean "the owner
  should act". A blocked record usually waits on something else. Adding the group would either break the
  one-group rule or hide blocked records that are also unread.
- **Record ids on the project card.** That would make every landing-page request heavier for a list only opened on
  one project's page.
- **Link straight to the record when exactly one is blocked.** That gives two behaviours for one control, and it
  still needs a list for two or more.

## Consequences

- One new read-only endpoint. It is behind the same authentication as every other project read.
- The landing tile's "N blocked" pill is unchanged: the tile opens the project, and the list is one click away there.
