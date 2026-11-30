"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function LeagueNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const isActive = (prefix: string) => {
    return pathname.toLowerCase().startsWith(prefix.toLowerCase());
  };

  return (
    <nav className="staff-nav" aria-label="League manager modules">
      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/league/dashboard"
          aria-current={isActive("/league/dashboard") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▦</span>
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/league/calendar"
          aria-current={isActive("/league/calendar") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▤</span>
          <span>Fixture calendar</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/matchday"
          aria-current={isActive("/league/matchday") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">●</span>
          <span>Matchday control</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/league/season-setup"
          aria-current={isActive("/league/season-setup") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">✎</span>
          <span>Season setup</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/standings"
          aria-current={isActive("/league/standings") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">▥</span>
          <span>Standings</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/reports"
          aria-current={isActive("/league/reports") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">◎</span>
          <span>Reports</span>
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
