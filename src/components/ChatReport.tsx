import type { CSSProperties } from "react";
import type { RiskLevel, RiskReport } from "@/rules/types";
import { BoltIcon, CheckCircleIcon } from "./icons";
import { RiskBadge } from "./RiskBadge";
import styles from "./ChatReport.module.css";

const VERDICT_COPY: Record<RiskLevel, { headline: string; summary: string }> = {
  high: {
    headline: "High risk. Do not engage.",
    summary:
      "Strong scam signals were found. Do not tap links, pay or share codes. Delete the message.",
  },
  medium: {
    headline: "Caution. Verify first.",
    summary:
      "Some warning signs are present. Confirm the request through the official app or website before you act.",
  },
  low: {
    headline: "Low risk. Stay alert.",
    summary:
      "No strong scam signals were found. Stay careful with money, codes and unexpected requests.",
  },
};

function formatCheckedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function domainLine(status: string): string {
  if (status === "ok") return "Age checked";
  if (status === "not-found") return "No public record";
  return "Lookup unavailable";
}

function headingId(report: RiskReport): string {
  return `report-${report.checkedAt}-${report.score}`;
}

export function ChatReport({ result }: { result: RiskReport }) {
  const copy = VERDICT_COPY[result.risk];
  const strongCount = result.findings.filter((finding) => finding.strong).length;
  const checkTime = formatCheckedAt(result.checkedAt);
  const scoreAngle = Math.max(0, Math.min(100, result.score)) * 3.6;
  const ringStyle = { "--score-angle": `${scoreAngle}deg` } as CSSProperties;
  const { meta, domainChecks, findings } = result;
  const titleId = headingId(result);

  return (
    <div className={styles.report} aria-labelledby={titleId}>
      <div className={styles.top}>
        <RiskBadge risk={result.risk} />
        <span className={styles.checkedAt}>
          {checkTime ? `Checked at ${checkTime}` : "Live check"}
        </span>
      </div>

      <div className={styles.verdict}>
        <div className={styles.verdictCopy}>
          <h2 id={titleId} className={styles.headline}>
            {copy.headline}
          </h2>
          <p className={styles.summary}>{copy.summary}</p>
        </div>
        <div
          className={styles.scoreWrap}
          role="img"
          aria-label={`Risk score ${result.score} out of 100`}
        >
          <div className={styles.ring} style={ringStyle}>
            <div className={styles.ringInner}>
              <span className={styles.scoreNumber}>{result.score}</span>
              <span className={styles.scoreOutOf}>/ 100</span>
            </div>
          </div>
          <span className={styles.scoreLabel}>Risk score</span>
        </div>
      </div>

      {strongCount > 0 ? (
        <p className={styles.floorNote}>
          <BoltIcon className={styles.floorIcon} />
          <span>
            {strongCount === 1
              ? "One strong signal was found."
              : `${strongCount} strong signals were found.`}{" "}
            That sets the minimum risk to Medium, whatever the score.
          </span>
        </p>
      ) : null}

      <section className={styles.section} aria-labelledby={`${titleId}-reasons`}>
        <div className={styles.sectionHead}>
          <h3 id={`${titleId}-reasons`} className={styles.sectionTitle}>
            Reasons
          </h3>
          <span className={styles.count}>
            {findings.length === 0
              ? "No findings"
              : `${findings.length} finding${findings.length === 1 ? "" : "s"}`}
          </span>
        </div>

        {findings.length === 0 ? (
          <div className={styles.clean}>
            <CheckCircleIcon className={styles.cleanIcon} />
            <div>
              <p className={styles.cleanTitle}>No rules matched this message.</p>
              <p className={styles.cleanText}>
                Stay careful with money, codes and unexpected links.
              </p>
            </div>
          </div>
        ) : (
          <ol className={styles.findings}>
            {findings.map((finding, index) => (
              <li
                key={`${finding.ruleId}-${index}`}
                className={styles.finding}
                data-strong={finding.strong}
              >
                <div className={styles.findingHead}>
                  <span className={styles.number} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h4 className={styles.findingTitle}>{finding.title}</h4>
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
        )}
      </section>

      <section className={styles.section} aria-labelledby={`${titleId}-links`}>
        <div className={styles.sectionHead}>
          <h3 id={`${titleId}-links`} className={styles.sectionTitle}>
            Link check
          </h3>
          <span className={styles.count}>
            {meta.linksFound === 0
              ? "No links"
              : `${meta.linksFound} link${meta.linksFound === 1 ? "" : "s"}`}
          </span>
        </div>

        {domainChecks.length === 0 ? (
          <p className={styles.linkEmpty}>
            {meta.linksFound === 0
              ? "No links were found in this message."
              : "No domain age lookup was needed for the links in this message."}
          </p>
        ) : (
          <ul className={styles.domains}>
            {domainChecks.map((check) => (
              <li key={check.domain} className={styles.domainRow}>
                <span className={styles.domainName}>{check.domain}</span>
                <span className={styles.domainMeta}>
                  {check.status === "ok" && check.ageDays !== undefined
                    ? `Registered ${check.ageDays} day${check.ageDays === 1 ? "" : "s"} ago`
                    : domainLine(check.status)}
                  {check.status === "ok" && check.registeredAt
                    ? ` · ${formatDate(check.registeredAt)}`
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className={styles.footer}>
        <p className={styles.metaRow}>
          <span>
            <strong>{meta.rulesRun}</strong> rules run
          </span>
          <span>
            <strong>{meta.linksFound}</strong>{" "}
            {meta.linksFound === 1 ? "link" : "links"} found
          </span>
          <span>
            <strong>{domainChecks.length}</strong>{" "}
            {domainChecks.length === 1 ? "domain" : "domains"} checked
          </span>
        </p>
        {meta.failedRules.length > 0 ? (
          <p className={styles.warning}>
            Some rules could not finish: {meta.failedRules.join(", ")}. The
            verdict uses the rules that did run.
          </p>
        ) : null}
        <p className={styles.disclaimer}>
          A rule-based guide, not a guarantee. Confirm requests through the
          company&apos;s official app or website.
        </p>
      </footer>
    </div>
  );
}
