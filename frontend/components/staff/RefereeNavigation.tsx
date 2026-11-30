"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function RefereeNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const isActive = (prefix: string) => {
    return pathname.toLowerCase().startsWith(prefix.toLowerCase());
  };

  return (
    <nav className="staff-nav" aria-label="Referee manager modules">
      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/referee-manager/dashboard"
          aria-current={isActive("/referee-manager/dashboard") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▦</span>
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/referee-manager/roster"
          aria-current={isActive("/referee-manager/roster") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">☷</span>
          <span>Referee roster</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/referee-manager/register"
          aria-current={isActive("/referee-manager/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">＋</span>
          <span>Register a referee</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/referee-manager/availability"
          aria-current={isActive("/referee-manager/availability") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▤</span>
          <span>Availability</span>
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
