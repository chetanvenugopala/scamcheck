import { describe, expect, it } from "vitest";
import {
  MAX_SCORE,
  RISK_THRESHOLDS,
  scoreFindings,
} from "@/rules/scoring";
import { finding } from "./helpers";

describe("scoreFindings", () => {
  it("returns low risk and zero for no findings", () => {
    expect(scoreFindings([])).toEqual({
      risk: "low",
      score: 0,
      strongSignals: 0,
      floorApplied: false,
    });
  });

  it("keeps weak findings below the medium threshold", () => {
    const result = scoreFindings([
      finding({ weight: 10 }),
      finding({ weight: 14 }),
    ]);
    expect(result.risk).toBe("low");
    expect(result.score).toBe(24);
  });

  it("uses 25 as the medium threshold and 60 as the high threshold", () => {
    expect(RISK_THRESHOLDS).toEqual({ medium: 25, high: 60 });

    expect(scoreFindings([finding({ weight: 25 })]).risk).toBe("medium");
    expect(scoreFindings([finding({ weight: 59 })]).risk).toBe("medium");
    expect(scoreFindings([finding({ weight: 60 })]).risk).toBe("high");
  });

  it("adds weights across findings and caps the score at 100", () => {
    expect(
      scoreFindings([finding({ weight: 40 }), finding({ weight: 14 })]).score,
    ).toBe(54);
    const capped = scoreFindings([
      finding({ weight: 70 }),
      finding({ weight: 70 }),
    ]);
    expect(capped.score).toBe(MAX_SCORE);
    expect(capped.risk).toBe("high");
  });

  it("applies the hard floor: any strong signal cannot drop below medium", () => {
    const result = scoreFindings([
      finding({ weight: 5, strong: true }),
      finding({ weight: 4 }),
    ]);
    expect(result.score).toBe(9);
    expect(result.risk).toBe("medium");
    expect(result.strongSignals).toBe(1);
    expect(result.floorApplied).toBe(true);
  });

  it("does not report a floor when a strong signal already scores medium or high", () => {
    const medium = scoreFindings([finding({ weight: 30, strong: true })]);
    expect(medium.risk).toBe("medium");
    expect(medium.floorApplied).toBe(false);

    const high = scoreFindings([finding({ weight: 70, strong: true })]);
    expect(high.risk).toBe("high");
    expect(high.floorApplied).toBe(false);
  });

  it("ignores zero, negative and non-finite weights", () => {
    const result = scoreFindings([
      finding({ weight: -50 }),
      finding({ weight: 0 }),
      finding({ weight: Number.NaN }),
      finding({ weight: 25 }),
    ]);
    expect(result.score).toBe(25);
    expect(result.risk).toBe("medium");
  });

  it("does not use rule ids or finding titles in scoring", () => {
    const renamed = scoreFindings([
      finding({
        ruleId: "any.custom.rule",
        title: "Totally new title",
        weight: 10,
        strong: true,
      }),
    ]);
    expect(renamed.risk).toBe("medium");
  });
});
