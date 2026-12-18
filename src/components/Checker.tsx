"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowUp } from "lucide-react";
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
import { BrandMark } from "./BrandMark";
import { ChatReport } from "./ChatReport";
import { HistoryList } from "./HistoryList";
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
  const [submittedText, setSubmittedText] = useState<string | null>(null);
  const [result, setResult] = useState<RiskReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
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
    }, 80);
  }

  async function runCheck(messageOverride?: string) {
    const message = (messageOverride ?? text).trim();
    if (!message) {
      setError("Paste a message or link to check.");
      return;
    }
    if (loading) return;

    setSubmittedText(message);
    setResult(null);
    setLoading(true);
    setError(null);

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
      revealResult();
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
      revealResult();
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
    setSubmittedText(entry.message);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runCheck();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (text.trim() && !loading) formRef.current?.requestSubmit();
    }
  }

  const nearLimit = text.length > MAX_MESSAGE_LENGTH - 400;
  const canSend = text.trim().length > 0 && !loading;

  return (
    <div className={styles.page}>
      <AquariumPrompt />
      <div className={styles.content}>
        <section className={styles.chatShell} aria-label="ScamCheck checker">
          <header className={styles.chatHead}>
            <div className={styles.identity}>
              <BrandMark className={styles.avatar} />
              <div className={styles.identityText}>
                <h1 className={styles.chatName}>ScamCheck</h1>
                <p className={styles.chatStatus}>
                  <span className={styles.onlineDot} aria-hidden="true" />
                  Live check · private
                </p>
              </div>
            </div>
            <span className={styles.ruleChip}>11 rules</span>
          </header>

          <div className={styles.thread} aria-live="polite">
            {!submittedText && !result && !loading && !error ? (
              <div className={`${styles.row} ${styles.rowBot}`}>
                <BrandMark className={styles.bubbleAvatar} />
                <div className={`${styles.bubble} ${styles.botBubble}`}>
                  <p className={styles.welcomeTitle}>
                    Send a message or link.
                  </p>
                  <p className={styles.welcomeText}>
                    ScamCheck will check the links, domain records, brand
                    lookalikes and wording, then explain the risk in plain
                    English.
                  </p>
                  <div className={styles.legend} aria-hidden="true">
                    <span>
                      <i className={`${styles.legendDot} ${styles.dotLow}`} />
                      Low
                    </span>
                    <span>
                      <i className={`${styles.legendDot} ${styles.dotMedium}`} />
                      Medium
                    </span>
                    <span>
                      <i className={`${styles.legendDot} ${styles.dotHigh}`} />
                      High
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            {submittedText ? (
              <div className={`${styles.row} ${styles.rowUser}`}>
                <div
                  className={`${styles.bubble} ${styles.userBubble}`}
                  aria-label="Message you sent"
                >
                  {submittedText}
                </div>
              </div>
            ) : null}

            {loading ? (
              <div className={`${styles.row} ${styles.rowBot}`}>
                <BrandMark className={styles.bubbleAvatar} />
                <div className={`${styles.bubble} ${styles.botBubble}`}>
                  <p className={styles.loadingLine}>
                    <span
                      className="spinner spinner-dark"
                      aria-hidden="true"
                    />
                    Checking links, domains and wording…
                  </p>
                  <p className={styles.loadingHint}>
                    Domain age can take a few seconds. If the lookup does not
                    answer, the other rules still finish the check.
                  </p>
                </div>
              </div>
            ) : null}

            {!loading && error ? (
              <div
                ref={resultRef}
                className={`${styles.row} ${styles.rowBot} ${styles.anchor}`}
              >
                <BrandMark className={styles.bubbleAvatar} />
                <div
                  id="check-error"
                  role="alert"
                  className={`${styles.bubble} ${styles.botBubble} ${styles.errorBubble}`}
                >
                  <p className={styles.errorTitle}>Check failed</p>
                  <p className={styles.errorText}>{error}</p>
                </div>
              </div>
            ) : null}

            {!loading && !error && result ? (
              <div
                ref={resultRef}
                className={`${styles.row} ${styles.rowBot} ${styles.anchor}`}
              >
                <BrandMark className={styles.bubbleAvatar} />
                <div
                  className={`${styles.bubble} ${styles.botBubble} ${styles.resultBubble} risk-${result.risk}`}
                >
                  <ChatReport result={result} />
                </div>
              </div>
            ) : null}
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className={styles.composer}
          >
            <label htmlFor="message" className="sr-only">
              Message or link to check
            </label>
            <textarea
              id="message"
              name="message"
              rows={3}
              value={text}
              onChange={(event) => handleChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Paste an SMS, WhatsApp message or link…"
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={loading}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "check-error" : "check-hint"}
              className={styles.textarea}
            />
            <div className={styles.composerBar}>
              <span className={styles.counter} data-near-limit={nearLimit}>
                {text.length.toLocaleString("en-IN")} /{" "}
                {MAX_MESSAGE_LENGTH.toLocaleString("en-IN")}
              </span>
              {text.length > 0 && !loading ? (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={handleClearInput}
                >
                  Clear
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!canSend}
                aria-label={loading ? "Checking message" : "Check message"}
                className={styles.sendButton}
              >
                {loading ? (
                  <span className={styles.sendSpinner} aria-hidden="true" />
                ) : (
                  <ArrowUp className={styles.sendIcon} aria-hidden="true" />
                )}
              </button>
            </div>
          </form>

          <div className={styles.underBox}>
            <p id="check-hint" className={styles.hint}>
              Your message is not stored on our servers. Press Ctrl or Cmd +
              Enter to check.
            </p>
            <div className={styles.samples}>
              <span className={styles.samplesLabel}>
                <SparklesIcon className={styles.samplesIcon} />
                Try an example:
              </span>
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
        </section>

        {historyReady ? (
          <div className={styles.historyWrap}>
            <HistoryList
              entries={history}
              activeId={activeId}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
