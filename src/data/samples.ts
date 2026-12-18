export interface QuickSample {
  id: string;
  label: string;
  message: string;
}

/** Short demos for the sample buttons on the checker. */
export const QUICK_SAMPLES: readonly QuickSample[] = [
  {
    id: "fake-kyc",
    label: "Fake KYC link",
    message:
      "Dear customer, your HDFC Bank account will be blocked today. Update your KYC immediately at http://hdfcbank-kyc-update.xyz/verify",
  },
  {
    id: "job-fee",
    label: "Job registration fee",
    message:
      "Work from home opportunity! Earn Rs 3,000 per day. Pay a one-time registration fee of Rs 499 via UPI to confirm your seat: http://bit.ly/3xJobNow",
  },
  {
    id: "real-otp",
    label: "Real bank OTP",
    message:
      "482913 is your OTP for a purchase of INR 1,250 on SBI Card. Do not share it with anyone.",
  },
];
