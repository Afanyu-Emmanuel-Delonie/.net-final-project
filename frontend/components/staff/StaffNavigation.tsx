"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard,
  IconBuilding,
  IconUser,
  IconSwap,
  IconClipboard,
  IconExternalLink,
  IconLogOut,
} from "@/components/staff/icons";
import { useAuth } from "@/lib/auth/AuthContext";

export function StaffNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();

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
          <IconDashboard />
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
          <IconBuilding />
          <span>Clubs</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/players/register"
          aria-current={isActive("/staff/players/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconUser />
          <span>Players</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/transfers"
          aria-current={isActive("/staff/transfers") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconSwap />
          <span>Transfers</span>
          <span className="staff-nav__count">4</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/staff/matches"
          aria-current={isActive("/staff/matches") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconClipboard />
          <span>Matches</span>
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
