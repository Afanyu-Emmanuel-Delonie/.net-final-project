"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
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

export function AdminNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const summary = demoAdminWorkspace.summary;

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
          <span>Player registrations</span>
          <span className="staff-nav__count">{summary.pendingRegistrations}</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/admin/approvals?tab=transfers"
          aria-current={isActive("/admin/approvals", "transfers") ? "page" : undefined}
          onClick={onItemClick}
        >
          <IconSwap />
          <span>Transfers</span>
          <span className="staff-nav__count">{summary.pendingTransfers}</span>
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
        <Link className="staff-nav__link" href="/account/login" onClick={onItemClick}>
          <IconLogOut />
          <span>Sign out</span>
        </Link>
      </div>
    </nav>
  );
}
