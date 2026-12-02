import React from "react";
import { ClubBrand } from "@/lib/brand";

interface CrestProps {
  code: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Crest({ code, size, className = "" }: CrestProps) {
  const color = ClubBrand.colorFor(code);
  const sizeClass = size === "sm" ? "crest--sm" : size === "lg" ? "crest--lg" : "";

  return (
    <span
      className={`crest ${sizeClass} ${className}`.trim()}
      style={{ ["--crest-color" as string]: color }}
      aria-hidden="true"
    >
      {code}
    </span>
  );
}
