"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Gauge,
  Landmark,
  Link2,
  Menu,
  MessageSquare,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavLinkItem {
  label: string;
  href: string;
}
export interface NavActionItem {
  label: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
}
export interface NavigationProps {
  logo?: { text: string; href?: string };
  links?: NavLinkItem[];
  actions?: NavActionItem[];
}
export type WorkflowIconName = "links" | "brands" | "wording" | "score";
export interface WorkflowNodeItem {
  id: string;
  title: string;
  iconName: WorkflowIconName;
  metric: string;
  description: string;
}
export interface LogoItem {
  name: string;
  symbol: React.ReactNode;
}
export interface HeroActionProps {
  label: string;
  href?: string;
  onClick?: () => void;
}
export interface AiSaasHeroProps {
  className?: string;
  navigation?: NavigationProps;
  badge?: { text: string; href?: string };
  headline?: { line1?: string; line2?: string; highlight: string };
  subheadline?: string;
  primaryAction?: HeroActionProps;
  secondaryAction?: HeroActionProps;
  workflow?: { nodes?: WorkflowNodeItem[] };
  socialProof?: { kicker?: string; logos?: LogoItem[] };
}

export function PixelCrosshair({
  className,
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-primary flex-shrink-0 select-none", className)}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="4.5" height="4.5" rx="0.5" />
      <rect x="12.5" y="1" width="4.5" height="4.5" rx="0.5" />
      <rect x="6.75" y="6.75" width="4.5" height="4.5" rx="0.5" />
      <rect x="1" y="12.5" width="4.5" height="4.5" rx="0.5" />
      <rect x="12.5" y="12.5" width="4.5" height="4.5" rx="0.5" />
    </svg>
  );
}

/** Internal routes use next/link; hash anchors and external URLs use <a>. */
function SmartLink({
  href = "/",
  className,
  children,
  onClick,
  title,
  ...rest
}: {
  href?: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  "aria-label"?: string;
}) {
  if (href.startsWith("#") || href.startsWith("http")) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        title={title}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className} onClick={onClick} title={title} {...rest}>
      {children}
    </Link>
  );
}

const PROTECTED_BRAND_NAMES = [
  "HDFC Bank",
  "SBI",
  "PhonePe",
  "Paytm",
  "India Post",
  "Amazon",
];

export const DEFAULT_LOGOS: LogoItem[] = PROTECTED_BRAND_NAMES.map((name) => ({
  name,
  symbol: <ShieldCheck className="h-4 w-4" />,
}));

export const DEFAULT_WORKFLOW_NODES: WorkflowNodeItem[] = [
  {
    id: "links",
    title: "Links",
    iconName: "links",
    metric: "Every link is extracted and its host is checked",
    description:
      "Raw IP hosts, URL shorteners, risky TLDs and brand-new domains from live RDAP records.",
  },
  {
    id: "brands",
    title: "Brands",
    iconName: "brands",
    metric: "26 protected Indian and global brands",
    description:
      "Lookalike, typo and punycode domains that imitate banks, UPI apps, couriers and more.",
  },
  {
    id: "wording",
    title: "Wording",
    iconName: "wording",
    metric: "Urgency, KYC, fees, prizes, OTPs and APKs",
    description:
      "Scam phrases such as blocked accounts, registration fees and prize claims are matched in plain text.",
  },
  {
    id: "score",
    title: "Score",
    iconName: "score",
    metric: "Low, Medium or High with a score out of 100",
    description:
      "Weighted findings produce a plain-English verdict with the exact evidence behind it.",
  },
];

function renderNodeIcon(name: WorkflowNodeItem["iconName"]) {
  switch (name) {
    case "links":
      return <Link2 className="h-3.5 w-3.5 text-primary" />;
    case "brands":
      return <Landmark className="h-3.5 w-3.5 text-primary" />;
    case "wording":
      return <MessageSquare className="h-3.5 w-3.5 text-primary" />;
    case "score":
      return <Gauge className="h-3.5 w-3.5 text-primary" />;
    default:
      return <ShieldCheck className="h-3.5 w-3.5 text-primary" />;
  }
}

export default function AiSaasHero({
  className,
  navigation = {
    logo: { text: "ScamCheck", href: "/" },
    links: [
      { label: "Home", href: "/" },
      { label: "Checker", href: "/check" },
      { label: "Examples", href: "/examples" },
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
    ],
    actions: [
      { label: "See examples", variant: "ghost", href: "/examples" },
      { label: "Check a message", variant: "primary", href: "/check" },
    ],
  },
  badge = { text: "Scam checks for Indian UPI and SMS", href: "#how-it-works" },
  headline = { line1: "Know before", line2: "you", highlight: "tap." },
  subheadline = "Paste a suspicious SMS, WhatsApp message or link. ScamCheck checks it live and explains the risk in plain English, in seconds.",
  primaryAction = { label: "See live examples", href: "/examples" },
  secondaryAction = { label: "Check a message", href: "/check" },
  workflow = { nodes: DEFAULT_WORKFLOW_NODES },
  socialProof = {
    kicker: "COMMONLY IMITATED BRANDS WE CHECK",
    logos: DEFAULT_LOGOS,
  },
}: AiSaasHeroProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string>(
    workflow.nodes?.[0]?.id ?? "links",
  );
  const nodes = workflow.nodes ?? DEFAULT_WORKFLOW_NODES;

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden bg-background text-foreground transition-colors duration-200",
        className,
      )}
      aria-label="ScamCheck hero"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        aria-hidden="true"
      >
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="hero-grid-pattern"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-border/70"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid-pattern)" />
        </svg>
      </div>

      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-full max-w-3xl -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute left-8 top-6 hidden opacity-35 lg:block">
        <PixelCrosshair size={14} className="text-muted-foreground" />
      </div>
      <div className="pointer-events-none absolute right-8 top-6 hidden opacity-35 lg:block">
        <PixelCrosshair size={14} className="text-muted-foreground" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="relative flex h-20 items-center justify-between border-b border-border/40">
          <SmartLink
            href={navigation.logo?.href ?? "/"}
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground transition-opacity duration-200 hover:opacity-90 sm:text-2xl"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <ShieldCheck className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
            </span>
            {navigation.logo?.text ?? "ScamCheck"}
          </SmartLink>

          <nav
            className="hidden items-center gap-7 md:flex lg:gap-9"
            aria-label="Main Navigation"
          >
            {navigation.links?.map((link) => (
              <SmartLink
                key={link.label}
                href={link.href}
                className="text-xs font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground lg:text-sm"
              >
                {link.label}
              </SmartLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {navigation.actions?.map((action) => {
              if (action.variant === "primary") {
                return (
                  <SmartLink
                    key={action.label}
                    href={action.href ?? "/check"}
                    onClick={action.onClick}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary/90"
                  >
                    {action.label}
                  </SmartLink>
                );
              }
              return (
                <SmartLink
                  key={action.label}
                  href={action.href ?? "#how-it-works"}
                  onClick={action.onClick}
                  className="inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-xs font-medium text-foreground transition-colors duration-200 hover:bg-muted"
                >
                  {action.label}
                </SmartLink>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors duration-200 hover:bg-muted md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          {mobileMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-2 w-full rounded-xl border border-border bg-card p-6 shadow-xl md:hidden">
              <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
                {navigation.links?.map((link) => (
                  <SmartLink
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-foreground transition-colors duration-200 hover:text-primary"
                  >
                    {link.label}
                  </SmartLink>
                ))}
                <div className="flex flex-col gap-2.5 border-t border-border pt-4">
                  {navigation.actions?.map((action) => (
                    <SmartLink
                      key={action.label}
                      href={action.href ?? "/check"}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        action.onClick?.();
                      }}
                      className={cn(
                        "inline-flex h-10 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-200",
                        action.variant === "primary"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border border-border text-foreground hover:bg-muted",
                      )}
                    >
                      {action.label}
                    </SmartLink>
                  ))}
                </div>
              </nav>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 items-center gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-16 lg:py-20">
          <div className="flex flex-col items-start lg:col-span-6 xl:col-span-6">
            {badge?.text &&
              (badge.href ? (
                <SmartLink
                  href={badge.href}
                  className="group mb-6 inline-flex items-center gap-2 rounded-md border border-border/60 bg-muted/50 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground transition-colors duration-200 hover:border-primary/50 hover:text-foreground"
                >
                  <PixelCrosshair size={10} className="text-primary" />
                  <span>{badge.text}</span>
                  <span className="text-muted-foreground/60 transition-colors duration-200 group-hover:text-primary">
                    →
                  </span>
                </SmartLink>
              ) : (
                <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-border/60 bg-muted/50 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <PixelCrosshair size={10} className="text-primary" />
                  <span>{badge.text}</span>
                </div>
              ))}

            <h1 className="mb-6 text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-[3.85rem]">
              {headline.line1 ?? "Know before"}{" "}
              <br className="hidden sm:inline" />
              {headline.line2 ?? "you"} <br className="hidden sm:inline" />
              <span className="font-bold text-primary">{headline.highlight}</span>
            </h1>

            <p className="mb-8 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              {subheadline}
            </p>

            <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:gap-4">
              {primaryAction && (
                <SmartLink
                  href={primaryAction.href ?? "/examples"}
                  onClick={primaryAction.onClick}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border/80 bg-background px-6 text-sm font-medium text-foreground shadow-xs transition-colors duration-200 hover:bg-muted/80 sm:w-auto"
                >
                  {primaryAction.label}
                </SmartLink>
              )}
              {secondaryAction && (
                <SmartLink
                  href={secondaryAction.href ?? "/check"}
                  onClick={secondaryAction.onClick}
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary/90 sm:w-auto"
                >
                  {secondaryAction.label}
                </SmartLink>
              )}
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-6 xl:col-span-6">
            <div className="relative w-full max-w-md lg:max-w-lg">
              <div className="absolute -left-3.5 -top-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -right-3.5 -top-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -bottom-3.5 -left-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -bottom-3.5 -right-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>

              <div className="relative aspect-[4/3.3] w-full overflow-hidden rounded-2xl border border-border/80 bg-card/60 p-6 shadow-xs backdrop-blur-xs sm:p-8">
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  aria-hidden="true"
                >
                  <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern
                        id="canvas-dot-grid"
                        width="18"
                        height="18"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle
                          cx="2"
                          cy="2"
                          r="1"
                          fill="currentColor"
                          className="text-muted-foreground"
                        />
                      </pattern>
                    </defs>
                    <rect
                      width="100%"
                      height="100%"
                      fill="url(#canvas-dot-grid)"
                    />
                  </svg>
                </div>

                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 460 360"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <defs>
                    <filter
                      id="packet-glow"
                      x="-20%"
                      y="-20%"
                      width="140%"
                      height="140%"
                    >
                      <feGaussianBlur stdDeviation="1.5" result="blur" />
                      <feComposite
                        in="SourceGraphic"
                        in2="blur"
                        operator="over"
                      />
                    </filter>
                  </defs>
                  {[
                    "M 230 158 C 230 90, 185 48, 140 48",
                    "M 230 158 C 230 90, 275 48, 320 48",
                    "M 230 202 C 230 270, 185 312, 140 312",
                    "M 230 202 C 230 270, 275 312, 320 312",
                  ].map((d, i) => (
                    <g key={d}>
                      <path
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        className="text-border"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        className="animate-dash-flow text-primary opacity-70"
                      />
                      <circle
                        r="2.5"
                        fill="currentColor"
                        className="text-primary"
                        filter="url(#packet-glow)"
                      >
                        <animateMotion
                          path={d}
                          dur={`${2.4 + i * 0.25}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    </g>
                  ))}
                </svg>

                <div className="relative flex h-full w-full flex-col justify-between">
                  <div className="z-10 flex w-full items-center justify-between">
                    {[nodes[0], nodes[1]].map(
                      (n) =>
                        n && (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setActiveNodeId(n.id)}
                            className={cn(
                              "group relative flex cursor-pointer items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200",
                              activeNodeId === n.id
                                ? "border-primary ring-1 ring-primary/40"
                                : "border-border/80 hover:border-primary/50",
                            )}
                            aria-pressed={activeNodeId === n.id}
                            title={n.metric}
                          >
                            <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                              {renderNodeIcon(n.iconName)}
                            </span>
                            <span className="text-xs font-medium text-foreground">
                              {n.title}
                            </span>
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                          </button>
                        ),
                    )}
                  </div>

                  <div className="z-10 my-auto flex items-center justify-center">
                    <div className="group relative">
                      <div className="absolute -inset-2 animate-pulse rounded-xl bg-primary/20 blur-xs" />
                      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform duration-200 active:scale-95">
                        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  <div className="z-10 flex w-full items-center justify-between">
                    {[nodes[2], nodes[3]].map(
                      (n) =>
                        n && (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setActiveNodeId(n.id)}
                            className={cn(
                              "group relative flex cursor-pointer items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200",
                              activeNodeId === n.id
                                ? "border-primary ring-1 ring-primary/40"
                                : "border-border/80 hover:border-primary/50",
                            )}
                            aria-pressed={activeNodeId === n.id}
                            title={n.metric}
                          >
                            <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                              {renderNodeIcon(n.iconName)}
                            </span>
                            <span className="text-xs font-medium text-foreground">
                              {n.title}
                            </span>
                            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                          </button>
                        ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border/40 pb-12 pt-8 sm:mt-10 sm:pb-16 sm:pt-10">
          {socialProof?.kicker && (
            <div className="mb-7 flex items-center justify-center gap-2.5">
              <PixelCrosshair
                size={11}
                className="text-muted-foreground/60"
              />
              <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                {socialProof.kicker}
              </span>
              <PixelCrosshair
                size={11}
                className="text-muted-foreground/60"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 opacity-75 transition-opacity duration-200 hover:opacity-95 sm:gap-x-8">
            {socialProof?.logos?.map((logo, index) => (
              <React.Fragment key={logo.name}>
                <div
                  className="group flex cursor-default items-center gap-2 text-foreground/80 transition-colors duration-200 hover:text-foreground"
                  title={logo.name}
                >
                  <span className="text-foreground/70 transition-colors duration-200 group-hover:text-primary">
                    {logo.symbol}
                  </span>
                  <span className="text-xs font-semibold tracking-tight sm:text-sm">
                    {logo.name}
                  </span>
                </div>
                {index < (socialProof.logos?.length ?? 0) - 1 && (
                  <span
                    className="hidden select-none text-xs text-border sm:inline-block"
                    aria-hidden="true"
                  >
                    |
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <div
              className="relative h-0.5 w-24 overflow-hidden rounded-full bg-muted"
              role="presentation"
            >
              <div className="absolute left-1/2 top-0 h-full w-4 -translate-x-1/2 rounded-full bg-primary transition-transform duration-300" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
