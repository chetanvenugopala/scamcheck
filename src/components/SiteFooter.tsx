import { Heart } from "lucide-react";
import { BrandMark } from "./BrandMark";
import styles from "./SiteFooter.module.css";

export const REPO_URL = "https://github.com/chetanvenugopala/scamcheck";

export function SiteFooter({
  variant = "default",
}: {
  variant?: "default" | "glass";
}) {
  return (
    <footer
      className={`${styles.footer} ${variant === "glass" ? styles.glass : ""}`}
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandBlock}>
          <BrandMark className={styles.mark} />
          <div>
            <p className={styles.brandName}>ScamCheck</p>
            <p className={styles.tagline}>
              A second look before you tap, pay or share a code.
            </p>
          </div>
        </div>

        <div className={styles.notes}>
          <p className={styles.note}>
            ScamCheck gives guidance, not a guarantee. If a message asks for
            money, codes or personal details, confirm it through the
            company&apos;s official app or website.
          </p>
          <p className={styles.meta}>
            Built with Next.js · Rules run on the server · History stays in your
            browser
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.supportButton}
          >
            <Heart aria-hidden="true" />
            Support the creator
          </a>
        </div>
      </div>
    </footer>
  );
}
