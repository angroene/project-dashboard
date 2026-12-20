import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { RecordRow } from "./RecordRow";
import { mockFetch, renderWithProviders, summary } from "../test/utils";

const noop = () => {};

describe("RecordRow: feedback box", () => {
  it("starts open, so the feedback form shows without a tap", () => {
    mockFetch({});
    const r = summary({ id: "Q-FB", title: "Feedback on C1M1", recordType: "question", question: { uiState: "feedback", revision: 1, requiresResponse: true } });
    renderWithProviders(<ul><RecordRow summary={r} selectable={false} selected={false} onSelect={noop} /></ul>, { project: { pid: "p1" } });
    expect(screen.getByRole("button", { name: /Feedback on C1M1/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("a question that needs a response stays closed until tapped", () => {
    mockFetch({});
    const r = summary({ id: "Q-1", title: "Pick one", recordType: "question", question: { uiState: "needs-response", revision: 1, requiresResponse: true } });
    renderWithProviders(<ul><RecordRow summary={r} selectable={false} selected={false} onSelect={noop} /></ul>, { project: { pid: "p1" } });
    expect(screen.getByRole("button", { name: /Pick one/ })).toHaveAttribute("aria-expanded", "false");
  });
});
