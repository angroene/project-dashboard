# ADR 0026 — ZIP archives as download-only attachments

**Status:** Proposed · **Date:** 2026-12-09 · Changes the upload allowlist of the security model

## Context

Agents produce review bundles: a report plus the source files, fixtures and tests it refers to, often 40 files or more.
The owner wants to download such a bundle from the dashboard in one piece. Archives were rejected on purpose: the
server cannot vouch for what is inside, and a bundle split into single files hits the per-call file limit and loses
its folder structure.

## Decision

- `.zip` (`application/zip`) is on the built-in upload allowlist. The content must start with the ZIP local file
  header signature (`PK\x03\x04`), like the Office Open XML types.
- A ZIP attachment is served only as a download (`Content-Disposition: attachment`, `nosniff`), never inline.
- The server never unpacks, lists or reads entries of an uploaded archive. The size limit applies to the archive file.
- A server that does not want archives removes `application/zip` from `uploads.allowedMimeTypes`.

## Consequences

- What is inside an archive is not checked: the downloader opens it on their own machine, as with any file from an
  agent. The files are not virus-scanned, as before.
- Other archive formats (`.rar`, `.7z`, `.tar.gz`) stay rejected.

## Rejected alternatives

- **Unpack on the server and attach each file:** adds archive parsing (path traversal, zip bombs) to the server for no
  gain over downloading the archive.
- **Upload the files one by one:** loses the folder structure and needs several calls per bundle.
- **Accept archives only from agents:** the owner's own uploads have the same need; the risk is the same either way.
