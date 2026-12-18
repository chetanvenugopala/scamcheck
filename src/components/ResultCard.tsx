import type { CSSProperties } from "react";
import type { RiskLevel, RiskReport } from "@/rules/types";
import { RISK_LABEL } from "./RiskBadge";
import { RiskBadge } from "./RiskBadge";
import { ReasonList } from "./ReasonList";
import { BoltIcon, ShieldCheckIcon } from "./icons";
import styles from "./ResultCard.module.css";

const VERDICT_COPY: Record<RiskLevel, { headline: string; summary: string }> = {
  high: {
    headline: "High risk. Do not engage.",
    summary:
      "Several scam signals are present. Do not tap links, pay, install files or share codes. Report the message and delete it.",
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

function domainSummary(result: RiskReport): string {
  const { domainsChecked, domainsResolved, domainsUnavailable } = result.meta;
  if (domainsChecked === 0) return "No domain age lookup needed";

  const parts: string[] = [];
  if (domainsResolved > 0) {
    parts.push(
      `Domain age checked for ${domainsResolved} of ${domainsChecked} ${
        domainsChecked === 1 ? "domain" : "domains"
      }`,
    );
  } else {
    parts.push("RDAP returned no registration date");
  }
  if (domainsUnavailable > 0) {
    parts.push(`RDAP unavailable for ${domainsUnavailable}`);
  }
  return parts.join(" · ");
}

function ResultSkeleton() {
  return (
    <div
      className={`${styles.card} ${styles.loadingCard} panel`}
      aria-busy="true"
      aria-live="polite"
    >
      <div className={styles.loadingTop}>
        <span className={`skeleton ${styles.skLine}`} style={{ width: "30%" }} />
        <span className={`skeleton ${styles.skPill}`} />
      </div>

      <div className={styles.loadingHero}>
        <div className={styles.loadingLines}>
          <span
            className={`skeleton ${styles.skLine} ${styles.skHeadline}`}
            style={{ width: "82%" }}
          />
          <span className={`skeleton ${styles.skLine}`} style={{ width: "96%" }} />
          <span className={`skeleton ${styles.skLine}`} style={{ width: "70%" }} />
        </div>
        <span className={`skeleton ${styles.skRing}`} />
      </div>

      <p className={styles.loadingText}>
        <span className="spinner spinner-dark" aria-hidden="true" />
        Checking links and domain records…
      </p>
      <p className={styles.loadingHint}>
        Domain age can take a few seconds. If RDAP does not answer, the other
        rules still finish the check.
      </p>

      <div className={styles.loadingRows} aria-hidden="true">
        <span className={`skeleton ${styles.skRow}`} />
        <span className={`skeleton ${styles.skRow}`} />
      </div>
    </div>
  );
}

function EmptyResult() {
  return (
    <div className={`${styles.card} ${styles.emptyCard} panel`}>
      <div className={styles.emptyArt} aria-hidden="true">
        <span className={styles.emptyOrbit} />
        <span className={styles.emptyDisc}>
          <ShieldCheckIcon className={styles.emptyShield} />
        </span>
      </div>
      <p className="kicker">Step 2 · Risk report</p>
      <h2 className={styles.emptyTitle}>Your result will appear here.</h2>
      <p className={styles.emptyText}>
        Paste a message and run the check. We look at every link, its domain
        age, brand lookalikes and the wording of the message.
      </p>
      <div className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <i className={`${styles.legendDot} ${styles.dotLow}`} />
          Low
        </span>
        <span className={styles.legendItem}>
          <i className={`${styles.legendDot} ${styles.dotMedium}`} />
          Medium
        </span>
        <span className={styles.legendItem}>
          <i className={`${styles.legendDot} ${styles.dotHigh}`} />
          High
        </span>
      </div>
    </div>
  );
}

interface ResultCardProps {
  result: RiskReport | null;
  loading: boolean;
}

export function ResultCard({ result, loading }: ResultCardProps) {
  if (loading) return <ResultSkeleton />;
  if (!result) return <EmptyResult />;

  const copy = VERDICT_COPY[result.risk];
  const strongCount = result.findings.filter((finding) => finding.strong).length;
  const checkTime = formatCheckedAt(result.checkedAt);
  const scoreAngle = Math.max(0, Math.min(100, result.score)) * 3.6;
  const ringStyle = { "--score-angle": `${scoreAngle}deg` } as CSSProperties;
  const findingCount = result.findings.length;

  return (
    <article
      className={`${styles.card} ${styles.resultCard} panel risk-${result.risk}`}
      aria-live="polite"
      aria-label={`Risk report: ${RISK_LABEL[result.risk]}`}
    >
      <header className={styles.top}>
        <div>
          <p className="kicker">Step 2 · Risk report</p>
          {checkTime ? (
            <span className={styles.checkedAt}>Checked at {checkTime}</span>
          ) : null}
        </div>
        <RiskBadge risk={result.risk} />
      </header>

      <div className={styles.verdict}>
        <div className={styles.verdictCopy}>
          <h2 className={styles.headline}>{copy.headline}</h2>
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
              ? "A strong signal was found"
              : `${strongCount} strong signals were found`}
            . That sets the minimum risk to Medium, whatever the score.
          </span>
        </p>
      ) : null}

      <section className={styles.reasons} aria-labelledby="reasons-title">
        <div className={styles.reasonsHead}>
          <h3 id="reasons-title" className={styles.reasonsTitle}>
            Why this verdict
          </h3>
          <span className={styles.findingCount}>
            {findingCount === 0
              ? "No findings"
              : `${findingCount} finding${findingCount === 1 ? "" : "s"}`}
          </span>
        </div>
        <ReasonList findings={result.findings} />
      </section>

      <footer className={styles.meta}>
        <div className={styles.metaRow}>
          <span>
            <strong>{result.meta.rulesRun}</strong> rules run
          </span>
          <span>
            <strong>{result.meta.linksFound}</strong>{" "}
            {result.meta.linksFound === 1 ? "link" : "links"} found
          </span>
          <span>{domainSummary(result)}</span>
        </div>
        {result.meta.failedRules.length > 0 ? (
          <p className={styles.metaWarning}>
            Some rules could not finish: {result.meta.failedRules.join(", ")}.
            The verdict uses the rules that did run.
          </p>
        ) : null}
        <p className={styles.disclaimer}>
          This is a rule-based guide, not a guarantee. When in doubt, contact
          the company through its official app or website.
        </p>
      </footer>
    </article>
  );
}
