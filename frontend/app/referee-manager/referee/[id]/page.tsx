"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { useRefereeWorkspace } from "@/lib/hooks/useRefereeWorkspace";
import { MatchesApi, BackendMatchResponse } from "@/lib/api/matches";
import { RefereeAssignmentsApi, MatchOfficialRole } from "@/lib/api/refereeAssignments";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { ApiError } from "@/lib/api/client";
import { IconArrowLeft } from "@/components/staff/icons";

const OFFICIAL_ROLES: MatchOfficialRole[] = ["Main", "AssistantOne", "AssistantTwo", "Fourth"];
const ROLE_LABELS: Record<MatchOfficialRole, string> = {
  Main: "Main referee",
  AssistantOne: "Assistant referee 1",
  AssistantTwo: "Assistant referee 2",
  Fourth: "Fourth official",
};

export default function RefereeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: refereeId } = use(params);
  const { workspace, loading, error, reload } = useRefereeWorkspace();

  const [assignModal, setAssignModal] = useState(false);
  const [role, setRole] = useState<MatchOfficialRole>("Main");
  const [options, setOptions] = useState<{ match: BackendMatchResponse; label: string }[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!assignModal || !workspace.seasonId) return;
    (async () => {
      const [matches, clubs] = await Promise.all([MatchesApi.list(workspace.seasonId!), ClubsApi.list()]);
      const codeByClubId = new Map((clubs as ClubProfile[]).map((c) => [c.id, c.code]));
      const nameFor = (clubId: string, fallback: string) => codeByClubId.get(clubId) ?? fallback;

      const candidates = await Promise.all(
        matches
          .filter((m) => m.status === "Scheduled")
          .map(async (m) => ({ m, assignments: await RefereeAssignmentsApi.list(m.id) })),
      );

      const open = candidates.filter(({ assignments }) => !assignments.some((a) => a.role === role));
      setOptions(
        open.map(({ m }) => ({
          match: m,
          label: `${nameFor(m.homeClubId, m.homeClubName)} vs ${nameFor(m.awayClubId, m.awayClubName)} · ${new Date(m.kickoffAt).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })}`,
        })),
      );
      setSelectedMatchId(open[0]?.m.id ?? "");
    })();
  }, [assignModal, workspace.seasonId, role]);

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["RefereeManager"]} pageTitle="Referee detail" eyebrow="FFMS referee manager" roleLabel="Referee manager" navigation={<RefereeNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading referee…"}</strong></div>
      </StaffShell>
    );
  }

  const referee = workspace.referees.find((r) => r.id === refereeId);
  if (!referee) {
    return (
      <StaffShell requiredRoles={["RefereeManager"]} pageTitle="Referee detail" eyebrow="FFMS referee manager" roleLabel="Referee manager" navigation={<RefereeNavigation />}>
        <div className="staff-empty"><strong>Referee not found.</strong></div>
      </StaffShell>
    );
  }

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2);
  };

  const handleAssign = async () => {
    if (!selectedMatchId) return;
    setSaving(true);
    setModalError(null);
    try {
      await RefereeAssignmentsApi.create(selectedMatchId, { refereeId, role });
      setAssignModal(false);
      await reload();
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : "Could not assign to this match.");
    } finally {
      setSaving(false);
    }
  };

  const openAssignModal = () => {
    setRole("Main");
    setModalError(null);
    setAssignModal(true);
  };

  return (
    <StaffShell
      requiredRoles={["RefereeManager"]}
      pageTitle="Referee detail"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      navigation={<RefereeNavigation />}
    >
      <Link className="btn btn-outline-primary btn-sm mb-3 d-inline-flex align-items-center gap-1" href="/referee-manager/roster">
        <IconArrowLeft size={14} />
        Back to roster
      </Link>

      <div className="staff-page-header">
        <div className="d-flex align-items-center gap-3">
          <span className="person-avatar person-avatar--lg" aria-hidden="true">
            {getInitials(referee.name)}
          </span>
          <div>
            <h2>{referee.name}</h2>
            <p className="mb-0 mt-1">
              <span className="badge bg-primary me-2">{referee.certification}</span>
              <span className="text-muted">Licensed since {referee.licensedSince}</span>
            </p>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span
            className={`staff-status ${
              referee.status === "Active"
                ? "staff-status--approved"
                : referee.status === "Suspended"
                ? "staff-status--rejected"
                : "staff-status--pending"
            }`}
          >
            {referee.status}
          </span>
          <button
            type="button"
            className="btn-ffms btn-ffms-green btn-ffms-sm"
            onClick={openAssignModal}
            disabled={referee.status !== "Active"}
          >
            Assign to a match
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Matches this season</p>
            <p className="staff-stat__value">{referee.matchesThisSeason}</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Next assignment</p>
            <p className="staff-stat__value" style={{ fontSize: "1rem" }}>{referee.nextMatchday}</p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Official record</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <span>Contact phone</span>
                  <strong>{referee.phone}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Current assignment</span>
                  <strong>{referee.nextMatchday}</strong>
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Recent matches officiated</h3>
            </div>
            <div className="staff-card__body">
              {referee.recentMatches.length === 0 ? (
                <p className="staff-help mb-0">No matches officiated yet this season.</p>
              ) : (
                <ul className="staff-list">
                  {referee.recentMatches.map((m, idx) => (
                    <li key={idx} className="staff-list__item">
                      <div>
                        <strong>{m}</strong>
                      </div>
                      <span className="staff-status staff-status--approved">Completed</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {assignModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title fs-5">Assign to match fixture</h2>
                <button type="button" className="btn-close" onClick={() => setAssignModal(false)} />
              </div>
              <div className="modal-body">
                {modalError && <div className="alert alert-danger">{modalError}</div>}
                <label className="form-label" htmlFor="role-select">
                  Officiating role
                </label>
                <select
                  id="role-select"
                  className="form-select mb-3"
                  value={role}
                  onChange={(e) => setRole(e.target.value as MatchOfficialRole)}
                >
                  {OFFICIAL_ROLES.map((r) => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
                <label className="form-label" htmlFor="match-select">
                  Select available fixture
                </label>
                {options.length === 0 ? (
                  <p className="text-muted small mb-0">No fixtures with an open {ROLE_LABELS[role].toLowerCase()} slot right now.</p>
                ) : (
                  <select
                    id="match-select"
                    className="form-select"
                    value={selectedMatchId}
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                  >
                    {options.map(({ match, label }) => (
                      <option key={match.id} value={match.id}>
                        {label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setAssignModal(false)} disabled={saving}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleAssign} disabled={saving || options.length === 0}>
                  {saving ? "Saving…" : "Confirm assignment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
