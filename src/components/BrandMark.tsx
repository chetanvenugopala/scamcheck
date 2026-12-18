import type { SVGProps } from "react";

/** ScamCheck brand mark: a lime shield with a dark check on deep teal. */
export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="32"
      height="32"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect width="64" height="64" rx="14" fill="#0b3b36" />
      <path
        d="M32 9 12 17v13.5c0 12.1 8.2 21.7 20 25.5 11.8-3.8 20-13.4 20-25.5V17L32 9Z"
        fill="#d6f36a"
      />
      <path
        d="m22.5 32.5 6.6 6.6 13.2-13.6"
        fill="none"
        stroke="#0b3b36"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
