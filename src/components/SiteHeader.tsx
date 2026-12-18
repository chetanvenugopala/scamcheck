import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./SiteHeader.module.css";

export function SiteHeader({
  variant = "default",
}: {
  variant?: "default" | "overlay";
}) {
  return (
    <header
      className={`${styles.header} ${variant === "overlay" ? styles.overlay : ""}`}
    >
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="ScamCheck home">
          <BrandMark className={styles.mark} />
          <span className={styles.name}>ScamCheck</span>
        </Link>
        <div className={styles.right}>
          <NavLinks />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
