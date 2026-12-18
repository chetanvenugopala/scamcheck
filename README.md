<div align="center">

<img src="src/app/icon.svg" alt="ScamCheck icon" width="96" height="96" />

# ScamCheck

**Know before you tap.**

ScamCheck checks a suspicious SMS, WhatsApp message or link and explains the risk in plain English. Paste a message and it returns a **Low**, **Medium** or **High** risk level, a score out of 100, and a short list of reasons with the exact evidence behind each one.

It is built with Next.js (App Router), TypeScript, Tailwind CSS v4 and shadcn-style components (clsx, tailwind-merge, lucide-react and framer-motion), with CSS Modules for the checker, history and examples views, and Vitest for tests. There is no login, no paid API and no API key.

<br/>

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/live%20demo-defined--scamcheck.vercel.app-0f6b57?style=for-the-badge)](https://defined-scamcheck.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-chetanvenugopala%2Fscamcheck-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/chetanvenugopala/scamcheck)
[![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](#deploy-to-vercel)
![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-169%20passing-brightgreen?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-mobile--first%20web-brightgreen?style=for-the-badge)

</div>

## Start here

| Need | Go to |
| --- | --- |
| Try the checker | [Open the live checker](https://defined-scamcheck.vercel.app/check) |
| See 15 live examples | [Open the live examples](https://defined-scamcheck.vercel.app/examples) |
| View the screenshots | [UI preview](#ui-preview) |
| Understand the checks | [How it works](#how-it-works) |
| Run the project | [Run locally](#run-locally) |
| Source code | [GitHub repository](https://github.com/chetanvenugopala/scamcheck) |
| Publish the site | [Deploy to Vercel](#deploy-to-vercel) |
| Report a problem | [GitHub issues](https://github.com/chetanvenugopala/scamcheck/issues) |

> **Two pages, one deployment:** The landing page lives at `/`, and the app lives at `/check` and `/examples`. Old paths (`/checker`, `/app`, `/scan`) redirect to `/check`.

## How to use it

1. **Open the landing page** at `/` to see what ScamCheck checks.
2. **Open the checker** at `/check`. The whole page is an animated aquarium with a chat box floating inside it. Paste an SMS, WhatsApp message or link into the chat box, or pick one of the three example buttons.
3. **Run the check** with the arrow button or **Ctrl/Cmd + Enter**. The server checks the message live.
4. **Read the reply** in the same chat box. Results appear as chat bubbles: Low, Medium or High risk, the score out of 100, each reason with its weight and evidence, and the link and domain lookup info.
5. **Review recent checks** in the glass history panel below. History stays in this browser only. Use **Clear history** to remove recent checks.
6. **Pick a theme** with the header toggle: System, Light or Dark. System follows your device or browser color scheme by default. The choice is saved in this browser and applies before the page paints.

You can also open `/examples` to run all 15 example messages through `/api/check` at once. Every page has a footer with a small **Support the creator** link to the GitHub repository.

| Path | What it shows |
| --- | --- |
| `/` | Landing page: workflow hero, scrolling brand ticker, feature cards, three steps and a call to action |
| `/check` | Full-page aquarium with a glass header, floating chat box, chat-bubble results and browser history |
| `/examples` | 15 example messages, each checked live through `/api/check` |
| `/checker`, `/app`, `/scan` | Redirect to `/check` (configured in `next.config.ts`) |
| `POST /api/check` | JSON API that accepts `{ "text": "..." }` (1–4,000 characters) |

### What the labels mean

| Label | Meaning |
| --- | --- |
| **Low** | Score 0–24 and no strong signal. The message looks normal based on the current rules. |
| **Medium** | Score 25–59, or any strong signal when the score is lower than 25. Check it carefully before you act. |
| **High** | Score 60–100. Several risk signals, or very strong signals, were found. Do not tap links or share details. |

> **A guide, not a guarantee:** A new scam that uses no known brand, phrase or link pattern can still be Low risk. If a message asks for money, codes or personal details, confirm it through the company's official app or website.

## UI preview

> The screenshots below show the current app on desktop and mobile. Try the live site at [defined-scamcheck.vercel.app](https://defined-scamcheck.vercel.app), or run it locally at `http://localhost:3000`.

![ScamCheck landing page with the animated workflow hero](docs/screenshots/landing.png)

| Landing page | Checker: full-page aquarium chat |
| --- | --- |
| ![Landing page](docs/screenshots/landing.png) | ![Checker input](docs/screenshots/check-top.png) |

| Risk report as a chat bubble | Examples page, checked live |
| --- | --- |
| ![Risk report](docs/screenshots/check-result.png) | ![Examples page](docs/screenshots/examples.png) |

| Mobile landing page | Mobile checker and result |
| --- | --- |
| ![Mobile landing page](docs/screenshots/mobile-landing.png) | ![Mobile checker and result](docs/screenshots/mobile-result.png) |

## How it works

### 1. System architecture

![ScamCheck data flow](docs/diagrams/data-flow.svg)

### 2. Check flow

![How a ScamCheck check flows](docs/diagrams/check-flow.svg)

### 3. Scoring

![How ScamCheck scores findings](docs/diagrams/scoring-flow.svg)

Scoring never checks a rule id, title or category. It reads only `weight` and `strong`, so a new rule works through the same path. A strong finding can never produce a Low result.

### 4. Project layout

Project layout (short form):

```
src/app        pages and API route
src/components Checker, result, history, examples, hero, aquarium
src/rules      registry, scoring, link / brand / message rules
src/lib        analyze, extract links, domains, RDAP, history
src/data       brands, message signals, TLDs, shorteners, examples, samples
tests          169 Vitest tests
```

### The 11 detection rules

| Rule id | File | What it flags | Weight | Strong? |
| --- | --- | --- | --- | --- |
| `link.raw-ip` | `rules/link/raw-ip.ts` | Link host is a raw IPv4 or IPv6 address | +34 | Yes |
| `link.shortener` | `rules/link/url-shortener.ts` | Link uses a known URL shortener | +22 | No |
| `link.suspicious-tld` | `rules/link/suspicious-tld.ts` | Link ends in a TLD common in scam links (`.xyz`, `.top`, `.online`, …) | +14 | No |
| `link.new-domain` | `rules/link/new-domain.ts` | RDAP says the domain is 30 days old or less; 31–90 days is a weaker finding | +38 / +18 | Yes / No |
| `brand.lookalike` | `rules/brand/lookalike-domain.ts` | Domain contains a protected brand name, is a small typo/leetspeak variant, or uses punycode | +40 (+34 punycode) | Yes |
| `message.urgency` | `rules/message/urgency.ts` | Pressure words and deadlines (“immediately”, “within 24 hours”, “account will be blocked”) | +10 | No |
| `message.kyc-expiry` | `rules/message/kyc.ts` | KYC, account, SIM or connection update/expiry language | +14 | No |
| `message.fee-request` | `rules/message/fee.ts` | Fee tied to a job or prize; fee tied to delivery/refund/bill; fee alone | +28 / +22 / +14 | Yes / No / No |
| `message.lottery-prize` | `rules/message/lottery.ts` | Direct “you have won”, lottery, lucky draw or prize claim | +30 | Yes |
| `message.otp-request` | `rules/message/otp.ts` | Asks to share or enter an OTP, PIN, CVV or card detail; ignores warnings such as “do not share your OTP”; strong when a link is present | +40 with link / +26 without | Yes / No |
| `message.apk-install` | `rules/message/apk.ts` | APK file or install request; app install from a non-app-store link; official Play Store / App Store links are ignored | +36 APK / +32 app | Yes |

The brand list has 39 Indian and global brands and services, including Paytm, PhonePe, Google Pay, SBI, HDFC Bank, ICICI Bank, Axis Bank, Amazon, Flipkart, Myntra, Meesho, Nykaa, BigBasket, Snapdeal, MakeMyTrip, India Post, DHL, FedEx, Blue Dart, Airtel, Jio, Vi, IRCTC, Income Tax Department, EPFO, RBI, LIC, NPCI/UPI, Netflix, Swiggy, Zomato, Domino's, Uber, Ola, Microsoft, Apple, WhatsApp and Telegram. The landing page ticker scrolls through the same list, right to left, and pauses on hover.

### Avoiding false alarms

- One weak signal alone stays Low: an urgent office notice scores 10, a bare shortener scores 22, and an old or unknown domain scores 0.
- OTP alerts are not requests. “Your OTP is 482913. Do not share it with anyone.” produces no finding because warnings are removed before a request is counted.
- Official brand domains and their subdomains are skipped by the lookalike rule.
- App installs from `play.google.com` and other official app stores are not treated as side-loading.
- A completed KYC confirmation is not a KYC request.
- A prize word alone is not a lottery claim; the rule looks for direct win or claim wording.

### The 15 example messages

Open `/examples` to run them again. The page recomputes every verdict on each visit. The last recorded live run had **4 High, 2 Medium and 9 Low**. All 6 scam examples were rated Medium or High, and all 9 normal examples stayed at Low.

| # | Example message | Type | Verdict | Score |
| ---: | --- | --- | --- | ---: |
| 1 | Fake HDFC KYC link — “Dear customer, your HDFC Bank account will be blocked today. Update your KYC immediately at http://hdfcbank-kyc-update.xyz/verify” | Scam | **High** | 78 |
| 2 | Fake India Post customs fee — “India Post: Your parcel is held at the sorting hub due to unpaid customs duty of Rs 850. Pay now at http://indiapost-redelivery.top/pay to receive it today.” | Scam | **High** | 86 |
| 3 | Work-from-home registration fee — “Work from home opportunity! Earn Rs 3,000 per day. Pay a one-time registration fee of Rs 499 via UPI to confirm your seat: http://bit.ly/3xJobNow” | Scam | **Medium** | 50 |
| 4 | KBC lottery prize — “Congratulations! You have won Rs 25,00,000 in the KBC lucky draw. To release your prize money, pay the processing fee of Rs 4,500 today. Claim now: http://kbc-winner-prize.top/claim” | Scam | **High** | 82 |
| 5 | Electricity bill APK — “Your electricity bill is pending. Download the APK from http://bit.ly/3xBillPay and install it immediately to pay and avoid disconnection tonight.” | Scam | **High** | 68 |
| 6 | Courier OTP request — “Hello, this is Rohan from the courier team. Please share the OTP you received so I can complete the delivery: http://courier-helpdesk.example.com/verify” | Scam | **Medium** | 40 |
| 7 | Real bank OTP alert — “482913 is your OTP for a purchase of INR 1,250 on SBI Card. Do not share it with anyone.” | Normal | **Low** | 0 |
| 8 | Amazon delivery update — “Your Amazon order #402-7781234 has been delivered. Thanks for shopping with us.” | Normal | **Low** | 0 |
| 9 | Interview shortlist — “Congratulations! You have been shortlisted for the final interview for the Data Analyst role at our Bengaluru office. The HR team will call you tomorrow with the details.” | Normal | **Low** | 0 |
| 10 | Urgent office notice — “URGENT: The office will remain closed tomorrow due to heavy rain. Work from home and check your email for updates.” | Normal | **Low** | 10 |
| 11 | India Post tracking link — “Your India Post parcel is out for delivery today. Track it at https://www.indiapost.gov.in/track” | Normal | **Low** | 0 |
| 12 | IRCTC booking confirmation — “Your IRCTC ticket for 24 Dec has been booked. PNR 8457123456. Happy journey!” | Normal | **Low** | 0 |
| 13 | UPI credit alert — “Rs 2,000 received from Rahul on 17 Dec. Your UPI balance is now Rs 5,430.” | Normal | **Low** | 0 |
| 14 | KYC update confirmation — “Dear Customer, your KYC has been updated successfully. No action is needed.” | Normal | **Low** | 0 |
| 15 | App download from Play Store — “Download our new app from the Play Store to book gas cylinders: https://play.google.com/store/apps/details?id=com.example.gas” | Normal | **Low** | 0 |

### API

`POST /api/check` accepts `{ "text": "..." }`. Messages are trimmed and must be 1–4,000 characters. The route runs on the Node.js runtime and returns `Cache-Control: no-store`.

```bash
curl -X POST http://localhost:3000/api/check \
  -H "Content-Type: application/json" \
  -d '{"text":"Update your KYC immediately at http://hdfcbank-kyc-update.xyz/verify"}'
```

Errors are JSON too:

| Status | When |
| --- | --- |
| `400` | Malformed JSON, missing `text`, or empty text |
| `405` | `GET /api/check` (use `POST`) |
| `413` | Text longer than 4,000 characters |
| `500` | Unexpected server error |

## Features

- **Live checks.** Every result is computed from the input at request time. The examples page sends all 15 messages to `/api/check` when it opens; no verdicts are stored in the repository.
- **11 modular rules.** Each rule is its own file with one shared interface. A registry runs all enabled rules, and scoring turns their findings into a risk level. A thrown rule error does not fail the check.
- **Real domain-age lookups.** Link domains are checked against public RDAP records through `rdap.org`, with a 2.5 second timeout and a graceful fallback when RDAP fails or has no record.
- **Plain-English output.** Every finding has a title, a reason, a weight and evidence such as matched words, link hosts or registration dates.
- **Browser-only history.** The six most recent checks stay in `localStorage`. Nothing is stored on the server.
- **Landing page and app in one deployment.** `/` uses an animated workflow hero and an endless brand ticker. `/examples` uses the shared app header and footer, with redirects from `/checker`, `/app` and `/scan`.
- **Full-page aquarium checker.** `/check` is a pixel-art aquarium rendered on a canvas that fills the whole viewport, edge to edge and under the glass header. A slim prompt bar floats near the bottom of the water. Submitting a message shows your message bubble and a reply card with the risk level, score, reasons and link info. The result card scrolls when long and closes to show the aquarium again. Recent checks live in a small history button near the top right.
- **Simple shield logo.** One clean lime-on-teal shield mark is used in the header, footer, hero, checker, README and favicon (`src/app/icon.svg`).
- **Mobile-first UI.** Landing, checker and examples work on phones and desktops. The aquarium stays full-bleed on both, and the chat box fills the width on small screens.

## Run locally

Requires **Node.js 20.9 or later** (tested on Node 24). There are no environment variables and no API keys.

```bash
npm install
npm run dev
# open http://localhost:3000
```

Other scripts:

```bash
npm test          # 169 Vitest tests in 11 files
npm run typecheck # tsc --noEmit
npm run build     # production build
npm run start     # serve the production build
```

Routes to open in the browser:

- `http://localhost:3000/` — landing page
- `http://localhost:3000/check` — checker
- `http://localhost:3000/examples` — 15 live examples

The test suite has **169 tests** in 11 files:

- `tests/scoring.test.ts` — thresholds, capping, ignored invalid weights and the strong-signal floor.
- `tests/rules.link.test.ts` — raw IP, shortener, suspicious TLD and RDAP domain age.
- `tests/rules.brand.test.ts` — the 39-brand list, official domains, lookalikes, leetspeak/typos, punycode and non-matches such as `kubernetes.io` and `vimeo.com`.
- `tests/rules.message.test.ts` — each message rule, including OTP warnings versus requests and app-store exemptions.
- `tests/analyze.test.ts` — registry shape, rule isolation, lookup sharing and the 15 example verdicts.
- `tests/extract-links.test.ts`, `tests/domains.test.ts`, `tests/rdap.test.ts` — parsing, normalization, RDAP responses, timeouts, errors and caching.
- `tests/api-check.test.ts`, `tests/history.test.ts` — API validation and localStorage guards.
- `tests/theme.test.ts` — theme choice validation, cycling and system preference resolution.

## Deploy to Vercel

ScamCheck is deployed at [https://defined-scamcheck.vercel.app](https://defined-scamcheck.vercel.app). The source code is at [https://github.com/chetanvenugopala/scamcheck](https://github.com/chetanvenugopala/scamcheck).

The project needs no `vercel.json`, no build overrides and no environment variables. Vercel detects Next.js automatically. The `/checker`, `/app` and `/scan` redirects come from `next.config.ts` and deploy with the app.

### Option A: Vercel dashboard

1. Use the GitHub repository at [chetanvenugopala/scamcheck](https://github.com/chetanvenugopala/scamcheck), or push this folder to your own GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings: Framework preset **Next.js**, install command `npm install`, build command `next build`, output `.next`.
4. Leave environment variables empty. Click **Deploy**.
5. After the first deploy, every push to the main branch creates a production deployment and pull requests get preview URLs.

### Option B: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel          # preview deployment
vercel --prod   # production deployment
```

No secrets or API keys are needed in either option. The server route calls `rdap.org` over normal outbound HTTPS, and the 2.5 second timeout keeps the function well inside Vercel's default execution limits.

## Data & Privacy

- **Messages are not stored on the server.** The checker sends text to `/api/check` for analysis in that request. The app does not save message text in a database or log it.
- **Recent checks stay in your browser.** The six most recent checks are saved in `localStorage` on your device. Use the **Clear** button to remove them.
- **Domain age lookup uses `rdap.org`.** When a message contains a link, the server sends only the registrable domain name to `rdap.org/domain/{domain}`. It does not send the message text or your IP address from the app. IP hosts are skipped.
- **No accounts, no analytics, no cookies.** There is no sign-in and no tracking script.
- **Example verdicts are not stored.** The examples page calls `/api/check` for each example when it opens.

## Known Limitations

- **In-memory rules, no database.** Detection rules are code in this repository and run in memory on each request. There is no database, no machine-learning model and no stored reputation feed. A new scam pattern needs a code change and a new deploy.
- **Live site.** The app is deployed at [https://defined-scamcheck.vercel.app](https://defined-scamcheck.vercel.app). Domain age lookups need outbound access to `rdap.org`.
- **Not a guarantee.** A new scam that uses no known brand, phrase or link pattern can still be Low risk.
- **Does not open or inspect files.** ScamCheck does not open links, download files, read APK contents or query the sender's phone number.
- **RDAP can be unavailable.** Coverage depends on the registry behind each TLD. If a registry does not answer or has no record, the domain-age rule is skipped and the other rules continue.
- **Brand list is maintained by hand.** Official domains and name tokens live in `src/data/brands.ts`.
- **Simple domain parser.** The registrable-domain helper covers common suffixes (`.co.in`, `.co.uk`, `.com.au`, and others) without a full public-suffix dependency.

## Project Layout

```text
src/
  app/
    layout.tsx                     fonts, metadata, theme script and global styles
    page.tsx                       landing page (server shell)
    (app)/layout.tsx               app header and footer for /examples
    (app)/examples/page.tsx        examples page (server shell)
    check/page.tsx                 full-page aquarium checker with glass header
    api/check/route.ts             POST /api/check
    globals.css                    Tailwind import, light and dark tokens, ticker and shared styles
    icon.svg                       ScamCheck favicon and brand mark
  components/
    Checker.tsx                    aquarium chat: input, bubbles, fetch, history
    ChatReport.tsx                 chat-bubble report: risk, score, reasons, link info
    BrandMark.tsx                  inline SVG shield mark used across the UI
    ThemeToggle.tsx                header control for system, light and dark themes
    ui/ai-saas-workflow-hero.tsx   landing hero, nav, animated workflow and brand ticker
    ui/aquarium-prompt.tsx         full-viewport pixel aquarium canvas backdrop (light and dark)
    HistoryList.tsx                recent checks from localStorage (glass panel)
    ExamplesGrid.tsx               calls /api/check for all examples on mount
    SiteHeader.tsx, NavLinks.tsx, SiteFooter.tsx, RiskBadge.tsx, icons.tsx
  data/
    brands.ts                      39 protected brands, official domains and typo targets
    message-signals.ts             regex lists for urgency, KYC, fees, lottery, OTP, APK
    suspicious-tlds.ts             risky TLD list
    url-shorteners.ts              known shortener hosts
    examples.ts                    15 example messages (no verdicts)
    samples.ts                     three quick samples for the checker
  lib/
    analyze.ts                     runs the registry, calls scoring, builds RiskReport
    rdap.ts                        RDAP client with timeout, cache and fallback
    extract-links.ts               text normalization and link extraction
    domains.ts                     IP checks, registrable domains, official-domain match
    distance.ts                    edit distance for typo detection
    rule-utils.ts                  regex match helpers and evidence formatting
    report.ts, history.ts          runtime guards and localStorage helpers
    limits.ts                      shared 4,000-character limit
    theme.ts                       theme choice helpers and storage key
    utils.ts                       cn() helper (clsx + tailwind-merge)
  rules/
    types.ts                       Rule, RuleInput, RuleContext, RuleFinding, RiskReport
    registry.ts                    the single list of enabled rules
    scoring.ts                     weighted score, thresholds and the strong-signal floor
    link/                          raw-ip, url-shortener, suspicious-tld, new-domain
    brand/                         lookalike-domain
    message/                       urgency, kyc, fee, lottery, otp, apk
tests/                             169 Vitest tests (rules, scoring, extraction, RDAP, API, history, theme)
docs/screenshots/                  desktop and mobile screenshots
next.config.ts                     allowed dev origins, redirects and dev settings
postcss.config.mjs                 Tailwind CSS PostCSS plugin
```

### Adding a rule

Adding a detection rule takes one new file and one registry line. Scoring, the API and the UI do not change.

1. Create a file that exports a `Rule` from `src/rules/types.ts`. Each finding has `ruleId`, `title`, `weight`, `reason`, `evidence[]` and `strong`.
2. Import it in `src/rules/registry.ts` and add it to the `rules` array.
3. Add tests under `tests/` if the rule has logic worth pinning down.
4. Set `strong: true` only when the finding should enforce the Medium floor. Use `enabled: false` to ship a rule switched off.

To add a brand instead, add one entry to `src/data/brands.ts` (official domains, name tokens and typo targets).

## Problems and updates

Report bugs and request changes in [GitHub issues](https://github.com/chetanvenugopala/scamcheck/issues). Known limits are listed under [Known Limitations](#known-limitations).

## Contributing

Issues and pull requests are welcome in the [GitHub repository](https://github.com/chetanvenugopala/scamcheck). Keep changes focused, run `npm test` and `npm run typecheck` before you open a pull request, and do not commit `node_modules`, `.next` or build output. When you touch a rule, add or update a test for it.

## License

MIT — see [LICENSE](LICENSE).

---

<div align="center">

### Project history

[Source on GitHub →](https://github.com/chetanvenugopala/scamcheck) · [Read the problems and updates →](#problems-and-updates) · [View the deployment guide →](#deploy-to-vercel)

</div>

---

<div align="center">

### More from Chetan

[Visit my portfolio →](https://chetanvenugopala.vercel.app)

</div>
