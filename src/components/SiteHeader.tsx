import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { ShieldCheckIcon } from "./icons";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="ScamCheck home">
          <span className={styles.mark} aria-hidden="true">
            <ShieldCheckIcon />
          </span>
          <span className={styles.name}>ScamCheck</span>
        </Link>
        <div className={styles.right}>
          <NavLinks />
        </div>
      </div>
    </header>
  );
}
