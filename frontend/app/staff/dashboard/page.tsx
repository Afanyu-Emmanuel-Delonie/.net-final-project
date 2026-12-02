import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";

export default function StaffDashboardPage() {
  return (
    <StaffShell
      pageTitle="Dashboard"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Good morning, Staff</h2>
          <p>Here is what needs your attention across the current Rwanda Premier League season.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/staff/matches/result">
          Enter a match result
        </Link>
      </div>

      <section aria-labelledby="summary-title" className="mb-4">
        <h3 id="summary-title" className="visually-hidden">
          Season summary
        </h3>
        <div className="row g-3">
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Licensed clubs</p>
              <p className="staff-stat__value">16</p>
              <span className="staff-help">14 in the Premier League</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Registered players</p>
              <p className="staff-stat__value">384</p>
              <span className="staff-help">18 added this month</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Pending registrations</p>
              <p className="staff-stat__value">7</p>
              <span className="staff-help">Oldest request: 2 days</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Pending transfers</p>
              <p className="staff-stat__value">4</p>
              <span className="staff-help">2 need your review</span>
            </article>
          </div>
        </div>
      </section>

      <div className="row g-4">
        <section className="col-xl-7" aria-labelledby="approval-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="approval-title">Waiting for approval</h3>
              <Link className="section__link" href="/staff/transfers">
                View all
              </Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <div>
                    <strong>Player registration</strong>
                    <small>Eric Mugisha · APR FC · Submitted today</small>
                  </div>
                  <span className="staff-status staff-status--pending">Pending</span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Transfer request</strong>
                    <small>Claude Bizimana · Rayon Sports to Police FC</small>
                  </div>
                  <span className="staff-status staff-status--pending">Pending</span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Club license renewal</strong>
                    <small>Etincelles FC · Submitted 1 day ago</small>
                  </div>
                  <span className="staff-status staff-status--pending">Pending</span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Player registration</strong>
                    <small>Divine Uwamahoro · Mukura VS · Submitted 2 days ago</small>
                  </div>
                  <span className="staff-status staff-status--pending">Pending</span>
                </li>
              </ul>
            </div>
          </article>
        </section>

        <section className="col-xl-5" aria-labelledby="fixtures-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="fixtures-title">Next fixtures</h3>
              <Link className="section__link" href="/league/calendar">
                View calendar
              </Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <div>
                    <strong>Rayon Sports v Police FC</strong>
                    <small>Kigali Pelé Stadium · Sat 28 Nov, 15:00</small>
                  </div>
                  <span className="staff-status staff-status--scheduled">Scheduled</span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Mukura VS v APR FC</strong>
                    <small>Huye Stadium · Sat 28 Nov, 15:00</small>
                  </div>
                  <span className="staff-status staff-status--scheduled">Scheduled</span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Etincelles FC v Marines FC</strong>
                    <small>Umuganda Stadium · Sun 29 Nov, 15:00</small>
                  </div>
                  <span className="staff-status staff-status--scheduled">Scheduled</span>
                </li>
              </ul>
            </div>
          </article>
        </section>
      </div>
    </StaffShell>
  );
}
