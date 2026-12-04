"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export function Header() {
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`} id="siteHeader">
      <div className="container-ffms site-header__inner">
        <Link href="/" className="brand" aria-label="FFMS home">
          <Image src="/image/logo-mark.svg" alt="" width={34} height={39} priority />
          <span className="brand__name">FFMS</span>
        </Link>
        <nav
          className={`site-nav ${navOpen ? "is-open" : ""}`}
          id="siteNav"
          aria-label="Main"
        >
          <ul>
            <li>
              <Link href="/#results" onClick={() => setNavOpen(false)}>Results</Link>
            </li>
            <li>
              <Link href="/#standings" onClick={() => setNavOpen(false)}>Standings</Link>
            </li>
            <li>
              <Link href="/#fixtures" onClick={() => setNavOpen(false)}>Fixtures</Link>
            </li>
            <li className="site-nav__signin-item">
              <Link
                className="btn-ffms btn-ffms-green"
                href="/account/login"
                style={{ color: "#fff" }}
                onClick={() => setNavOpen(false)}
              >
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
        <div className="site-header__actions">
          <Link className="btn-ffms btn-ffms-green site-header__cta" href="/account/login">
            Sign in
          </Link>
          <button
            className="nav-toggle"
            id="navToggle"
            type="button"
            aria-expanded={navOpen}
            aria-controls="siteNav"
            aria-label="Toggle menu"
            onClick={() => setNavOpen(!navOpen)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
