import React from "react";
import Link from "next/link";
import { MatchRecord } from "@/types";
import { ClubBrand } from "@/lib/brand";
import { Crest } from "@/components/Crest";

export function MatchRow({ match: m }: { match: MatchRecord }) {
  const getStatusClass = (status: MatchRecord["status"]) => {
    switch (status) {
      case "Scheduled":
        return "staff-status--scheduled";
      case "In play":
        return "staff-status--inplay";
      case "Finished":
        return "staff-status--approved";
      case "Result pending":
        return "staff-status--completed";
      case "Postponed":
        return "staff-status--rejected";
      default:
        return "staff-status--pending";
    }
  };

  const homeName = ClubBrand.nameFor(m.homeCode);
  const awayName = ClubBrand.nameFor(m.awayCode);

  return (
    <Link href={`/league/match/${m.id}`} className="match-row">
      <div className="match-row__team">
        <Crest code={m.homeCode} size="sm" />
        <span className="match-row__name">{homeName}</span>
      </div>
      <div className="match-row__score">{m.score ?? "v"}</div>
      <div className="match-row__team match-row__team--away">
        <span className="match-row__name">{awayName}</span>
        <Crest code={m.awayCode} size="sm" />
      </div>
      <div className="match-row__meta">
        <span className={`staff-status ${getStatusClass(m.status)}`}>{m.status}</span>
        <span className="match-row__when">
          {m.displayTime}
          {m.referee ? ` · ${m.referee}` : ""}
        </span>
        <span className="match-row__squads">
          <span className={`staff-status ${m.squadHome ? "staff-status--approved" : "staff-status--rejected"}`}>
            {homeName.split(" ")[0]} {m.squadHome ? "squad in" : "squad missing"}
          </span>
          <span className={`staff-status ${m.squadAway ? "staff-status--approved" : "staff-status--rejected"}`}>
            {awayName.split(" ")[0]} {m.squadAway ? "squad in" : "squad missing"}
          </span>
        </span>
      </div>
      {m.status === "Postponed" && m.postponeReason && (
        <div className="match-row__postponed">Postponed: {m.postponeReason}</div>
      )}
    </Link>
  );
}
