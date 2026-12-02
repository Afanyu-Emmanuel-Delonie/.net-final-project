"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";

export function AdminNavigation({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();
  const summary = demoAdminWorkspace.summary;

  const isActive = (prefix: string) => {
    return pathname.toLowerCase().startsWith(prefix.toLowerCase());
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
          <span aria-hidden="true">▦</span>
          <span>Dashboard</span>
        </Link>
      </div>

      <div className="staff-nav__group">
        <Link
          className="staff-nav__link"
          href="/admin/approvals?tab=players"
          aria-current={isActive("/admin/approvals") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">♙</span>
          <span>Player registrations</span>
          <span className="staff-nav__count">{summary.pendingRegistrations}</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/admin/approvals?tab=transfers"
          aria-current={isActive("/admin/approvals") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">⇄</span>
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
          <span aria-hidden="true">◉</span>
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
          <span aria-hidden="true">▤</span>
          <span>Registration windows</span>
        </Link>
        <Link
          className="staff-nav__link"
          href="/admin/rules"
          aria-current={isActive("/admin/rules") ? "page" : undefined}
          onClick={onItemClick}
        >
          <span aria-hidden="true">⚙</span>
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
          <span aria-hidden="true">⚉</span>
          <span>Users and roles</span>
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
