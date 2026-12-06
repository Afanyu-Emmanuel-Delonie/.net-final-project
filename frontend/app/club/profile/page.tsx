"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { demoClubWorkspace } from "@/lib/services/clubWorkspaceService";
import { IconCheck, IconX } from "@/components/staff/icons";

function docStatusClass(status: string) {
  if (status === "Approved") return "staff-status--approved";
  if (status === "Rejected") return "staff-status--rejected";
  return "staff-status--pending";
}

function licenseStatusClass(status: string) {
  if (status.toLowerCase().includes("fine")) return "staff-status--licensed-fine";
  if (status.toLowerCase().includes("licensed")) return "staff-status--licensed";
  if (status.toLowerCase().includes("reject")) return "staff-status--rejected";
  return "staff-status--pending";
}

export default function ClubProfilePage() {
  const w = demoClubWorkspace;
  const { profile, documents, licenseStatus, licenseFineNote } = w;

  const approved = documents.filter((d) => d.status === "Approved").length;
  const pending  = documents.filter((d) => d.status === "Pending").length;
  const rejected = documents.filter((d) => d.status === "Rejected").length;

  const [reuploadDoc, setReuploadDoc] = useState<string | null>(null);

  return (
    <StaffShell
      pageTitle="Club profile & licensing"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole={`Club manager, ${profile.name}`}
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      {/* Fine banner */}
      {licenseFineNote && (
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
            <strong style={{ display: "block", marginBottom: ".2rem" }}>Fine issued: 500,000 RWF</strong>
            <span style={{ fontSize: ".875rem" }}>{licenseFineNote}</span>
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
            <p className="staff-stat__label">Documents</p>
            <p className="staff-stat__value">{documents.length}</p>
            <span className="staff-help">Total submitted</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Approved</p>
            <p className="staff-stat__value" style={{ color: "var(--ffms-green)" }}>{approved}</p>
            <span className="staff-help">Cleared by FERWAFA</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending</p>
            <p className="staff-stat__value" style={{ color: pending > 0 ? "#8A5A00" : undefined }}>{pending}</p>
            <span className="staff-help">Under review</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Rejected</p>
            <p className="staff-stat__value" style={{ color: rejected > 0 ? "var(--bs-danger)" : undefined }}>{rejected}</p>
            <span className="staff-help">{rejected > 0 ? "Action required" : "None"}</span>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Club details */}
        <div className="col-lg-4">
          <section className="staff-card" style={{ height: "100%" }}>
            <div className="staff-card__header">
              <h3>Club details</h3>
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

        {/* Documents checklist */}
        <div className="col-lg-8">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Licensing documents</h3>
              <span className="staff-help">{approved} of {documents.length} approved</span>
            </div>
            <ul className="check-list" style={{ padding: "var(--ffms-space-3)", margin: 0 }}>
              {documents.map((doc, idx) => {
                const pass = doc.status === "Approved";
                const rej  = doc.status === "Rejected";
                return (
                  <li
                    key={idx}
                    className="check-list__item"
                    style={{
                      padding: ".65rem 0",
                      borderBottom: idx < documents.length - 1 ? "1px solid var(--ffms-line)" : "none",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: ".75rem",
                    }}
                  >
                    <span
                      className={`check-list__mark ${pass ? "check-list__mark--pass" : rej ? "check-list__mark--fail" : ""}`}
                      style={!pass && !rej ? { background: "#E9EDEB", color: "var(--ffms-muted)" } : undefined}
                    >
                      {pass ? <IconCheck size={10} /> : rej ? <IconX size={10} /> : "·"}
                    </span>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontWeight: 600, fontSize: ".875rem", display: "block" }}>{doc.name}</span>
                      <span style={{ fontSize: ".78rem", color: rej ? "var(--bs-danger)" : "var(--ffms-muted)" }}>
                        {doc.note}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: ".6rem", flexShrink: 0 }}>
                      <span className={`staff-status ${docStatusClass(doc.status)}`}>{doc.status}</span>
                      <button
                        type="button"
                        className="btn-ffms btn-ffms-outline"
                        style={{ fontSize: ".78rem", minHeight: "1.9rem", padding: "0 .65rem" }}
                        onClick={() => rej ? setReuploadDoc(doc.name) : undefined}
                      >
                        {rej ? "Re-upload" : "View"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      {/* Re-upload modal */}
      {reuploadDoc && (
        <div className="staff-modal-backdrop" onClick={() => setReuploadDoc(null)}>
          <div
            className="staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reupload-title"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 440 }}
          >
            <h3 id="reupload-title">Re-upload document</h3>
            <p style={{ color: "var(--ffms-muted)", fontSize: ".875rem", margin: "0 0 1rem" }}>
              {reuploadDoc}
            </p>
            <div className="upload-box">
              <input
                type="file"
                accept=".pdf"
                style={{ display: "block", width: "100%", cursor: "pointer" }}
              />
              <p style={{ margin: ".4rem 0 0", fontSize: ".78rem" }}>PDF only · max 5 MB</p>
            </div>
            <div className="staff-modal__actions" style={{ marginTop: "1rem" }}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setReuploadDoc(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-ffms btn-ffms-green"
                style={{ fontSize: ".875rem" }}
                onClick={() => setReuploadDoc(null)}
              >
                Submit to FERWAFA
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
