import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Gauge,
  Landmark,
  Link2,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import AiSaasHero from "@/components/ui/ai-saas-workflow-hero";
import { BRANDS } from "@/data/brands";
import { getEnabledRules } from "@/rules/registry";

const PROOF_BRAND_IDS = ["hdfc", "sbi", "phonepe", "paytm", "indiapost", "amazon"];

const HOW_IT_WORKS = [
  {
    number: "01",
    icon: FileText,
    title: "Paste the message",
    body: "Drop in an SMS, WhatsApp message or link. Or pick one of three quick samples to see how a check works.",
  },
  {
    number: "02",
    icon: Link2,
    title: "Rules run live",
    body: "Every link, domain record and scam phrase is checked on the server for that message. Nothing is precomputed.",
  },
  {
    number: "03",
    icon: Gauge,
    title: "Read the verdict",
    body: "Get Low, Medium or High risk, a score out of 100 and the exact evidence behind every finding.",
  },
];

export default function LandingPage() {
  const enabledRules = getEnabledRules();
  const brandCount = BRANDS.length;
  const brandLogos = PROOF_BRAND_IDS.map((id) => BRANDS.find((brand) => brand.id === id))
    .filter((brand): brand is (typeof BRANDS)[number] => Boolean(brand))
    .map((brand) => ({
      name: brand.name,
      symbol: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
    }));

  const features = [
    {
      icon: Link2,
      title: "Links and domains",
      body: "Raw IP hosts, URL shorteners and risky TLDs are flagged. Domain age comes from live RDAP records.",
    },
    {
      icon: Landmark,
      title: "Brand lookalikes",
      body: `${brandCount} Indian and global brands are protected against lookalike, typo and punycode domains.`,
    },
    {
      icon: MessageSquare,
      title: "Scam wording",
      body: "Urgency, fake KYC alerts, job fees, lottery prizes, OTP requests and APK installs are matched in plain text.",
    },
    {
      icon: Gauge,
      title: "Plain-English report",
      body: `Each check runs ${enabledRules.length} rules and returns a score out of 100 with the evidence behind every finding.`,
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
        className="scroll-mt-8 border-t border-border/60 bg-background py-20 sm:py-24"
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
              Four checks in one plain answer.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              No sign-in, no paid lookups and no black box. ScamCheck runs a
              small set of transparent rules and shows you why it reached its
              verdict.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-border/70 bg-card/70 p-6 shadow-xs"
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
              "Every verdict computed live",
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
        className="scroll-mt-8 border-t border-border/60 bg-muted/30 py-20 sm:py-24"
        aria-labelledby="how-it-works-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
                How it works
              </p>
              <h2
                id="how-it-works-title"
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                A second look before you tap, pay or share a code.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                ScamCheck gives you guidance, not a guarantee. If a message asks
                for money, codes or personal details, confirm it through the
                company&apos;s official app or website.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/check"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary/90"
                >
                  Check a message
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/examples"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-border/80 bg-background px-6 text-sm font-medium text-foreground shadow-xs transition-colors duration-200 hover:bg-muted/80"
                >
                  See 15 live examples
                </Link>
              </div>
            </div>

            <ol className="lg:col-span-7 flex flex-col gap-4">
              {HOW_IT_WORKS.map((step) => (
                <li
                  key={step.number}
                  className="flex items-start gap-4 rounded-2xl border border-border/70 bg-card/80 p-5 shadow-xs sm:p-6"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-primary text-primary-foreground">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[11px] font-medium text-muted-foreground">
                        {step.number}
                      </span>
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 bg-background py-10 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-foreground text-primary-foreground">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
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
              ScamCheck is a student portfolio project. It gives guidance, not a
              guarantee. If a message asks for money, codes or personal details,
              confirm it through the company&apos;s official app or website.
            </p>
            <p className="mt-2 text-xs">
              Built with Next.js · Rules run on the server · History stays in
              your browser
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground">
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <Link href="/check" className="transition-colors hover:text-primary">
              Checker
            </Link>
            <Link href="/examples" className="transition-colors hover:text-primary">
              Examples
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
