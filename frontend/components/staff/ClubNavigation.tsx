"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard,
  IconBuilding,
  IconList,
  IconUserPlus,
  IconSwap,
  IconExternalLink,
  IconLogOut,
} from "@/components/staff/icons";
import { useAuth } from "@/lib/auth/AuthContext";

export function ClubNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();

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
          <IconDashboard />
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
          <IconBuilding />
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
          <IconList />
          <span>Squad</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/club/register"
          aria-current={isActive("/club/register") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconUserPlus />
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
          <IconSwap />
          <span>Transfers &amp; loans</span>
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
