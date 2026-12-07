"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { LicensesApi } from "@/lib/api/licenses";
import { ApiError } from "@/lib/api/client";
import { ClubLicense } from "@/types";
import { IconCheck, IconX } from "@/components/staff/icons";

function licenseStatusClass(status: string) {
  if (status.toLowerCase().includes("fine")) return "staff-status--licensed-fine";
  if (status.toLowerCase().includes("licensed")) return "staff-status--licensed";
  if (status.toLowerCase().includes("reject")) return "staff-status--rejected";
  return "staff-status--pending";
}

interface LicenseCheck {
  name: string;
  done: boolean;
}

function licenseChecks(lic: ClubLicense): LicenseCheck[] {
  return [
    { name: "Ground certificate", done: lic.hasGroundCert },
    { name: "Financial guarantee", done: lic.hasFinancials },
    { name: "Insurance cover", done: lic.hasInsurance },
    { name: "Stadium inspection", done: lic.hasInspection },
  ];
}

export default function ClubProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ClubProfile | null>(null);
  const [license, setLicense] = useState<ClubLicense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showSubmit, setShowSubmit] = useState(false);
  const [season, setSeason] = useState("2026/27");
  const [hasGroundCert, setHasGroundCert] = useState(false);
  const [hasFinancials, setHasFinancials] = useState(false);
  const [hasInsurance, setHasInsurance] = useState(false);
  const [hasInspection, setHasInspection] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [showEdit, setShowEdit] = useState(false);
  const [editName, setEditName] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editStadium, setEditStadium] = useState("");
  const [editFounded, setEditFounded] = useState("");
  const [editCrestUrl, setEditCrestUrl] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const openEdit = () => {
    if (!profile) return;
    setEditName(profile.name);
    setEditCity(profile.city ?? "");
    setEditStadium(profile.stadium ?? "");
    setEditFounded(profile.founded ? String(profile.founded) : "");
    setEditCrestUrl(profile.crestUrl ?? "");
    setEditError(null);
    setShowEdit(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !editName.trim()) return;
    setSavingProfile(true);
    setEditError(null);
    try {
      const updated = await ClubsApi.update(profile.id, {
        name: editName.trim(),
        city: editCity.trim() || null,
        stadium: editStadium.trim() || null,
        founded: editFounded ? Number(editFounded) : null,
        crestUrl: editCrestUrl.trim() || null,
      });
      setProfile(updated);
      setShowEdit(false);
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : "Could not save the club profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    if (!user?.clubId) return;
    (async () => {
      try {
        const [clubData, licenses] = await Promise.all([
          ClubsApi.get(user.clubId!),
          LicensesApi.list(),
        ]);
        setProfile(clubData);
        setLicense(licenses[0] ?? null);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load the club profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.clubId]);

  const handleSubmitLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await LicensesApi.submit({ season, hasGroundCert, hasFinancials, hasInsurance, hasInspection });
      setLicense(created);
      setShowSubmit(false);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Could not submit the license application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !profile) {
    return (
      <StaffShell
        requiredRoles={["Club"]}
        pageTitle="Club profile & licensing"
        eyebrow="FFMS club manager"
        roleLabel="Club manager"
        navigation={<ClubNavigation />}
      >
        <div className="staff-empty">
          <strong>{error ?? "Loading club profile…"}</strong>
        </div>
      </StaffShell>
    );
  }

  const licenseStatus = license?.status ?? "No application";
  const checks = license ? licenseChecks(license) : [];
  const checksDone = checks.filter((c) => c.done).length;

  return (
    <StaffShell
      requiredRoles={["Club"]}
      pageTitle="Club profile & licensing"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userRole={`Club manager, ${profile.name}`}
      navigation={<ClubNavigation />}
    >
      {/* Fine banner */}
      {license?.status === "Licensed with fine" && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: ".75rem",
            padding: ".85rem 1rem",
            marginBottom: "1.25rem",
            borderRadius: "var(--ffms-radius)",
            border: "1px solid #F6C96B",
            background: "#FDF1D6",
            color: "#8A5A00",
          }}
        >
          <span style={{ fontSize: "1.1rem", lineHeight: 1, flexShrink: 0 }}>⚠</span>
          <div>
            <strong style={{ display: "block", marginBottom: ".2rem" }}>
              Fine issued: {license.fineRwf?.toLocaleString() ?? "—"} RWF
            </strong>
            <span style={{ fontSize: ".875rem" }}>A fine applies to this season&apos;s license.</span>
          </div>
        </div>
      )}

      {license?.status === "Rejected" && license.rejectionReason && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: ".75rem",
            padding: ".85rem 1rem",
            marginBottom: "1.25rem",
            borderRadius: "var(--ffms-radius)",
            border: "1px solid #E7A6A6",
            background: "#FBEAEA",
            color: "#8A2B2B",
          }}
        >
          <span style={{ fontSize: "1.1rem", lineHeight: 1, flexShrink: 0 }}>⚠</span>
          <div>
            <strong style={{ display: "block", marginBottom: ".2rem" }}>License application rejected</strong>
            <span style={{ fontSize: ".875rem" }}>{license.rejectionReason}</span>
          </div>
        </div>
      )}

      {/* Club identity band */}
      <div
        className="staff-card"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1.5rem",
          padding: "1.5rem",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
        }}
      >
        <div
          className="crest"
          style={{
            width: "4rem",
            height: "4rem",
            fontSize: "1.1rem",
            flexShrink: 0,
          }}
        >
          {profile.code}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              margin: "0 0 .2rem",
              fontFamily: "var(--ffms-font-display)",
              fontSize: "1.4rem",
              fontWeight: 800,
            }}
          >
            {profile.name}
          </h2>
          <p style={{ margin: 0, color: "var(--ffms-muted)", fontSize: ".875rem" }}>
            {profile.city} · {profile.stadium} · Est. {profile.founded}
          </p>
        </div>
        <span className={`staff-status ${licenseStatusClass(licenseStatus)}`} style={{ fontSize: ".82rem" }}>
          {licenseStatus}
        </span>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Season</p>
            <p className="staff-stat__value">{license?.season ?? "—"}</p>
            <span className="staff-help">Current application</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Checks passed</p>
            <p className="staff-stat__value" style={{ color: "var(--ffms-green)" }}>{checksDone} / {checks.length || 4}</p>
            <span className="staff-help">Submitted checklist</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">License status</p>
            <p className="staff-stat__value" style={{ fontSize: "1rem" }}>{licenseStatus}</p>
            <span className="staff-help">{license?.submitted ? `Submitted ${license.submitted}` : "Not yet submitted"}</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Fine</p>
            <p className="staff-stat__value" style={{ color: license?.fineRwf ? "var(--bs-danger)" : undefined }}>
              {license?.fineRwf ? `${license.fineRwf.toLocaleString()} RWF` : "None"}
            </p>
            <span className="staff-help">{license?.fineRwf ? "Owed to FERWAFA" : "No fine issued"}</span>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Club details */}
        <div className="col-lg-4">
          <section className="staff-card" style={{ height: "100%" }}>
            <div className="staff-card__header">
              <h3>Club details</h3>
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={openEdit}>
                Edit
              </button>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {[
                  { label: "Official name",    value: profile.name },
                  { label: "Home city",        value: profile.city },
                  { label: "Primary stadium",  value: profile.stadium },
                  { label: "Year founded",     value: String(profile.founded) },
                ].map(({ label, value }) => (
                  <li key={label} className="staff-list__item">
                    <div>
                      <strong style={{ fontSize: ".82rem", color: "var(--ffms-muted)", fontWeight: 600 }}>{label}</strong>
                    </div>
                    <span style={{ fontSize: ".875rem", fontWeight: 600 }}>{value}</span>
                  </li>
                ))}
                <li className="staff-list__item">
                  <div>
                    <strong style={{ fontSize: ".82rem", color: "var(--ffms-muted)", fontWeight: 600 }}>License status</strong>
                  </div>
                  <span className={`staff-status ${licenseStatusClass(licenseStatus)}`}>{licenseStatus}</span>
                </li>
              </ul>
            </div>
          </section>
        </div>

        {/* Licensing checklist */}
        <div className="col-lg-8">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Licensing checklist</h3>
              {license ? (
                <span className="staff-help">{checksDone} of {checks.length} passed</span>
              ) : (
                <button type="button" className="btn-ffms btn-ffms-green" style={{ fontSize: ".82rem" }} onClick={() => setShowSubmit(true)}>
                  Submit license application
                </button>
              )}
            </div>
            {license ? (
              <ul className="check-list" style={{ padding: "var(--ffms-space-3)", margin: 0 }}>
                {checks.map((check, idx) => (
                  <li
                    key={check.name}
                    className="check-list__item"
                    style={{
                      padding: ".65rem 0",
                      borderBottom: idx < checks.length - 1 ? "1px solid var(--ffms-line)" : "none",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: ".75rem",
                    }}
                  >
                    <span
                      className={`check-list__mark ${check.done ? "check-list__mark--pass" : "check-list__mark--fail"}`}
                    >
                      {check.done ? <IconCheck size={10} /> : <IconX size={10} />}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontWeight: 600, fontSize: ".875rem", display: "block" }}>{check.name}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="staff-empty" style={{ padding: "var(--ffms-space-3)" }}>
                <strong>No license application yet for this season.</strong>
                <p className="staff-help" style={{ margin: ".4rem 0 0" }}>
                  Submit the checklist above to start FERWAFA&apos;s review.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Submit license application modal */}
      {showSubmit && (
        <div className="staff-modal-backdrop" onClick={() => !submitting && setShowSubmit(false)}>
          <form
            className="staff-modal"
            onSubmit={handleSubmitLicense}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 440 }}
          >
            <h3>Submit license application</h3>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="season">Season</label>
              <input id="season" value={season} onChange={(e) => setSeason(e.target.value)} required />
            </div>
            {[
              { label: "Ground certificate", value: hasGroundCert, set: setHasGroundCert },
              { label: "Financial guarantee", value: hasFinancials, set: setHasFinancials },
              { label: "Insurance cover", value: hasInsurance, set: setHasInsurance },
              { label: "Stadium inspection", value: hasInspection, set: setHasInspection },
            ].map((item) => (
              <label key={item.label} style={{ display: "flex", alignItems: "center", gap: ".5rem", fontSize: ".875rem", marginBottom: ".5rem" }}>
                <input type="checkbox" checked={item.value} onChange={(e) => item.set(e.target.checked)} />
                {item.label}
              </label>
            ))}
            {submitError && (
              <p style={{ color: "var(--bs-danger)", fontSize: ".82rem", margin: ".5rem 0 0" }}>{submitError}</p>
            )}
            <div className="staff-modal__actions" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowSubmit(false)} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn-ffms btn-ffms-green" style={{ fontSize: ".875rem" }} disabled={submitting}>
                {submitting ? "Submitting…" : "Submit to FERWAFA"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit club profile modal */}
      {showEdit && (
        <div className="staff-modal-backdrop" onClick={() => !savingProfile && setShowEdit(false)}>
          <form
            className="staff-modal"
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 440 }}
          >
            <h3>Edit club profile</h3>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="edit-name">Official name</label>
              <input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="edit-city">Home city</label>
              <input id="edit-city" value={editCity} onChange={(e) => setEditCity(e.target.value)} />
            </div>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="edit-stadium">Primary stadium</label>
              <input id="edit-stadium" value={editStadium} onChange={(e) => setEditStadium(e.target.value)} />
            </div>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="edit-founded">Year founded</label>
              <input id="edit-founded" type="number" min={1800} max={2100} value={editFounded} onChange={(e) => setEditFounded(e.target.value)} />
            </div>
            <div className="form-field" style={{ marginBottom: ".75rem" }}>
              <label htmlFor="edit-crest">Crest URL</label>
              <input id="edit-crest" value={editCrestUrl} onChange={(e) => setEditCrestUrl(e.target.value)} placeholder="https://…" />
            </div>
            {editError && (
              <p style={{ color: "var(--bs-danger)", fontSize: ".82rem", margin: ".5rem 0 0" }}>{editError}</p>
            )}
            <div className="staff-modal__actions" style={{ marginTop: "1rem" }}>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowEdit(false)} disabled={savingProfile}>
                Cancel
              </button>
              <button type="submit" className="btn-ffms btn-ffms-green" style={{ fontSize: ".875rem" }} disabled={savingProfile}>
                {savingProfile ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </StaffShell>
  );
}
