"use client";

import { useEffect, useState } from "react";
import type { ExampleMessage } from "@/data/examples";
import { isRiskReport } from "@/lib/report";
import type { RiskLevel, RiskReport } from "@/rules/types";
import { RiskBadge } from "./RiskBadge";
import { CheckCircleIcon, InfoIcon, RefreshIcon } from "./icons";
import styles from "./ExamplesGrid.module.css";

interface CheckOutcome {
  result?: RiskReport;
  error?: string;
}

async function checkExample(
  example: ExampleMessage,
  signal: AbortSignal,
): Promise<CheckOutcome> {
  try {
    const response = await fetch("/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: example.message }),
      cache: "no-store",
      signal,
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const message =
        typeof payload === "object" &&
        payload !== null &&
        typeof (payload as { error?: unknown }).error === "string"
          ? (payload as { error: string }).error
          : "The check could not run.";
      return { error: message };
    }

    if (!isRiskReport(payload)) {
      return { error: "The server sent an unexpected response." };
    }
    return { result: payload };
  } catch {
    if (signal.aborted) return {};
    return { error: "The request failed. Check your connection and try again." };
  }
}

function countRisk(
  examples: readonly ExampleMessage[],
  results: Record<string, RiskReport>,
  risk: RiskLevel,
): number {
  return examples.filter((example) => results[example.id]?.risk === risk)
    .length;
}

export function ExamplesGrid({
  examples,
}: {
  examples: readonly ExampleMessage[];
}) {
  const [results, setResults] = useState<Record<string, RiskReport>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setResults({});
    setErrors({});

    (async () => {
      const outcomes = await Promise.all(
        examples.map(async (example) => ({
          id: example.id,
          outcome: await checkExample(example, controller.signal),
        })),
      );
      if (controller.signal.aborted) return;

      const nextResults: Record<string, RiskReport> = {};
      const nextErrors: Record<string, string> = {};
      for (const { id, outcome } of outcomes) {
        if (outcome.result) nextResults[id] = outcome.result;
        else if (outcome.error) nextErrors[id] = outcome.error;
      }

      setResults(nextResults);
      setErrors(nextErrors);
      setLoading(false);
    })();

    return () => controller.abort();
  }, [examples, runId]);

  const total = examples.length;
  const checked = examples.filter((example) => results[example.id]).length;
  const counts: Record<RiskLevel, number> = {
    low: countRisk(examples, results, "low"),
    medium: countRisk(examples, results, "medium"),
    high: countRisk(examples, results, "high"),
  };
  const scamExamples = examples.filter((example) => example.kind === "scam");
  const normalExamples = examples.filter((example) => example.kind === "normal");
  const scamFlagged = scamExamples.filter((example) => {
    const risk = results[example.id]?.risk;
    return risk === "medium" || risk === "high";
  }).length;
  const normalLow = normalExamples.filter(
    (example) => results[example.id]?.risk === "low",
  ).length;
  const scamGood = scamFlagged === scamExamples.length;
  const normalGood = normalLow === normalExamples.length;

  return (
    <div>
      <section
        className={styles.summary}
        aria-live="polite"
        aria-label="Summary of live checks"
      >
        <div className={styles.summaryMain}>
          <div>
            <p className="kicker">Live tally</p>
            <h2 className={styles.summaryTitle}>
              {loading
                ? `Running ${total} live checks…`
                : `${checked} of ${total} checks finished`}
            </h2>
            <p className={styles.summaryNote}>
              {loading
                ? "Each message is sent to /api/check when this page opens. No verdicts are stored."
                : "Counts come from the API responses on this page. You can re-run them at any time."}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => setRunId((value) => value + 1)}
            disabled={loading}
          >
            <RefreshIcon className={styles.refreshIcon} />
            {loading ? "Checking…" : "Re-run all checks"}
          </button>
        </div>

        {loading ? (
          <div className={styles.loadingTrack} aria-hidden="true">
            <span className={`skeleton ${styles.loadingFill}`} />
          </div>
        ) : (
          <>
            <div className={styles.tallyGrid}>
              <div className={`${styles.tallyCard} risk-high`}>
                <span className={styles.tallyLabel}>High risk</span>
                <strong className={styles.tallyValue}>{counts.high}</strong>
              </div>
              <div className={`${styles.tallyCard} risk-medium`}>
                <span className={styles.tallyLabel}>Medium risk</span>
                <strong className={styles.tallyValue}>{counts.medium}</strong>
              </div>
              <div className={`${styles.tallyCard} risk-low`}>
                <span className={styles.tallyLabel}>Low risk</span>
                <strong className={styles.tallyValue}>{counts.low}</strong>
              </div>
            </div>

            <div className={styles.outcomes}>
              <div
                className={`${styles.outcome} ${
                  scamGood ? styles.outcomeGood : styles.outcomeWarn
                }`}
              >
                {scamGood ? (
                  <CheckCircleIcon className={styles.outcomeIcon} />
                ) : (
                  <InfoIcon className={styles.outcomeIcon} />
                )}
                <span>
                  <strong>
                    {scamFlagged} of {scamExamples.length}
                  </strong>{" "}
                  scam examples rated Medium or High
                </span>
              </div>
              <div
                className={`${styles.outcome} ${
                  normalGood ? styles.outcomeGood : styles.outcomeWarn
                }`}
              >
                {normalGood ? (
                  <CheckCircleIcon className={styles.outcomeIcon} />
                ) : (
                  <InfoIcon className={styles.outcomeIcon} />
                )}
                <span>
                  <strong>
                    {normalLow} of {normalExamples.length}
                  </strong>{" "}
                  normal examples kept at Low
                </span>
              </div>
            </div>
          </>
        )}
      </section>

      <div className={styles.list}>
        {examples.map((example, index) => {
          const result = results[example.id];
          const error = errors[example.id];

          return (
            <article
              key={example.id}
              className={`${styles.card} ${result ? `risk-${result.risk}` : ""}`}
              aria-busy={loading}
            >
              <header className={styles.cardHead}>
                <div className={styles.titleBlock}>
                  <span className={styles.index} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className={styles.cardTitle}>{example.title}</h2>
                    <span
                      className={`${styles.kind} ${
                        example.kind === "scam"
                          ? styles.kindScam
                          : styles.kindNormal
                      }`}
                    >
                      {example.kind === "scam" ? "Scam example" : "Normal example"}
                    </span>
                  </div>
                </div>

                <div className={styles.verdictSlot}>
                  {result ? (
                    <>
                      <RiskBadge risk={result.risk} />
                      <span className={styles.score}>
                        {result.score}
                        <small>/100</small>
                      </span>
                    </>
                  ) : error ? (
                    <span className={styles.errorTag}>Check failed</span>
                  ) : (
                    <span className={styles.pending}>
                      <span className="spinner spinner-dark" aria-hidden="true" />
                      Checking…
                    </span>
                  )}
                </div>
              </header>

              <blockquote className={styles.message}>
                {example.message}
              </blockquote>

              <p className={styles.note}>
                <InfoIcon className={styles.noteIcon} />
                <span>{example.note}</span>
              </p>

              <div className={styles.resultArea}>
                {result ? (
                  result.findings.length > 0 ? (
                    <ul className={styles.findings} aria-label="Rule findings">
                      {result.findings.map((finding, findingIndex) => (
                        <li
                          key={`${finding.ruleId}-${findingIndex}`}
                          className={styles.finding}
                        >
                          <span className={styles.findingWeight}>
                            +{finding.weight}
                          </span>
                          <span>{finding.title}</span>
                          {finding.strong ? (
                            <span className={styles.strongTag}>strong</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.clean}>
                      <CheckCircleIcon className={styles.cleanIcon} />
                      No rules matched this message.
                    </p>
                  )
                ) : error ? (
                  <p className={styles.errorText}>{error}</p>
                ) : (
                  <div className={styles.pendingLines} aria-hidden="true">
                    <span className={`skeleton ${styles.pendingLine}`} />
                    <span
                      className={`skeleton ${styles.pendingLine} ${styles.pendingLineShort}`}
                    />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
