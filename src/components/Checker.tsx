"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { ArrowUp, History, X, Heart } from "lucide-react";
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
import { ChatReport } from "./ChatReport";
import { HistoryList } from "./HistoryList";
import { AquariumPrompt } from "./ui/aquarium-prompt";
import styles from "./Checker.module.css";

interface CheckerProps {
  samples: readonly QuickSample[];
}

const REPO_URL = "https://github.com/chetanvenugopala/scamcheck";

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
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyWrapRef = useRef<HTMLDivElement>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(readHistory());
    setHistoryReady(true);
  }, []);

  useEffect(() => {
    if (!historyOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (
        historyWrapRef.current &&
        !historyWrapRef.current.contains(event.target as Node)
      ) {
        setHistoryOpen(false);
      }
    }
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setHistoryOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [historyOpen]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const next = Math.min(textarea.scrollHeight, 120);
    textarea.style.height = `${Math.max(40, next)}px`;
  }, [text]);

  function scrollToBottom() {
    window.setTimeout(() => {
      if (threadRef.current) {
        threadRef.current.scrollTop = threadRef.current.scrollHeight;
      }
    }, 60);
  }

  async function runCheck(messageOverride?: string) {
    const message = (messageOverride ?? text).trim();
    if (!message) {
      setError("Paste a message or link to check.");
      setSubmittedText(null);
      setResult(null);
      return;
    }
    if (loading) return;

    setSubmittedText(message);
    setResult(null);
    setError(null);
    setLoading(true);
    setHistoryOpen(false);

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
      scrollToBottom();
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
      scrollToBottom();
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  function handleChange(value: string) {
    setText(value);
    if (error) setError(null);
  }

  function handleCloseResult() {
    setSubmittedText(null);
    setResult(null);
    setError(null);
    setActiveId(null);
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
    setHistoryOpen(false);
    scrollToBottom();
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

  const canSend = text.trim().length > 0 && !loading;
  const showThread = Boolean(submittedText || loading || error || result);

  return (
    <div className={styles.page}>
      <AquariumPrompt />

      <div className={styles.layer}>
        <div className={styles.topBar}>
          {historyReady && history.length > 0 ? (
            <div ref={historyWrapRef} className={styles.historyWrap}>
              <button
                type="button"
                className={styles.historyButton}
                onClick={() => setHistoryOpen((value) => !value)}
                aria-expanded={historyOpen}
                aria-label="Recent checks"
              >
                <History className={styles.topIcon} aria-hidden="true" />
                <span>{history.length}</span>
              </button>
              {historyOpen ? (
                <div className={styles.historyPopover}>
                  <HistoryList
                    entries={history}
                    activeId={activeId}
                    onSelect={handleSelectHistory}
                    onClear={handleClearHistory}
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.supportButton}
          >
            <Heart className={styles.topIcon} aria-hidden="true" />
            <span className={styles.supportLabel}>Support</span>
          </a>

        </div>

        {showThread ? (
          <div ref={threadRef} className={styles.thread} aria-live="polite">
            {submittedText ? (
              <div className={styles.rowUser}>
                <div className={styles.userBubble} aria-label="Message you sent">
                  {submittedText}
                </div>
              </div>
            ) : null}

            {loading ? (
              <div className={styles.rowBot}>
                <div className={styles.botBubble}>
                  <p className={styles.loadingLine}>
                    <span className="spinner spinner-dark" aria-hidden="true" />
                    Checking links, domains and wording…
                  </p>
                </div>
              </div>
            ) : null}

            {!loading && error ? (
              <div ref={resultRef} className={styles.rowBot}>
                <div
                  id="check-error"
                  role="alert"
                  className={`${styles.botBubble} ${styles.errorBubble}`}
                >
                  <p className={styles.errorTitle}>Check failed</p>
                  <p className={styles.errorText}>{error}</p>
                </div>
              </div>
            ) : null}

            {!loading && !error && result ? (
              <div ref={resultRef} className={styles.rowBot}>
                <div className={`${styles.resultCard} risk-${result.risk}`}>
                  <button
                    type="button"
                    className={styles.closeButton}
                    onClick={handleCloseResult}
                    aria-label="Close result"
                  >
                    <X className={styles.closeIcon} aria-hidden="true" />
                  </button>
                  <ChatReport result={result} />
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className={styles.composer}
        >
          <label htmlFor="message" className="sr-only">
            Message or link to check
          </label>
          <textarea
            ref={textareaRef}
            id="message"
            name="message"
            rows={1}
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste a message or link to check…"
            maxLength={MAX_MESSAGE_LENGTH}
            disabled={loading}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "check-error" : undefined}
            className={styles.textarea}
          />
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
        </form>

        <div className={styles.chips}>
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className={styles.chip}
              disabled={loading}
              onClick={() => handlePickSample(sample)}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
