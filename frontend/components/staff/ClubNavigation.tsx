"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function ClubNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const isActive = (prefix: string) => {
    return pathname.toLowerCase().startsWith(prefix.toLowerCase());
  };

  return (
    <nav className="staff-nav" aria-label="Club manager modules">
      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/club/dashboard"
          aria-current={isActive("/club/dashboard") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▦</span>
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/club/profile"
          aria-current={isActive("/club/profile") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">◉</span>
          <span>Profile &amp; licensing</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/club/squad"
          aria-current={isActive("/club/squad") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">☷</span>
          <span>Squad</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/club/register"
          aria-current={isActive("/club/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">＋</span>
          <span>Register a player</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/club/transfers"
          aria-current={isActive("/club/transfers") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">⇄</span>
          <span>Transfers &amp; loans</span>
        </Link>
      </div>

      <div className="staff-nav__footer">
        <Link className="staff-nav__link" href="/" onClick={onItemClick}>
          <span aria-hidden="true">↩</span>
          <span>View public site</span>
        </Link>
        <Link className="staff-nav__link" href="/account/login" onClick={onItemClick}>
          <span aria-hidden="true">→</span>
          <span>Sign out</span>
        </Link>
      </div>
    </nav>
  );
}
