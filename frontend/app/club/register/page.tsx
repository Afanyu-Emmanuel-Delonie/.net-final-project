"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { ApiError } from "@/lib/api/client";
import { WindowsApi } from "@/lib/api/windows";
import { RegistrationsApi } from "@/lib/api/registrations";
import { DocumentsApi, UploadedDocument } from "@/lib/api/documents";
import { BackendPlayerPosition } from "@/lib/api/players";
import { IconCheck, IconX } from "@/components/staff/icons";

type Step = 1 | 2 | 3;

const POSITIONS: BackendPlayerPosition[] = ["Goalkeeper", "Defender", "Midfielder", "Forward"];
const NATIONALITIES = ["Rwandan", "Ugandan", "Burundian", "Tanzanian", "Malian", "Guinean", "Congolese", "Other"];

interface OpenWindow {
  id: string;
  name: string;
  closesAt: string;
}

export default function RegisterPlayerPage() {
  const [step, setStep] = useState<Step>(1);
  const [submitted, setSubmitted] = useState(false);

  const [openWindow, setOpenWindow] = useState<OpenWindow | null>(null);
  const [windowLoading, setWindowLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const windows = await WindowsApi.listRaw();
        const open = windows.find((w) => w.isOpen) ?? null;
        setOpenWindow(open ? { id: open.id, name: open.name, closesAt: open.closesAt } : null);
      } catch {
        setOpenWindow(null);
      } finally {
        setWindowLoading(false);
      }
    })();
  }, []);

  // Step 1 — personal
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("Rwandan");
  const [idNumber, setIdNumber] = useState("");
  const [phone, setPhone] = useState("");

  // Step 2 — football
  const [position, setPosition] = useState<BackendPlayerPosition>("Midfielder");
  const [contractEnd, setContractEnd] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState("");

  // Step 3 — documents (each is uploaded as soon as it's picked, so step3Valid only
  // flips true once the real file has a storage key back from the server)
  const [contractDoc, setContractDoc] = useState<UploadedDocument | null>(null);
  const [medicalDoc, setMedicalDoc] = useState<UploadedDocument | null>(null);
  const [insuranceDoc, setInsuranceDoc] = useState<UploadedDocument | null>(null);
  const [uploadingField, setUploadingField] = useState<"contract" | "medical" | "insurance" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feePaid, setFeePaid] = useState(false);
  const [foreignFee, setForeignFee] = useState("");

  const isForeign = nationality !== "Rwandan";
  const fullName = `${firstName} ${lastName}`.trim();

  const step1Valid = firstName.trim() && lastName.trim() && dob && idNumber.trim();
  const step2Valid = position && contractEnd;
  const step3Valid =
    !!contractDoc && !!medicalDoc && !!insuranceDoc && !uploadingField &&
    (!isForeign || (feePaid && Number(foreignFee) > 0));

  const handleFileSelected = async (
    field: "contract" | "medical" | "insurance",
    file: File | null,
  ) => {
    const setDoc = field === "contract" ? setContractDoc : field === "medical" ? setMedicalDoc : setInsuranceDoc;
    if (!file) {
      setDoc(null);
      return;
    }
    setUploadError(null);
    setUploadingField(field);
    try {
      setDoc(await DocumentsApi.uploadRegistrationDocument(file));
    } catch (err) {
      setDoc(null);
      setUploadError(err instanceof ApiError ? err.message : "Could not upload this file.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!step3Valid || !openWindow || !contractDoc || !medicalDoc || !insuranceDoc) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await RegistrationsApi.submit({
        registrationType: "New",
        registrationWindowId: openWindow.id,
        contractStartDate: new Date().toISOString().slice(0, 10),
        contractEndDate: contractEnd,
        firstName,
        lastName,
        dateOfBirth: dob,
        nationality,
        nationalIdOrPassport: idNumber,
        position,
        isForeign,
        foreignFeeRwf: isForeign ? Number(foreignFee) : undefined,
        documents: [
          { type: "Contract", storedPath: contractDoc.storedPath, contentType: contractDoc.contentType, sizeBytes: contractDoc.sizeBytes },
          { type: "MedicalReport", storedPath: medicalDoc.storedPath, contentType: medicalDoc.contentType, sizeBytes: medicalDoc.sizeBytes },
          { type: "Insurance", storedPath: insuranceDoc.storedPath, contentType: insuranceDoc.contentType, sizeBytes: insuranceDoc.sizeBytes },
        ],
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Could not submit the registration.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <StaffShell
        requiredRoles={["Club"]}
        pageTitle="Register a player"
        eyebrow="FFMS club manager"
        roleLabel="Club manager"
        navigation={<ClubNavigation />}
      >
        <div style={{ maxWidth: 520, margin: "3rem auto", textAlign: "center" }}>
          <div
            style={{
              display: "grid",
              placeItems: "center",
              width: "3.5rem",
              height: "3.5rem",
              borderRadius: "50%",
              background: "var(--ffms-green)",
              color: "#fff",
              margin: "0 auto 1.25rem",
            }}
          >
            <IconCheck size={24} />
          </div>
          <h2 style={{ fontFamily: "var(--ffms-font-display)", marginBottom: ".5rem" }}>
            Registration submitted
          </h2>
          <p style={{ color: "var(--ffms-muted)", marginBottom: "1.75rem" }}>
            <strong>{fullName || "The player"}</strong>&apos;s application has been sent to FERWAFA
            for review. You can track the status in your squad list.
          </p>
          <div style={{ display: "flex", gap: ".75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn-ffms btn-ffms-green" href="/club/squad">
              View squad
            </Link>
            <button
              type="button"
              className="btn-ffms btn-ffms-outline"
              onClick={() => {
                setSubmitted(false);
                setStep(1);
                setFirstName(""); setLastName(""); setDob(""); setNationality("Rwandan");
                setIdNumber(""); setPhone(""); setPosition("Midfielder"); setContractEnd("");
                setJerseyNumber(""); setContractDoc(null); setMedicalDoc(null);
                setInsuranceDoc(null); setFeePaid(false);
              }}
            >
              Register another
            </button>
          </div>
        </div>
      </StaffShell>
    );
  }

  if (!windowLoading && !openWindow) {
    return (
      <StaffShell
        requiredRoles={["Club"]}
        pageTitle="Register a player"
        eyebrow="FFMS club manager"
        roleLabel="Club manager"
        navigation={<ClubNavigation />}
      >
        <div className="staff-empty">
          <strong>No registration window is currently open.</strong>
          <p className="staff-help" style={{ margin: ".4rem 0 0" }}>
            Check back once FERWAFA opens the next registration window.
          </p>
        </div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["Club"]}
      pageTitle="Register a player"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Register a player</h2>
          <p>
            Window:{" "}
            <strong>{openWindow ? openWindow.name : "Loading…"}</strong>
            {openWindow && (
              <>
                {" "}— closes{" "}
                <strong>{new Date(openWindow.closesAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</strong>
              </>
            )}
          </p>
        </div>
        <Link className="btn-ffms btn-ffms-outline" href="/club/squad">
          Back to squad
        </Link>
      </div>

      {/* Stepper */}
      <div className="stepper mb-0" style={{ marginBottom: "1.5rem" }}>
        {[
          { n: 1, label: "Personal details" },
          { n: 2, label: "Football & contract" },
          { n: 3, label: "Documents" },
        ].map(({ n, label }, i) => (
          <React.Fragment key={n}>
            {i > 0 && <div className="stepper__line" />}
            <div
              className={`stepper__step${step === n ? " is-active" : step > n ? " is-done" : ""}`}
            >
              <span className="stepper__num">
                {step > n ? <IconCheck size={12} /> : n}
              </span>
              <span className="stepper__label">{label}</span>
            </div>
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* ── Step 1: Personal details ── */}
        {step === 1 && (
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Personal details</h3>
              <span className="staff-help">* Required</span>
            </div>
            <div className="staff-card__body">
              <div className="staff-form-section">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="firstName">First name *</label>
                      <input
                        id="firstName"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="lastName">Last name *</label>
                      <input
                        id="lastName"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="dob">Date of birth *</label>
                      <input
                        id="dob"
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        required
                      />
                    </div>
                    <span className="staff-help">As shown on passport or national ID.</span>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="nationality">Nationality *</label>
                      <select
                        id="nationality"
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        required
                      >
                        {NATIONALITIES.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    {isForeign && (
                      <div
                        style={{
                          marginTop: ".5rem",
                          padding: ".6rem .75rem",
                          borderRadius: "var(--ffms-radius-sm)",
                          background: "rgba(0,161,222,.1)",
                          color: "var(--ffms-sky-ink)",
                          fontSize: ".82rem",
                        }}
                      >
                        Foreign player — a registration fee applies. You&apos;ll confirm payment in step 3.
                      </div>
                    )}
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="idNumber">National ID / passport number *</label>
                      <input
                        id="idNumber"
                        type="text"
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="phone">Phone number</label>
                      <input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+250 7xx xxx xxx"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="staff-form-actions">
                <button
                  type="button"
                  className="btn-ffms btn-ffms-green"
                  disabled={!step1Valid}
                  onClick={() => setStep(2)}
                >
                  Next: Football &amp; contract →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ── Step 2: Football & contract ── */}
        {step === 2 && (
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Football &amp; contract</h3>
              <span className="staff-help">* Required</span>
            </div>
            <div className="staff-card__body">
              <div className="staff-form-section">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="position">Position *</label>
                      <select
                        id="position"
                        value={position}
                        onChange={(e) => setPosition(e.target.value as BackendPlayerPosition)}
                        required
                      >
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="jerseyNumber">Preferred jersey number</label>
                      <input
                        id="jerseyNumber"
                        type="number"
                        min={1}
                        max={99}
                        value={jerseyNumber}
                        onChange={(e) => setJerseyNumber(e.target.value)}
                        placeholder="e.g. 10"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-field">
                      <label htmlFor="contractEnd">Contract expiry date *</label>
                      <input
                        id="contractEnd"
                        type="date"
                        value={contractEnd}
                        onChange={(e) => setContractEnd(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="staff-form-actions">
                <button
                  type="button"
                  className="btn-ffms btn-ffms-outline"
                  onClick={() => setStep(1)}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn-ffms btn-ffms-green"
                  disabled={!step2Valid}
                  onClick={() => setStep(3)}
                >
                  Next: Documents →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ── Step 3: Documents ── */}
        {step === 3 && (
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Documents &amp; compliance</h3>
              <span className="staff-help">All items must be confirmed before submitting</span>
            </div>
            <div className="staff-card__body">
              <div className="staff-form-section">
                <div className="row g-3">
                  <div className="col-md-6">
                    <p style={{ fontSize: ".82rem", fontWeight: 600, marginBottom: ".4rem" }}>
                      Signed contract (PDF) *
                    </p>
                    <div className="upload-box">
                      <input
                        type="file"
                        accept=".pdf"
                        style={{ display: "block", width: "100%", cursor: "pointer" }}
                        disabled={uploadingField === "contract"}
                        onChange={(e) => handleFileSelected("contract", e.target.files?.[0] ?? null)}
                      />
                      <p style={{ margin: ".4rem 0 0", fontSize: ".78rem" }}>
                        {uploadingField === "contract" ? "Uploading…" : contractDoc ? "✓ Uploaded" : "PDF only · max 5 MB"}
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <p style={{ fontSize: ".82rem", fontWeight: 600, marginBottom: ".4rem" }}>
                      Medical clearance (PDF) *
                    </p>
                    <div className="upload-box">
                      <input
                        type="file"
                        accept=".pdf"
                        style={{ display: "block", width: "100%", cursor: "pointer" }}
                        disabled={uploadingField === "medical"}
                        onChange={(e) => handleFileSelected("medical", e.target.files?.[0] ?? null)}
                      />
                      <p style={{ margin: ".4rem 0 0", fontSize: ".78rem" }}>
                        {uploadingField === "medical" ? "Uploading…" : medicalDoc ? "✓ Uploaded" : "PDF only · max 5 MB"}
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <p style={{ fontSize: ".82rem", fontWeight: 600, marginBottom: ".4rem" }}>
                      Insurance certificate (PDF) *
                    </p>
                    <div className="upload-box">
                      <input
                        type="file"
                        accept=".pdf"
                        style={{ display: "block", width: "100%", cursor: "pointer" }}
                        disabled={uploadingField === "insurance"}
                        onChange={(e) => handleFileSelected("insurance", e.target.files?.[0] ?? null)}
                      />
                      <p style={{ margin: ".4rem 0 0", fontSize: ".78rem" }}>
                        {uploadingField === "insurance" ? "Uploading…" : insuranceDoc ? "✓ Uploaded" : "PDF only · max 5 MB"}
                      </p>
                    </div>
                  </div>
                  {isForeign && (
                    <div className="col-md-6">
                      <p style={{ fontSize: ".82rem", fontWeight: 600, marginBottom: ".4rem" }}>
                        Foreign player registration fee *
                      </p>
                      <div
                        style={{
                          padding: ".75rem",
                          border: "1px solid var(--ffms-line)",
                          borderRadius: "var(--ffms-radius)",
                          background: "var(--ffms-white)",
                        }}
                      >
                        <label
                          style={{ display: "flex", alignItems: "center", gap: ".6rem", cursor: "pointer", fontSize: ".875rem", marginBottom: ".6rem" }}
                        >
                          <input
                            type="checkbox"
                            checked={feePaid}
                            onChange={(e) => setFeePaid(e.target.checked)}
                            style={{ width: "1.1rem", height: "1.1rem", flexShrink: 0 }}
                          />
                          I confirm the foreign player registration fee has been paid to FERWAFA.
                        </label>
                        <div className="form-field">
                          <label htmlFor="foreignFee">Fee amount (RWF) *</label>
                          <input
                            id="foreignFee"
                            type="number"
                            min={1}
                            value={foreignFee}
                            onChange={(e) => setForeignFee(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Compliance checklist */}
              <div className="staff-form-section">
                <p style={{ fontSize: ".82rem", fontWeight: 700, marginBottom: ".75rem", color: "var(--ffms-muted)", textTransform: "uppercase", letterSpacing: ".04em" }}>
                  Compliance summary
                </p>
                <ul className="check-list">
                  {[
                    { label: "Signed contract uploaded", ok: !!contractDoc },
                    { label: "Medical clearance uploaded", ok: !!medicalDoc },
                    { label: "Insurance certificate uploaded", ok: !!insuranceDoc },
                    ...(isForeign ? [{ label: "Foreign player fee confirmed", ok: feePaid && Number(foreignFee) > 0 }] : []),
                  ].map(({ label, ok }) => (
                    <li key={label} className="check-list__item">
                      <span className={`check-list__mark ${ok ? "check-list__mark--pass" : "check-list__mark--fail"}`}>
                        {ok ? <IconCheck size={10} /> : <IconX size={10} />}
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
              </div>

              {uploadError && (
                <p style={{ color: "var(--bs-danger)", fontSize: ".85rem", margin: "0 0 .75rem" }}>{uploadError}</p>
              )}
              {submitError && (
                <p style={{ color: "var(--bs-danger)", fontSize: ".85rem", margin: "0 0 .75rem" }}>{submitError}</p>
              )}

              <div className="staff-form-actions">
                <button
                  type="button"
                  className="btn-ffms btn-ffms-outline"
                  onClick={() => setStep(2)}
                  disabled={submitting}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="btn-ffms btn-ffms-green"
                  disabled={!step3Valid || submitting}
                >
                  {submitting ? "Submitting…" : "Submit to FERWAFA"}
                </button>
              </div>
            </div>
          </section>
        )}
      </form>
    </StaffShell>
  );
}
