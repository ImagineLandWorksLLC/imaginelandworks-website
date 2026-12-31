import { describe, expect, it } from "vitest";
import {
  isHeightMessage,
  nextJobberState,
  type JobberEvent,
  type JobberState,
} from "@utils/jobberForm";

const STATES: JobberState[] = [
  "loading",
  "slow",
  "present",
  "unconfirmed",
  "ready",
  "fallback",
  "failed",
];
const EVENTS: JobberEvent[] = ["slow", "timeout", "loaded", "grace", "confirmed", "error"];
const run = (...events: JobberEvent[]) => events.reduce<JobberState>(nextJobberState, "loading");

describe("nextJobberState", () => {
  it("is ready only once the running form confirms itself", () => {
    expect(run("loaded")).toBe("present");
    expect(run("loaded", "confirmed")).toBe("ready");
    for (const state of STATES) {
      for (const event of EVENTS) {
        if (event === "confirmed" || state === "ready") continue;
        expect(nextJobberState(state, event), `${state} + ${event}`).not.toBe("ready");
      }
    }
  });

  it("never calls a frame that only loaded ready, however long it waits", () => {
    expect(run("loaded", "grace", "slow", "timeout")).toBe("unconfirmed");
    expect(run("loaded", "slow", "timeout", "grace")).toBe("unconfirmed");
  });

  it("goes from slow to the fallback", () => {
    expect(run("slow")).toBe("slow");
    expect(run("slow", "timeout")).toBe("fallback");
  });

  it("replaces the fallback only with a confirmed form", () => {
    expect(run("slow", "timeout", "loaded", "grace")).toBe("fallback");
    expect(run("slow", "timeout", "loaded", "confirmed")).toBe("ready");
  });

  it("shows a known failure from any unfinished state", () => {
    for (const state of STATES) {
      expect(nextJobberState(state, "error")).toBe(state === "ready" ? "ready" : "failed");
    }
  });

  it("does not leave ready or failed", () => {
    for (const event of EVENTS) {
      expect(nextJobberState("ready", event)).toBe("ready");
      expect(nextJobberState("failed", event)).toBe("failed");
    }
  });
});

describe("isHeightMessage", () => {
  it("accepts only a real pixel height", () => {
    for (const ok of ["912px", "1040.5px"]) expect(isHeightMessage(ok)).toBe(true);
    for (const bad of [
      "0px",
      "-5px",
      "px",
      "912",
      "912px;",
      " 912px",
      "submitted",
      912,
      null,
      undefined,
      { h: "912px" },
    ]) {
      expect(isHeightMessage(bad)).toBe(false);
    }
  });
});
