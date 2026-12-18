export interface ExampleMessage {
  id: string;
  title: string;
  kind: "scam" | "normal";
  message: string;
  /** A short teaching note shown under the message. */
  note: string;
}

/**
 * Fifteen realistic messages. The examples page sends each one to
 * /api/check when the page opens, so verdicts are never stored in this file.
 */
export const EXAMPLES: readonly ExampleMessage[] = [
  {
    id: "scam-hdfc-kyc",
    title: "Fake HDFC KYC link",
    kind: "scam",
    message:
      "Dear customer, your HDFC Bank account will be blocked today. Update your KYC immediately at http://hdfcbank-kyc-update.xyz/verify",
    note: "A lookalike HDFC domain combines with KYC pressure and urgency.",
  },
  {
    id: "scam-indiapost-fee",
    title: "Fake India Post customs fee",
    kind: "scam",
    message:
      "India Post: Your parcel is held at the sorting hub due to unpaid customs duty of Rs 850. Pay now at http://indiapost-redelivery.top/pay to receive it today.",
    note: "A lookalike India Post domain asks for a customs fee through a suspicious TLD.",
  },
  {
    id: "scam-job-fee",
    title: "Work-from-home registration fee",
    kind: "scam",
    message:
      "Work from home opportunity! Earn Rs 3,000 per day. Pay a one-time registration fee of Rs 499 via UPI to confirm your seat: http://bit.ly/3xJobNow",
    note: "A job offer asks for a fee and hides the link behind a shortener.",
  },
  {
    id: "scam-lottery",
    title: "KBC lottery prize",
    kind: "scam",
    message:
      "Congratulations! You have won Rs 25,00,000 in the KBC lucky draw. To release your prize money, pay the processing fee of Rs 4,500 today. Claim now: http://kbc-winner-prize.top/claim",
    note: "A prize claim asks for a processing fee to release the winnings.",
  },
  {
    id: "scam-apk",
    title: "Electricity bill APK",
    kind: "scam",
    message:
      "Your electricity bill is pending. Download the APK from http://bit.ly/3xBillPay and install it immediately to pay and avoid disconnection tonight.",
    note: "The message pushes an APK install through a shortened link.",
  },
  {
    id: "scam-otp-link",
    title: "Courier OTP request",
    kind: "scam",
    message:
      "Hello, this is Rohan from the courier team. Please share the OTP you received so I can complete the delivery: http://courier-helpdesk.example.com/verify",
    note: "An OTP request plus a link is a strong signal, even when the wording is polite.",
  },
  {
    id: "normal-bank-otp",
    title: "Real bank OTP alert",
    kind: "normal",
    message:
      "482913 is your OTP for a purchase of INR 1,250 on SBI Card. Do not share it with anyone.",
    note: "A normal OTP alert gives a code and warns the reader not to share it.",
  },
  {
    id: "normal-amazon-delivery",
    title: "Amazon delivery update",
    kind: "normal",
    message:
      "Your Amazon order #402-7781234 has been delivered. Thanks for shopping with us.",
    note: "A routine order update with no link, fee or personal-data request.",
  },
  {
    id: "normal-interview",
    title: "Interview shortlist",
    kind: "normal",
    message:
      "Congratulations! You have been shortlisted for the final interview for the Data Analyst role at our Bengaluru office. The HR team will call you tomorrow with the details.",
    note: "A real shortlist message does not ask for a registration fee.",
  },
  {
    id: "normal-office-urgent",
    title: "Urgent office notice",
    kind: "normal",
    message:
      "URGENT: The office will remain closed tomorrow due to heavy rain. Work from home and check your email for updates.",
    note: "One weak urgency word is not enough to raise the risk above low.",
  },
  {
    id: "normal-indiapost-tracking",
    title: "India Post tracking link",
    kind: "normal",
    message:
      "Your India Post parcel is out for delivery today. Track it at https://www.indiapost.gov.in/track",
    note: "A tracking link on the official indiapost.gov.in domain is normal.",
  },
  {
    id: "normal-irctc",
    title: "IRCTC booking confirmation",
    kind: "normal",
    message:
      "Your IRCTC ticket for 24 Dec has been booked. PNR 8457123456. Happy journey!",
    note: "A plain booking confirmation with no payment or data request.",
  },
  {
    id: "normal-upi-credit",
    title: "UPI credit alert",
    kind: "normal",
    message:
      "Rs 2,000 received from Rahul on 17 Dec. Your UPI balance is now Rs 5,430.",
    note: "A normal credit alert does not ask for a PIN or OTP.",
  },
  {
    id: "normal-kyc-done",
    title: "KYC update confirmation",
    kind: "normal",
    message:
      "Dear Customer, your KYC has been updated successfully. No action is needed.",
    note: "A completed KYC confirmation does not ask the reader to update or verify.",
  },
  {
    id: "normal-app-store",
    title: "App download from Play Store",
    kind: "normal",
    message:
      "Download our new app from the Play Store to book gas cylinders: https://play.google.com/store/apps/details?id=com.example.gas",
    note: "An app link on an official app store is not treated as side-loading.",
  },
];
