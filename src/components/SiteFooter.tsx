import { ShieldCheckIcon } from "./icons";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandBlock}>
          <span className={styles.mark} aria-hidden="true">
            <ShieldCheckIcon />
          </span>
          <div>
            <p className={styles.brandName}>ScamCheck</p>
            <p className={styles.tagline}>
              A second look before you tap, pay or share a code.
            </p>
          </div>
        </div>

        <div className={styles.notes}>
          <p className={styles.note}>
            ScamCheck is a student portfolio project. It gives guidance, not a
            guarantee. If a message asks for money, codes or personal details,
            confirm it through the company&apos;s official app or website.
          </p>
          <p className={styles.meta}>
            Built with Next.js · Rules run on the server · History stays in your
            browser
          </p>
        </div>
      </div>
    </footer>
  );
}
