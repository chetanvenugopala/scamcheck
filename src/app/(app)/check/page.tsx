import type { Metadata } from "next";
import { Checker } from "@/components/Checker";
import { QUICK_SAMPLES } from "@/data/samples";

export const metadata: Metadata = {
  title: "Checker",
  description:
    "Paste a suspicious SMS, WhatsApp message or link. ScamCheck checks it live and explains the risk in plain English.",
};

export default function CheckPage() {
  return (
    <div className="container pb-16 pt-10 sm:pt-14">
      <header className="mx-auto mb-8 max-w-[720px] text-center sm:mb-10">
        <p className="eyebrow justify-center">Run a check</p>
        <h1 className="mt-3 font-display text-[clamp(2.3rem,6vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground">
          Check a message.
        </h1>
        <p className="mx-auto mt-4 max-w-[54ch] text-[0.95rem] leading-relaxed text-muted-foreground">
          Paste an SMS, WhatsApp message or link below. Every result is
          computed live on the server, and your recent checks stay only in this
          browser.
        </p>
      </header>

      <Checker samples={QUICK_SAMPLES} />
    </div>
  );
}
