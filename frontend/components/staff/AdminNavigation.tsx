"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAdminWorkspace } from "@/lib/hooks/useAdminWorkspace";
import {
  IconDashboard,
  IconUser,
  IconSwap,
  IconBuilding,
  IconCalendar,
  IconSettings,
  IconUsers,
  IconExternalLink,
  IconLogOut,
} from "@/components/staff/icons";
import { useAuth } from "@/lib/auth/AuthContext";

export function AdminNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { logout } = useAuth();
  const { workspace } = useAdminWorkspace();
  const summary = workspace.summary;

  const isActive = (path: string, tab?: string) => {
    const pathMatch = pathname.toLowerCase().startsWith(path.toLowerCase());
    if (!tab) return pathMatch;
    return pathMatch && searchParams.get("tab") === tab;
  };

  return (
    <nav className="staff-nav" aria-label="Federation admin modules">
      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/dashboard"
          aria-current={isActive("/admin/dashboard") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconDashboard />
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/approvals?tab=players"
          aria-current={isActive("/admin/approvals", "players") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconUser />
          <span>Player Management</span>
          <span className="staff-nav__count">{summary.pendingRegistrations}</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/licensing"
          aria-current={isActive("/admin/licensing") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconBuilding />
          <span>Club licensing</span>
          <span className="staff-nav__count">{summary.pendingLicenses}</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/windows"
          aria-current={isActive("/admin/windows") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconCalendar />
          <span>Registration windows</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/admin/rules"
          aria-current={isActive("/admin/rules") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconSettings />
          <span>League rules</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/users"
          aria-current={isActive("/admin/users") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconUsers />
          <span>Users and roles</span>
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
