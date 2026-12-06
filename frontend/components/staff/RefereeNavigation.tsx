"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard,
  IconList,
  IconUserPlus,
  IconCalendar,
  IconExternalLink,
  IconLogOut,
} from "@/components/staff/icons";
import { useAuth } from "@/lib/auth/AuthContext";

export function RefereeNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();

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
          <IconDashboard />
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
          <IconList />
          <span>Referee roster</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/referee-manager/register"
          aria-current={isActive("/referee-manager/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconUserPlus />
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
          <IconCalendar />
          <span>Availability</span>
        </Link>
      </div>

      <div className="staff-nav__footer">
        <Link className="staff-nav__link" href="/" onClick={onItemClick}>
          <IconExternalLink />
          <span>View public site</span>
        </Link>
        <button
          type="button"
          className="staff-nav__link"
          style={{ background: "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
          onClick={() => {
            onItemClick?.();
            logout();
          }}
        >
          <IconLogOut />
          <span>Sign out</span>
        </button>
      </div>
    </nav>
  );
}
