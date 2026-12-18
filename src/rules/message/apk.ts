import {
  APK_PATTERNS,
  APP_INSTALL_PATTERNS,
  APP_STORE_HOSTS,
} from "@/data/message-signals";
import { isHostOrSubdomain } from "@/lib/domains";
import { asQuote, findPatternMatches } from "@/lib/rule-utils";
import type { Rule, RuleFinding } from "../types";

function isAppStoreHost(hostname: string): boolean {
  return APP_STORE_HOSTS.some((store) => isHostOrSubdomain(hostname, store));
}

export const apkInstallRule: Rule = {
  id: "message.apk-install",
  title: "APK or app install request",
  description:
    "Flags requests to install an APK file, or to install an app from a link that is not an official app store.",
  category: "message",
  run(input) {
    const text = input.normalizedText;
    const apkHits = findPatternMatches(text, APK_PATTERNS, 2);
    const apkLink = input.links.find((link) =>
      link.path.split("?")[0].toLowerCase().endsWith(".apk"),
    );

    if (apkHits.length > 0 || apkLink) {
      const evidence = apkHits.map(asQuote);
      if (apkLink) {
        evidence.push(`Link ends in .apk: ${apkLink.hostname}${apkLink.path}`);
      }

      return [
        {
          ruleId: apkInstallRule.id,
          title: "APK install request",
          weight: 36,
          strong: true,
          reason:
            "Asks you to install or open an APK app file. APK files from a message can install malware.",
          evidence: evidence.slice(0, 3),
        },
      ];
    }

    const appHits = findPatternMatches(text, APP_INSTALL_PATTERNS, 2);
    if (appHits.length === 0 || input.links.length === 0) return [];

    const nonStoreLinks = input.links.filter(
      (link) => !isAppStoreHost(link.hostname),
    );
    if (nonStoreLinks.length === 0) return [];

    const finding: RuleFinding = {
      ruleId: apkInstallRule.id,
      title: "App install request from a link",
      weight: 32,
      strong: true,
      reason:
        "Asks you to install or update an app from a link that is not an official app store.",
      evidence: [
        ...appHits.map(asQuote),
        `Non-store link host: ${nonStoreLinks[0].hostname}`,
      ],
    };
    return [finding];
  },
};
