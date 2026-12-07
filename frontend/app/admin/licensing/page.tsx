"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { LicensesApi } from "@/lib/api/licenses";
import { ApiError } from "@/lib/api/client";
import { ClubLicense } from "@/types";
import { IconAlertTriangle, IconCheck, IconX } from "@/components/staff/icons";

function CheckBadge({ ok, labelYes, labelNo }: { ok: boolean; labelYes: string; labelNo: string }) {
  const label = ok ? labelYes : labelNo;
  return (
    <span
      className={`inline-flex w-6 h-6 flex-none items-center justify-center rounded-full text-white ${
        ok ? "bg-emerald-500" : "bg-red-500"
      }`}
      title={label}
      aria-label={label}
    >
      {ok ? <IconCheck size={13} /> : <IconX size={13} />}
    </span>
  );
}

function StatusPill({ status }: { status: ClubLicense["status"] }) {
  const styles: Record<ClubLicense["status"], string> = {
    Licensed: "bg-emerald-50 text-emerald-700",
    "Licensed with fine": "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-700",
    Pending: "bg-slate-100 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      <span className="w-1.5 h-1.5 flex-none rounded-full bg-current" />
      {status}
    </span>
  );
}

export default function LicensingPage() {
  const [licenses, setLicenses] = useState<ClubLicense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; club: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [fineTarget, setFineTarget] = useState<{ id: string; club: string } | null>(null);
  const [fineAmount, setFineAmount] = useState(500000);

  useEffect(() => {
    (async () => {
      try {
        setLicenses(await LicensesApi.list());
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load licenses.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleGrant = async (id: string) => {
    setActionError(null);
    try {
      const updated = await LicensesApi.decide(id, "Licensed");
      setLicenses((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not grant the license.");
    }
  };

  const openFineModal = (id: string, club: string) => {
    setFineTarget({ id, club });
    setFineAmount(500000);
  };

  const closeFineModal = () => setFineTarget(null);

  const confirmFine = async () => {
    if (!fineTarget || fineAmount <= 0) return;
    setActionError(null);
    try {
      const updated = await LicensesApi.decide(fineTarget.id, "Licensed with fine", fineAmount);
      setLicenses((prev) => prev.map((c) => (c.id === fineTarget.id ? updated : c)));
      closeFineModal();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not grant the license with a fine.");
    }
  };

  const openRejectModal = (id: string, club: string) => {
    setRejectTarget({ id, club });
    setRejectReason("");
  };

  const closeRejectModal = () => {
    setRejectTarget(null);
    setRejectReason("");
  };

  const confirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    setActionError(null);
    try {
      const updated = await LicensesApi.decide(rejectTarget.id, "Rejected", undefined, rejectReason.trim());
      setLicenses((prev) => prev.map((c) => (c.id === rejectTarget.id ? updated : c)));
      closeRejectModal();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not reject the application.");
    }
  };

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="Club licensing"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Club licensing</h2>
          <p>Review club infrastructure, financial guarantees, and annual league eligibility.</p>
        </div>
      </div>

      {actionError && (
        <div className="staff-card" style={{ padding: ".75rem 1rem", marginBottom: "1rem", color: "var(--bs-danger)", fontSize: ".875rem" }}>
          {actionError}
        </div>
      )}

      <section className="staff-card">
        {/* Instructions */}
        <div className="flex flex-wrap items-center gap-6 px-4 py-3 border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
          <span className="font-semibold text-slate-600 uppercase tracking-wide">How to review:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-emerald-300 text-emerald-600"><IconCheck size={13} /></span>
            Grant licence
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-amber-300 text-amber-500"><IconAlertTriangle size={13} /></span>
            Licence with fine
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-red-300 text-red-500"><IconX size={13} /></span>
            Reject application
          </span>
          <span className="ml-auto italic">Hover the check icons in the Checks column for details.</span>
        </div>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Club</th>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Season</th>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Submitted</th>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Checks</th>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Status</th>
              <th scope="col" className="bg-white border-y border-slate-200 py-3 px-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="bg-white border-y border-slate-200 py-6 px-4 text-center text-slate-400">
                  Loading licenses…
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={6} className="bg-white border-y border-slate-200 py-6 px-4 text-center text-red-500">
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && licenses.length === 0 && (
              <tr>
                <td colSpan={6} className="bg-white border-y border-slate-200 py-6 px-4 text-center text-slate-400">
                  No license applications yet.
                </td>
              </tr>
            )}
            {!loading && !error && licenses.map((lic) => {
              return (
                <tr key={lic.id} className="border-b border-slate-200">
                  <th scope="row" className="bg-white border-y border-slate-200 py-4 px-4 font-normal text-left">
                    <span className="font-semibold text-slate-800">{lic.club}</span>
                    {lic.fineRwf && (
                      <small className="block text-amber-600 font-mono text-xs mt-0.5">
                        Fine: {lic.fineRwf.toLocaleString()} RWF
                      </small>
                    )}
                  </th>
                  <td className="bg-white border-y border-slate-200 py-4 px-4 text-slate-700">{lic.season}</td>
                  <td className="bg-white border-y border-slate-200 py-4 px-4 text-slate-700">{lic.submitted}</td>
                  <td className="bg-white border-y border-slate-200 py-4 px-4">
                    <div className="flex items-center gap-2">
                      <CheckBadge ok={lic.hasGroundCert} labelYes="Ground cert verified" labelNo="Ground cert missing" />
                      <CheckBadge ok={lic.hasFinancials} labelYes="Financials verified" labelNo="Financials missing" />
                      <CheckBadge ok={lic.hasInsurance} labelYes="Insurance verified" labelNo="Insurance missing" />
                      <CheckBadge ok={lic.hasInspection} labelYes="Inspection passed" labelNo="Inspection failed" />
                    </div>
                  </td>
                  <td className="bg-white border-y border-slate-200 py-4 px-4">
                    <StatusPill status={lic.status} />
                  </td>
                  <td className="bg-white border-y border-slate-200 py-4 px-4">
                    {lic.status === "Pending" ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex w-8 h-8 items-center justify-center rounded-full border border-emerald-300 text-emerald-600 transition-colors hover:border-emerald-500 hover:bg-emerald-500 hover:text-white"
                          onClick={() => handleGrant(lic.id)}
                          title="License"
                          aria-label="License"
                        >
                          <IconCheck size={16} />
                        </button>
                        <button
                          type="button"
                          className="inline-flex w-8 h-8 items-center justify-center rounded-full border border-amber-300 text-amber-500 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-white"
                          onClick={() => openFineModal(lic.id, lic.club)}
                          title="License with fine"
                          aria-label="License with fine"
                        >
                          <IconAlertTriangle size={16} />
                        </button>
                        <button
                          type="button"
                          className="inline-flex w-8 h-8 items-center justify-center rounded-full border border-red-300 text-red-500 transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white"
                          onClick={() => openRejectModal(lic.id, lic.club)}
                          title="Reject"
                          aria-label="Reject"
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    ) : lic.status === "Rejected" && lic.rejectionReason ? (
                      <span className="text-xs text-slate-400" title={lic.rejectionReason}>
                        Rejected · {lic.rejectionReason}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Completed</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {fineTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeFineModal}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="fine-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="fine-modal-title" className="mb-1 text-base font-semibold text-slate-800">
              License {fineTarget.club} with a fine
            </h3>
            <p className="mb-3 text-sm text-slate-500">
              Set the fine amount for this season&apos;s license. The club will be notified by email.
            </p>
            <label htmlFor="fineAmount" className="mb-1 block text-xs font-medium text-slate-700">
              Fine amount (RWF)
            </label>
            <input
              id="fineAmount"
              type="number"
              min={1}
              step={1000}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
              value={fineAmount}
              onChange={(e) => setFineAmount(Number(e.target.value))}
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                onClick={closeFineModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={fineAmount <= 0}
                onClick={confirmFine}
              >
                License with fine
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeRejectModal}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reject-modal-title" className="mb-1 text-base font-semibold text-slate-800">
              Reject {rejectTarget.club}
            </h3>
            <p className="mb-3 text-sm text-slate-500">
              Enter a reason for this rejection. It will be shown to the club.
            </p>
            <textarea
              className="w-full resize-y rounded-md border border-slate-300 p-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Ground certificate expired"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                onClick={closeRejectModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={!rejectReason.trim()}
                onClick={confirmReject}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
