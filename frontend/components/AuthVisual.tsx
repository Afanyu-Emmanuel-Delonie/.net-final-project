"use client";

import React from "react";
import { BrandMark } from "@/components/BrandMark";

export function AuthVisual({ quote }: { quote: string }) {
  return (
    <div className="auth-visual" aria-hidden="true">
      <div className="auth-visual__photo" style={{ backgroundImage: "url('/image/hero-amahoro.jpg')" }} />
      <div className="auth-visual__overlay" />
      <div className="auth-visual__brand">
        <BrandMark />
        <span>FFMS</span>
      </div>
      <blockquote className="auth-visual__quote">&ldquo;{quote}&rdquo;</blockquote>
    </div>
  );
}
