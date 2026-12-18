"use client";

import type { HistoryEntry } from "@/lib/history";
import { RiskBadge } from "./RiskBadge";
import { TrashIcon } from "./icons";
import styles from "./HistoryList.module.css";

interface HistoryListProps {
  entries: readonly HistoryEntry[];
  activeId: string | null;
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryList({
  entries,
  activeId,
  onSelect,
  onClear,
}: HistoryListProps) {
  if (entries.length === 0) return null;

  return (
    <section
      className={`${styles.wrap} panel`}
      aria-labelledby="history-title"
    >
      <div className={styles.head}>
        <div>
          <p className="kicker">On this device</p>
          <h2 id="history-title" className={styles.title}>
            Recent checks
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={onClear}
        >
          <TrashIcon className={styles.trashIcon} />
          Clear history
        </button>
      </div>

      <ul className={styles.list}>
        {entries.map((entry) => {
          const snippet = entry.message.replace(/\s+/g, " ").trim();
          const isActive = activeId === entry.id;
          return (
            <li key={entry.id}>
              <button
                type="button"
                className={`${styles.row} ${isActive ? styles.active : ""}`}
                onClick={() => onSelect(entry)}
                aria-pressed={isActive}
                aria-label={`Show saved result for: ${snippet.slice(0, 90)}`}
              >
                <RiskBadge risk={entry.result.risk} size="sm" />
                <span className={styles.snippet}>{snippet}</span>
                <span className={styles.meta}>
                  <span className={styles.score}>
                    {entry.result.score}
                    <span>/100</span>
                  </span>
                  <span className={styles.when}>
                    {formatWhen(entry.result.checkedAt)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
