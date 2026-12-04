"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard,
  IconCalendar,
  IconFlag,
  IconEdit,
  IconChartBar,
  IconFileChart,
  IconExternalLink,
  IconLogOut,
} from "@/components/staff/icons";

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
          <IconDashboard />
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
          <IconCalendar />
          <span>Fixture calendar</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/matchday"
          aria-current={isActive("/league/matchday") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconFlag />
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
          <IconEdit />
          <span>Season setup</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/standings"
          aria-current={isActive("/league/standings") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconChartBar />
          <span>Standings</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/league/reports"
          aria-current={isActive("/league/reports") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconFileChart />
          <span>Reports</span>
        </Link>
      </div>

      <div className="staff-nav__footer">
        <Link className="staff-nav__link" href="/" onClick={onItemClick}>
          <IconExternalLink />
          <span>View public site</span>
        </Link>
        <Link className="staff-nav__link" href="/account/login" onClick={onItemClick}>
          <IconLogOut />
          <span>Sign out</span>
        </Link>
      </div>
    </nav>
  );
}
