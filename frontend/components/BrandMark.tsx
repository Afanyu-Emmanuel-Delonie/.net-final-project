import React from "react";

export function BrandMark({ width = 30, height = 35, className = "" }: { width?: number; height?: number; className?: string }) {
  return (
    <svg width={width} height={height} viewBox="0 0 40 46" role="img" aria-label="FFMS crest" className={className}>
      <defs>
        <clipPath id="ffms-shield-mark">
          <path d="M20 1 L38 7 V22 C38 33 30 41 20 45 C10 41 2 33 2 22 V7 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#ffms-shield-mark)">
        <rect x="0" y="0" width="40" height="23" fill="#00A1DE" />
        <rect x="0" y="23" width="40" height="11" fill="#FAD201" />
        <rect x="0" y="34" width="40" height="12" fill="#0B6E4F" />
        <circle cx="13" cy="14" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M13 10.6 L15.6 12.5 L14.6 15.5 H11.4 L10.4 12.5 Z" fill="#0F172A" />
      </g>
      <path d="M20 1 L38 7 V22 C38 33 30 41 20 45 C10 41 2 33 2 22 V7 Z" fill="none" stroke="#0F172A" strokeWidth="1.5" />
    </svg>
  );
}
