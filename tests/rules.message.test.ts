import { describe, expect, it } from "vitest";
import { apkInstallRule } from "@/rules/message/apk";
import { feeRequestRule } from "@/rules/message/fee";
import { kycExpiryRule } from "@/rules/message/kyc";
import { lotteryPrizeRule } from "@/rules/message/lottery";
import { otpRequestRule } from "@/rules/message/otp";
import { urgencyRule } from "@/rules/message/urgency";
import { runRule } from "./helpers";

describe("urgencyRule", () => {
  it("flags urgency and pressure wording as a weak signal", async () => {
    const findings = await runRule(
      urgencyRule,
      "Dear customer, your HDFC Bank account will be blocked today. Update your KYC immediately.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "message.urgency",
      weight: 10,
      strong: false,
    });
    const evidence = findings[0].evidence.join(" ");
    expect(evidence).toContain("immediately");
    expect(evidence).toContain("account will be blocked");
  });

  it("flags deadlines such as 'within 24 hours' and Hinglish pressure words", async () => {
    const deadline = await runRule(
      urgencyRule,
      "Complete this within 24 hours or your service will stop.",
    );
    expect(deadline).toHaveLength(1);

    const hinglish = await runRule(urgencyRule, "KYC turant update karein.");
    expect(hinglish).toHaveLength(1);
  });

  it("does not flag neutral planning messages", async () => {
    expect(
      await runRule(urgencyRule, "Let us meet for coffee tomorrow at 5."),
    ).toEqual([]);
  });
});

describe("kycExpiryRule", () => {
  it("flags KYC update requests and account blocking threats", async () => {
    const update = await runRule(kycExpiryRule, "Update your KYC immediately.");
    expect(update).toHaveLength(1);
    expect(update[0]).toMatchObject({
      ruleId: "message.kyc-expiry",
      weight: 14,
      strong: false,
    });

    const blocked = await runRule(
      kycExpiryRule,
      "Your account will be blocked today.",
    );
    expect(blocked).toHaveLength(1);
  });

  it("does not flag a completed KYC confirmation", async () => {
    expect(
      await runRule(
        kycExpiryRule,
        "Dear Customer, your KYC has been updated successfully. No action is needed.",
      ),
    ).toEqual([]);
  });

  it("does not flag KYC when it is only mentioned", async () => {
    expect(
      await runRule(kycExpiryRule, "Please carry your KYC documents to the branch."),
    ).toEqual([]);
  });
});

describe("feeRequestRule", () => {
  it("flags a registration fee tied to a job as a strong signal", async () => {
    const findings = await runRule(
      feeRequestRule,
      "Work from home opportunity! Earn Rs 3,000 per day. Pay a one-time registration fee of Rs 499 via UPI to confirm your seat.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "message.fee-request",
      title: "Fee for a job offer",
      weight: 28,
      strong: true,
    });
    const evidence = findings[0].evidence.join(" ");
    expect(evidence).toContain("registration fee");
    expect(evidence).toContain("Work from home");
  });

  it("flags a processing fee tied to a prize as a strong signal", async () => {
    const findings = await runRule(
      feeRequestRule,
      "To release your prize money, pay the processing fee of Rs 4,500 today.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "Fee to claim a prize",
      weight: 28,
      strong: true,
    });
  });

  it("gives a lower, non-strong finding for delivery or refund fees", async () => {
    const findings = await runRule(
      feeRequestRule,
      "Your parcel has unpaid customs duty of Rs 850. Pay now to receive it.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "Fee with a delivery or refund claim",
      weight: 22,
      strong: false,
    });
  });

  it("flags a fee request alone as a weak signal", async () => {
    const findings = await runRule(
      feeRequestRule,
      "Please pay Rs 500 to confirm your order.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "Fee or payment request",
      weight: 14,
      strong: false,
    });
  });

  it("does not flag a delivery message without a fee", async () => {
    expect(
      await runRule(feeRequestRule, "Your parcel will arrive tomorrow."),
    ).toEqual([]);
  });
});

describe("lotteryPrizeRule", () => {
  it("flags a direct prize or lottery claim as a strong signal", async () => {
    const findings = await runRule(
      lotteryPrizeRule,
      "Congratulations! You have won Rs 25,00,000 in the KBC lucky draw. Claim your prize now.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "message.lottery-prize",
      weight: 30,
      strong: true,
    });
    const evidence = findings[0].evidence.join(" ");
    expect(evidence).toContain("You have won");
    expect(evidence).toContain("lucky draw");
    expect(evidence).toContain("Claim your prize");
  });

  it("does not flag a normal congratulation or a store promotion", async () => {
    expect(
      await runRule(
        lotteryPrizeRule,
        "Congratulations on your promotion! We are proud of you.",
      ),
    ).toEqual([]);
    expect(
      await runRule(
        lotteryPrizeRule,
        "Get a free gift on orders above Rs 999 this weekend.",
      ),
    ).toEqual([]);
  });
});

describe("otpRequestRule", () => {
  it("flags an OTP request without a link as a medium-weight finding, not strong", async () => {
    const findings = await runRule(
      otpRequestRule,
      "Please share the OTP you received so I can complete the delivery.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "message.otp-request",
      title: "OTP or PIN request",
      weight: 26,
      strong: false,
    });
    expect(findings[0].evidence.join(" ")).toContain("share the OTP");
  });

  it("makes an OTP request with a link a strong signal", async () => {
    const findings = await runRule(
      otpRequestRule,
      "Please share the OTP you received at http://courier-helpdesk.com/verify",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "OTP or PIN request with a link",
      weight: 40,
      strong: true,
    });
    expect(findings[0].evidence).toContain(
      "The message also includes a link.",
    );
  });

  it.each([
    "Do not share your OTP with anyone.",
    "Never share your OTP or PIN with anyone.",
    "Your OTP is 482913. Do not share this OTP with anyone.",
    "OTP is 123456, do not share it with anyone.",
    "OTP share mat karo.",
  ])("ignores the warning '%s'", async (message) => {
    expect(await runRule(otpRequestRule, message)).toEqual([]);
  });

  it("still flags a request after a negated sentence", async () => {
    const findings = await runRule(
      otpRequestRule,
      "Do not ignore this message. Share your OTP now.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0].weight).toBe(26);
  });

  it("flags Hinglish OTP requests", async () => {
    const findings = await runRule(otpRequestRule, "OTP bhejo jaldi.");
    expect(findings).toHaveLength(1);
    expect(findings[0].weight).toBe(26);
  });

  it("flags UPI PIN or card-detail requests", async () => {
    const upi = await runRule(
      otpRequestRule,
      "Enter your UPI PIN at http://example.com/verify to receive refund.",
    );
    expect(upi).toHaveLength(1);
    expect(upi[0]).toMatchObject({ weight: 40, strong: true });

    const cvv = await runRule(
      otpRequestRule,
      "Confirm your card number and CVV to complete the refund.",
    );
    expect(cvv).toHaveLength(1);
  });
});

describe("apkInstallRule", () => {
  it("flags an APK install request as a strong signal", async () => {
    const findings = await runRule(
      apkInstallRule,
      "Your electricity bill is pending. Download the APK from http://bit.ly/3xBillPay and install it immediately.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "message.apk-install",
      title: "APK install request",
      weight: 36,
      strong: true,
    });
  });

  it("flags a link whose path ends in .apk even without the word APK", async () => {
    const findings = await runRule(
      apkInstallRule,
      "Install the bill update from http://example.com/bills/app.apk",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe("APK install request");
  });

  it("flags an app install request on a non-store link", async () => {
    const findings = await runRule(
      apkInstallRule,
      "Install our app from http://example.com/get to track your refund.",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "App install request from a link",
      weight: 32,
      strong: true,
    });
    expect(findings[0].evidence.join(" ")).toContain("example.com");
  });

  it("does not flag a Play Store link or a message without a link", async () => {
    expect(
      await runRule(
        apkInstallRule,
        "Download our new app from the Play Store to book gas cylinders: https://play.google.com/store/apps/details?id=com.example.gas",
      ),
    ).toEqual([]);

    expect(
      await runRule(apkInstallRule, "Download our app from the Play Store."),
    ).toEqual([]);
  });

  it("does not flag a neutral mention of an APK file", async () => {
    expect(
      await runRule(apkInstallRule, "I shared the APK file with Rahul yesterday."),
    ).toEqual([]);
  });
});
