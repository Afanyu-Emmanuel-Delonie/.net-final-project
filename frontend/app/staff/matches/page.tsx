"use client";

import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { MatchRecord } from "@/types";

function statusClass(status: MatchRecord["status"]) {
  switch (status) {
    case "Scheduled":       return "staff-status--scheduled";
    case "In play":         return "staff-status--inplay";
    case "Finished":        return "staff-status--approved";
    case "Result pending":  return "staff-status--completed";
    case "Postponed":       return "staff-status--rejected";
    case "Cancelled":       return "staff-status--rejected";
    default:                return "staff-status--pending";
  }
}

export default function StaffMatchesPage() {
  const { workspace: w, loading, error } = useLeagueWorkspace();

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Staff"]} pageTitle="Matches" eyebrow="FFMS operations staff" roleLabel="Operations staff" navigation={<StaffNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading matches…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["Staff"]}
      pageTitle="Matches"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Matchday {w.matchdayPlayed} fixtures</h2>
          <p>Pick a fixture to enter its result and log match events (goals, cards, substitutions).</p>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Fixtures</h3>
          <Link className="section__link" href="/league/calendar">View calendar</Link>
        </div>
        <div className="staff-card__body">
          <ul className="staff-list">
            {w.matches.map((m) => (
              <li key={m.id} className="staff-list__item">
                <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
                  <Crest code={m.homeCode} size="sm" />
                  <strong style={{ whiteSpace: "nowrap" }}>
                    {ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}
                  </strong>
                  <Crest code={m.awayCode} size="sm" />
                  {m.score && (
                    <span className="score-chip" style={{ marginLeft: ".25rem" }}>{m.score}</span>
                  )}
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap justify-content-end">
                  <span className={`staff-status ${statusClass(m.status)}`}>{m.status}</span>
                  <small style={{ color: "var(--ffms-muted)" }}>{m.displayTime}</small>
                  <Link className="btn btn-sm btn-outline-primary" href={`/staff/matches/${m.id}`}>
                    {m.status === "Scheduled" ? "Open match" : "Add event"}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </StaffShell>
  );
}
