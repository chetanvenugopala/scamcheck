import type { Metadata } from "next";
import Link from "next/link";
import { ExamplesGrid } from "@/components/ExamplesGrid";
import { ArrowRightIcon } from "@/components/icons";
import { EXAMPLES } from "@/data/examples";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Live examples",
  description:
    "Fifteen realistic SMS and link examples, each checked live by ScamCheck through the same API the checker uses.",
};

export default function ExamplesPage() {
  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.hero}>
        <div>
          <p className="eyebrow">Live test bench</p>
          <h1 className={styles.title}>
            Fifteen messages. <em>Checked live.</em>
          </h1>
        </div>
        <div className={styles.copy}>
          <p>
            Six scam messages and nine normal ones, from fake KYC alerts to a
            real OTP notice. Every verdict on this page is computed when the
            page opens through the same <code>/api/check</code> endpoint that
            the checker uses.
          </p>
          <Link href="/check" className={styles.backLink}>
            Check your own message
            <ArrowRightIcon />
          </Link>
        </div>
      </section>

      <ExamplesGrid examples={EXAMPLES} />
    </div>
  );
}
