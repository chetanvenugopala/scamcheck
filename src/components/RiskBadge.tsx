import type { RiskLevel } from "@/rules/types";
import {
  AlertTriangleIcon,
  OctagonAlertIcon,
  ShieldCheckIcon,
} from "./icons";
import styles from "./RiskBadge.module.css";

export const RISK_LABEL: Record<RiskLevel, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
};

interface RiskBadgeProps {
  risk: RiskLevel;
  size?: "sm" | "md";
}

export function RiskBadge({ risk, size = "md" }: RiskBadgeProps) {
  const Icon =
    risk === "high"
      ? OctagonAlertIcon
      : risk === "medium"
        ? AlertTriangleIcon
        : ShieldCheckIcon;

  return (
    <span
      className={`${styles.badge} ${styles[risk]} ${size === "sm" ? styles.small : ""}`}
      data-risk={risk}
    >
      <Icon className={styles.icon} />
      <span>{RISK_LABEL[risk]}</span>
    </span>
  );
}
