import type { Metadata } from "next";
import { Checker } from "@/components/Checker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { QUICK_SAMPLES } from "@/data/samples";

export const metadata: Metadata = {
  title: "Checker",
  description:
    "Paste a suspicious SMS, WhatsApp message or link. ScamCheck checks it live and explains the risk in plain English.",
};

export default function CheckPage() {
  return (
    <div className="check-page min-h-[100dvh] bg-[var(--aqua-bg)]">
      <SiteHeader variant="overlay" />
      <main>
        <Checker samples={QUICK_SAMPLES} />
      </main>
      <SiteFooter variant="glass" />
    </div>
  );
}
