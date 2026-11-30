"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function StaffNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const isActive = (prefix: string) => {
    return pathname.toLowerCase().startsWith(prefix.toLowerCase());
  };

  return (
    <nav className="staff-nav" aria-label="Staff modules">
      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/staff/dashboard"
          aria-current={isActive("/staff/dashboard") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▦</span>
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/staff/clubs"
          aria-current={isActive("/staff/clubs") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">◉</span>
          <span>Clubs</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/players/register"
          aria-current={isActive("/staff/players/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">♙</span>
          <span>Players</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/transfers"
          aria-current={isActive("/staff/transfers") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">⇄</span>
          <span>Transfers</span>
          <span className="staff-nav__count">4</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/matches/result"
          aria-current={isActive("/staff/matches/result") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▣</span>
          <span>Matches</span>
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
