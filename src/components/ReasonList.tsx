import type { RuleFinding } from "@/rules/types";
import { BoltIcon, CheckCircleIcon } from "./icons";
import styles from "./ReasonList.module.css";

interface ReasonListProps {
  findings: readonly RuleFinding[];
}

export function ReasonList({ findings }: ReasonListProps) {
  if (findings.length === 0) {
    return (
      <div className={styles.empty}>
        <CheckCircleIcon className={styles.emptyIcon} />
        <div>
          <p className={styles.emptyTitle}>No suspicious signals matched</p>
          <p className={styles.emptyText}>
            None of the current rules found a reason to worry. Stay careful with
            money, codes and unexpected links.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ol className={styles.list}>
      {findings.map((finding, index) => (
        <li
          key={`${finding.ruleId}-${index}`}
          className={styles.item}
          data-strong={finding.strong}
        >
          <div className={styles.itemHead}>
            <span className={styles.number} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h4 className={styles.itemTitle}>{finding.title}</h4>
            <span className={styles.weightGroup}>
              {finding.strong ? (
                <span className={styles.strong}>
                  <BoltIcon className={styles.strongIcon} />
                  Strong
                </span>
              ) : null}
              <span
                className={styles.weight}
                title="Points added to the risk score"
              >
                +{finding.weight}
              </span>
            </span>
          </div>

          <p className={styles.reason}>{finding.reason}</p>

          {finding.evidence.length > 0 ? (
            <ul className={styles.evidence} aria-label="Evidence">
              {finding.evidence.map((line, evidenceIndex) => (
                <li key={`${line}-${evidenceIndex}`} className={styles.chip}>
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
