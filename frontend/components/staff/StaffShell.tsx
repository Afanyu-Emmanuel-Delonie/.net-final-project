"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconMenu } from "@/components/staff/icons";

interface StaffShellProps {
  children: React.ReactNode;
  pageTitle: string;
  eyebrow?: string;
  roleLabel: string;
  userName: string;
  userRole: string;
  userInitials: string;
  navigation: React.ReactNode;
}

export function StaffShell({
  children,
  pageTitle,
  eyebrow = "FFMS",
  roleLabel,
  userName,
  userRole,
  userInitials,
  navigation,
}: StaffShellProps) {
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);

  return (
    <div className="staff-body min-h-screen">
      <a className="skip-link visually-hidden-focusable" href="#staff-main">
        Skip to main content
      </a>

      <div className="staff-shell">
        <aside className="staff-sidebar" aria-label={`${roleLabel} navigation`}>
          <div className="staff-sidebar__brand">
            <Link className="staff-brand" href="/" aria-label="FFMS home">
              <Image src="/image/logo-mark.svg" alt="" width={34} height={39} priority />
              <span>
                <strong>FFMS</strong>
                <small>{roleLabel}</small>
              </span>
            </Link>
          </div>
          {navigation}
        </aside>

        <div className="staff-content">
          <header className="staff-topbar">
            <button
              className="btn staff-menu-toggle"
              type="button"
              aria-label="Toggle menu"
              onClick={() => setOffcanvasOpen(true)}
            >
              <span className="staff-menu-toggle__icon" aria-hidden="true">
                <IconMenu size={20} />
              </span>
              <span>Menu</span>
            </button>
            <div className="staff-topbar__title">
              <p className="staff-eyebrow">{eyebrow}</p>
              <h1>{pageTitle}</h1>
            </div>
            <div className="staff-user" aria-label="Signed-in user">
              <span className="staff-user__avatar" aria-hidden="true">
                {userInitials}
              </span>
              <span className="staff-user__details">
                <strong>{userName}</strong>
                <small>{userRole}</small>
              </span>
            </div>
          </header>

          <main id="staff-main" className="staff-main" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>

      {/* Offcanvas for mobile view */}
      {offcanvasOpen && (
        <div
          className="offcanvas-backdrop fade show"
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1040 }}
          onClick={() => setOffcanvasOpen(false)}
        />
      )}
      <div
        className={`offcanvas offcanvas-start staff-offcanvas ${offcanvasOpen ? "show" : ""}`}
        tabIndex={-1}
        style={{
          visibility: offcanvasOpen ? "visible" : "hidden",
          transform: offcanvasOpen ? "none" : "translateX(-100%)",
          transition: "transform 0.3s ease-in-out",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          width: "280px",
          zIndex: 1050,
          backgroundColor: "#fff",
        }}
      >
        <div className="offcanvas-header d-flex justify-content-between align-items-center p-3 border-bottom">
          <h2 className="offcanvas-title fs-5 mb-0">FFMS menu</h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Close menu"
            onClick={() => setOffcanvasOpen(false)}
          />
        </div>
        <div className="offcanvas-body p-0">
          {React.isValidElement(navigation) &&
            React.cloneElement(navigation as React.ReactElement<{ onItemClick?: () => void }>, {
              onItemClick: () => setOffcanvasOpen(false),
            })}
        </div>
      </div>
    </div>
  );
}
