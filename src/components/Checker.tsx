"use client";

import { useEffect, useRef, useState } from "react";
import type { QuickSample } from "@/data/samples";
import {
  HISTORY_LIMIT,
  readHistory,
  writeHistory,
  type HistoryEntry,
} from "@/lib/history";
import { MAX_MESSAGE_LENGTH } from "@/lib/limits";
import { isRiskReport } from "@/lib/report";
import type { RiskReport } from "@/rules/types";
import { HistoryList } from "./HistoryList";
import { ResultCard } from "./ResultCard";
import { SparklesIcon } from "./icons";
import { AquariumPrompt } from "./ui/aquarium-prompt";
import styles from "./Checker.module.css";

interface CheckerProps {
  samples: readonly QuickSample[];
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function Checker({ samples }: CheckerProps) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<RiskReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // History lives only in this browser.
  useEffect(() => {
    setHistory(readHistory());
    setHistoryReady(true);
  }, []);

  function revealResult() {
    if (typeof window === "undefined") return;
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  async function runCheck(messageOverride?: string) {
    const message = (messageOverride ?? text).trim();
    if (!message) {
      setError("Paste a message or link to check.");
      return;
    }
    if (loading) return;

    setLoading(true);
    setError(null);
    revealResult();

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
        signal: controller.signal,
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const serverMessage =
          typeof payload === "object" &&
          payload !== null &&
          typeof (payload as { error?: unknown }).error === "string"
            ? (payload as { error: string }).error
            : "The check could not run. Please try again.";
        throw new Error(serverMessage);
      }

      if (!isRiskReport(payload)) {
        throw new Error("The server sent an unexpected response. Please try again.");
      }

      const report = payload;
      setResult(report);

      const entry: HistoryEntry = {
        id: makeId(),
        message,
        result: report,
      };
      setHistory((previous) => {
        const next = [
          entry,
          ...previous.filter((item) => item.message !== message),
        ].slice(0, HISTORY_LIMIT);
        writeHistory(next);
        return next;
      });
      setActiveId(entry.id);
    } catch (caught) {
      const aborted =
        caught instanceof Error && caught.name === "AbortError";
      setError(
        aborted
          ? "The check took too long. Please try again."
          : caught instanceof Error
            ? caught.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  function handleChange(value: string) {
    setText(value);
    if (error) setError(null);
  }

  function handleClearInput() {
    setText("");
    setError(null);
  }

  function handlePickSample(sample: QuickSample) {
    setText(sample.message);
    setError(null);
    void runCheck(sample.message);
  }

  function handleSelectHistory(entry: HistoryEntry) {
    if (loading) return;
    setText(entry.message);
    setResult(entry.result);
    setError(null);
    setActiveId(entry.id);
    revealResult();
  }

  function handleClearHistory() {
    setHistory([]);
    setActiveId(null);
    writeHistory([]);
  }

  const nearLimit = text.length > MAX_MESSAGE_LENGTH - 400;

  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        <AquariumPrompt
          title="What are we checking?"
          placeholder="Paste the SMS or link you want to check..."
          value={text}
          onChange={handleChange}
          onSubmit={() => void runCheck()}
          loading={loading}
          error={error}
          maxLength={MAX_MESSAGE_LENGTH}
        />

        <div className={styles.underAquarium}>
          <div className={styles.statusRow}>
            {error ? (
              <p id="aquarium-error" className={styles.error} role="alert">
                {error}
              </p>
            ) : (
              <p className={styles.hint}>
                We never store your message on our servers. Press <kbd>Ctrl</kbd>{" "}
                + <kbd>Enter</kbd> to check quickly.
              </p>
            )}

            <div className={styles.counterGroup}>
              {text.length > 0 && !loading ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  onClick={handleClearInput}
                >
                  Clear
                </button>
              ) : null}
              <span className={styles.counter} data-near-limit={nearLimit}>
                {text.length.toLocaleString("en-IN")} /{" "}
                {MAX_MESSAGE_LENGTH.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className={styles.samples}>
            <p className={styles.samplesLabel}>
              <SparklesIcon className={styles.samplesIcon} />
              No message handy? Try one:
            </p>
            <div className={styles.sampleList}>
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className={styles.sampleChip}
                  disabled={loading}
                  onClick={() => handlePickSample(sample)}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div id="result" className={styles.resultCol} ref={resultRef}>
        <ResultCard result={result} loading={loading} />
      </div>

      {historyReady ? (
        <HistoryList
          entries={history}
          activeId={activeId}
          onSelect={handleSelectHistory}
          onClear={handleClearHistory}
        />
      ) : null}
    </div>
  );
}
