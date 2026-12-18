import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Gauge,
  Heart,
  Landmark,
  Link2,
  MessageSquare,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import AiSaasHero from "@/components/ui/ai-saas-workflow-hero";
import { BRANDS } from "@/data/brands";
import { getEnabledRules } from "@/rules/registry";

const HOW_IT_WORKS = [
  {
    number: "01",
    icon: FileText,
    title: "Paste the message",
    body: "Add an SMS, WhatsApp message or link. Or load one of the quick samples to try a check.",
  },
  {
    number: "02",
    icon: Link2,
    title: "ScamCheck checks it live",
    body: "It reads every link, looks up domain records and matches the wording against 11 rules.",
  },
  {
    number: "03",
    icon: Gauge,
    title: "Read the verdict",
    body: "Get Low, Medium or High risk, a score out of 100 and the exact reasons behind it.",
  },
];

export default function LandingPage() {
  const enabledRules = getEnabledRules();
  const brandCount = BRANDS.length;
  const brandLogos = BRANDS.map((brand) => ({
    name: brand.name,
    symbol: <span className="block h-1.5 w-1.5 rounded-full bg-primary/70" />,
  }));

  const features = [
    {
      icon: Link2,
      title: "Links and domains",
      body: "Flags raw IP links, URL shorteners, risky domain endings and domains registered in the last 90 days.",
    },
    {
      icon: Landmark,
      title: "Brand lookalikes",
      body: `${brandCount} brands, from SBI to WhatsApp, are protected against lookalike, typo and encoded domains.`,
    },
    {
      icon: MessageSquare,
      title: "Scam wording",
      body: "Spots urgency, KYC alerts, job fees, lottery prizes, OTP requests and APK installs in plain text.",
    },
    {
      icon: Gauge,
      title: "Plain-English report",
      body: `${enabledRules.length} rules run in one pass. Each reason shows the evidence and the points it adds.`,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AiSaasHero
        socialProof={{
          kicker: "COMMONLY IMITATED BRANDS WE CHECK",
          logos: brandLogos,
        }}
      />

      <section
        id="features"
        className="scroll-mt-8 border-t border-border/60 bg-[var(--band)] py-20 sm:py-24"
        aria-labelledby="features-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              What ScamCheck checks
            </p>
            <h2
              id="features-title"
              className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Four checks. One clear answer.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              No sign-in, no paid lookups and no black box. ScamCheck runs{" "}
              {enabledRules.length} transparent rules and shows you why it
              reached its verdict.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
              </article>
            ))}
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {[
              "No sign-in",
              "History stays in this browser",
              `${brandCount} brands checked`,
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-8 border-t border-border/60 bg-background pb-20 pt-20 sm:pb-24 sm:pt-24"
        aria-labelledby="how-it-works-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              How it works
            </p>
            <h2
              id="how-it-works-title"
              className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              A second look before you tap, pay or share a code.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Three simple steps. Every result is computed live, and the message
              is never stored on the server.
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => (
              <li
                key={step.number}
                className="flex flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-muted-foreground">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col items-start gap-6 rounded-3xl bg-[var(--cta-bg)] p-7 text-[var(--cta-text)] sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--cta-accent)]">
                Check before you act
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Got a message that feels off?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--cta-muted)] sm:text-base">
                Paste it into the checker, or see how ScamCheck rates 15 real
                examples first.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/check"
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--cta-accent)] px-5 text-sm font-semibold text-[var(--cta-accent-text)] transition-colors duration-200 hover:bg-[var(--cta-accent-hover)]"
              >
                Check a message
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/examples"
                className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg border border-[var(--cta-border)] px-5 text-sm font-medium text-[var(--cta-text)] transition-colors duration-200 hover:bg-[var(--cta-hover)]"
              >
                See 15 examples
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 bg-[var(--band)] py-10 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
          <div className="flex items-start gap-3">
            <BrandMark className="h-10 w-10 flex-none rounded-[10px]" />
            <div>
              <p className="font-display text-lg font-semibold tracking-tight text-foreground">
                ScamCheck
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                A second look before you tap, pay or share a code.
              </p>
            </div>
          </div>

          <div className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            <p>
              ScamCheck gives guidance, not a guarantee. If a message asks for
              money, codes or personal details, confirm it through the
              company&apos;s official app or website.
            </p>
            <p className="mt-2 text-xs">
              Built with Next.js · Rules run on the server · History stays in
              your browser
            </p>
            <a
              href="https://github.com/chetanvenugopala/scamcheck"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Support the creator
            </a>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground"
          >
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <Link href="/check" className="transition-colors hover:text-primary">
              Checker
            </Link>
            <Link
              href="/examples"
              className="transition-colors hover:text-primary"
            >
              Examples
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
