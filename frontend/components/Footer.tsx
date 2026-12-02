import React from "react";
import Link from "next/link";
import Image from "next/image";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer on-dark">
      <div className="container-ffms site-footer__inner">
        <div className="site-footer__brand">
          <Image src="/image/logo-mark.svg" alt="" width={30} height={35} />
          <p>FFMS: fixtures, results and registrations for Rwandan football, in one place.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li>
              <Link href="/#results">Results</Link>
            </li>
            <li>
              <Link href="/#standings">Standings</Link>
            </li>
            <li>
              <Link href="/#fixtures">Fixtures</Link>
            </li>
            <li>
              <Link href="/account/login">Staff sign in</Link>
            </li>
          </ul>
        </nav>
        <p className="site-footer__note">
          AUCA .NET project, Group 1, {currentYear}. Modelled on FERWAFA and the Rwanda Premier League; not an official site.
        </p>
      </div>
    </footer>
  );
}
