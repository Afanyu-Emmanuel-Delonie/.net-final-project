import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Crest } from "@/components/Crest";
import { LeagueSnapshotService } from "@/lib/services/leagueSnapshotService";

export default async function HomePage() {
  const s = await LeagueSnapshotService.getCurrent();
  const standings = s.standings;
  const topZoneSize = Math.min(3, standings.length);
  const relegationZoneSize = standings.length > topZoneSize ? Math.min(3, standings.length - topZoneSize) : 0;
  const relegationStart = standings.length - relegationZoneSize;

  return (
    <div className="has-hero">
      <Header />
      <main id="main" tabIndex={-1}>
        {/* HERO */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__photo" aria-hidden="true" style={{ backgroundImage: "url('/image/hero-amahoro.jpg')" }} />
          <div className="hero__overlay" aria-hidden="true" />
          <div className="container-ffms hero__inner">
            <p className="hero__season">
              Rwanda Premier League {s.seasonName} · after matchday {s.matchdayPlayed}
            </p>
            <h1 id="hero-title">Every club and match, in one place.</h1>
            <p className="hero__lede">Fixtures, results and the table, updated every matchday.</p>
            <div className="hero__actions">
              <a className="btn-ffms btn-ffms-primary" href="#standings">
                See the standings
              </a>
              <Link className="btn-ffms btn-ffms-ghost" href="/account/login">
                Get started
              </Link>
            </div>
            <p className="hero__credit">Amahoro National Stadium, Kigali.</p>
          </div>
        </section>

        {/* RESULTS */}
        <section id="results" className="section section--white" aria-labelledby="results-title">
          <div className="container-ffms">
            <div className="results-head">
              <div>
                <p className="results-head__eyebrow">Rwanda Premier League {s.seasonName}</p>
                <h2 id="results-title">Matchday {s.matchdayPlayed} results</h2>
              </div>
            </div>

            {s.latestResults.length === 0 && <p className="text-muted">No results yet this season.</p>}
            <ul className="scoreboard" role="list">
              {s.latestResults.map((r, i) => {
                const dateObj = new Date(r.playedOn);
                const dateFormatted = dateObj.toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                });

                return (
                  <li key={i} className="scoreline">
                    <span className="visually-hidden">
                      {r.home.name} {r.homeGoals}, {r.away.name} {r.awayGoals}.
                    </span>
                    <div className="scoreline__team">
                      <Crest code={r.home.shortCode} size="sm" />
                      <span className="scoreline__name">{r.home.name}</span>
                    </div>
                    <div className="scoreline__score" aria-label={`${r.homeGoals} to ${r.awayGoals}`}>
                      <span>{r.homeGoals}</span>
                      <span className="scoreline__sep">–</span>
                      <span>{r.awayGoals}</span>
                    </div>
                    <div className="scoreline__team scoreline__team--away">
                      <span className="scoreline__name">{r.away.name}</span>
                      <Crest code={r.away.shortCode} size="sm" />
                    </div>
                    <div className="scoreline__meta">
                      <span className="scoreline__status">Full-time</span>
                      <span>
                        {dateFormatted} · {r.stadium}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* UPCOMING FIXTURES */}
        <section id="fixtures" className="section section--brand" aria-labelledby="fixtures-title">
          <div className="container-ffms">
            <div className="section__head section__head--on-brand">
              <h2 id="fixtures-title">Upcoming fixtures</h2>
              <a className="section__link section__link--on-brand" href="#fixtures">
                All fixtures
              </a>
            </div>
            {s.upcomingFixtures.length === 0 && <p className="text-white">No fixtures scheduled yet.</p>}
            <ol className="upcoming-grid" role="list">
              {s.upcomingFixtures.map((f, idx) => {
                const kickOffDate = new Date(f.kickOff);
                const dayName = kickOffDate.toLocaleDateString("en-GB", { weekday: "short" });
                const dayNum = kickOffDate.getDate();
                const monName = kickOffDate.toLocaleDateString("en-GB", { month: "short" });
                const timeString = kickOffDate.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                });

                return (
                  <li key={idx} className="upcoming-card">
                    <time className="upcoming-card__date" dateTime={f.kickOff}>
                      <span className="upcoming-card__day">{dayName}</span>
                      <span className="upcoming-card__num">{dayNum}</span>
                      <span className="upcoming-card__mon">{monName}</span>
                    </time>
                    <div className="upcoming-card__body">
                      <p className="upcoming-card__teams">
                        {f.home.name} <span className="upcoming-card__v">v</span> {f.away.name}
                      </p>
                      <p className="upcoming-card__meta">
                        {timeString} · {f.stadium}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* STANDINGS */}
        <section className="section section--white" aria-label="Standings">
          <div className="container-ffms">
            <div id="standings" className="st2-head">
              <div>
                <p className="results-head__eyebrow">Rwanda Premier League {s.seasonName}</p>
                <h2>Standings</h2>
              </div>
              <ul className="st2-legend">
                <li><span className="st2-legend__dot st2-legend__dot--caf" />CAF qualification</li>
                <li><span className="st2-legend__dot st2-legend__dot--rel" />Relegation</li>
              </ul>
            </div>

            <div className="st2-wrap">
              {/* column header */}
              <div className="st2-cols">
                <span className="st2-cols__pos">#</span>
                <span className="st2-cols__club">Club</span>
                <span><abbr title="Played">P</abbr></span>
                <span><abbr title="Won">W</abbr></span>
                <span><abbr title="Drawn">D</abbr></span>
                <span><abbr title="Lost">L</abbr></span>
                <span className="st2-hide-sm"><abbr title="Goals For">GF</abbr></span>
                <span className="st2-hide-sm"><abbr title="Goals Against">GA</abbr></span>
                <span><abbr title="Goal Difference">GD</abbr></span>
                <span className="st2-cols__pts"><abbr title="Points">Pts</abbr></span>
              </div>

              {standings.map((row, i) => {
                const isTop = i < topZoneSize;
                const isRel = relegationZoneSize > 0 && i >= relegationStart;
                const zoneClass = isTop ? "st2-row--caf" : isRel ? "st2-row--rel" : "";

                return (
                  <React.Fragment key={row.club.shortCode}>
                    {i === topZoneSize && (
                      <div className="st2-divider">Continental qualification zone above</div>
                    )}
                    {relegationZoneSize > 0 && i === relegationStart && i !== topZoneSize && (
                      <div className="st2-divider st2-divider--rel">Relegation zone below</div>
                    )}
                    <div className={`st2-row ${zoneClass} ${row.position === 1 ? "st2-row--leader" : ""}`}>
                      <span className="st2-row__pos">{row.position}</span>
                      <span className="st2-row__club">
                        <Crest code={row.club.shortCode} />
                        <span className="st2-row__name">{row.club.name}</span>
                        <span className="st2-row__code">{row.club.shortCode}</span>
                      </span>
                      <span>{row.played}</span>
                      <span>{row.won}</span>
                      <span>{row.drawn}</span>
                      <span>{row.lost}</span>
                      <span className="st2-hide-sm">{row.goalsFor}</span>
                      <span className="st2-hide-sm">{row.goalsAgainst}</span>
                      <span className={row.goalDifference > 0 ? "st2-gd--pos" : row.goalDifference < 0 ? "st2-gd--neg" : ""}>
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </span>
                      <span className="st2-row__pts">{row.points}</span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW FFMS WORKS */}
        <section className="py-20 bg-white" aria-labelledby="roles-title">
          <div className="container-ffms">

            {/* intro */}
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="inline-block mb-3 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-widest">
                How it works
              </span>
              <h2 id="roles-title" className="text-3xl  font-extrabold text-slate-900 leading-tight mb-3">
                Whole season managed in one place
              </h2>
              <p className="text-slate-500 text-base leading-relaxed">
                Each role sees only its own work. A club can&apos;t approve its own transfer. A referee can&apos;t edit the table.
              </p>
            </div>

            {/* role cards */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8" role="list">

              <li className="relative flex flex-col gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200 hover:-translate-y-1 hover:shadow-lg transition-all duration-150">
                <span className="absolute top-4 right-5 text-4xl font-extrabold text-slate-200 leading-none select-none">01</span>
                <span className="grid place-items-center w-11 h-11 rounded-lg bg-green-100 text-green-700">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2 20 5v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <h3 className="font-bold text-slate-900 text-base">FERWAFA</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Licenses clubs, approves registrations &amp; transfers, sets the rules.</p>
              </li>

              <li className="relative flex flex-col gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200 hover:-translate-y-1 hover:shadow-lg transition-all duration-150">
                <span className="absolute top-4 right-5 text-4xl font-extrabold text-slate-200 leading-none select-none">02</span>
                <span className="grid place-items-center w-11 h-11 rounded-lg bg-sky-100 text-sky-700">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 4h10v3a5 5 0 0 1-10 0V4Z" />
                    <path d="M7 5H4v1a4 4 0 0 0 4 4" />
                    <path d="M17 5h3v1a4 4 0 0 1-4 4" />
                    <path d="M12 13v3" /><path d="M9 20h6" />
                    <path d="M10 16h4l1 4H9l1-4Z" />
                  </svg>
                </span>
                <h3 className="font-bold text-slate-900 text-base">League</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Creates the season, schedules fixtures, assigns referees, publishes the table.</p>
              </li>

              <li className="relative flex flex-col gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200 hover:-translate-y-1 hover:shadow-lg transition-all duration-150">
                <span className="absolute top-4 right-5 text-4xl font-extrabold text-slate-200 leading-none select-none">03</span>
                <span className="grid place-items-center w-11 h-11 rounded-lg bg-yellow-100 text-yellow-700">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 3 5 6v4h2v10h10V10h2V6l-3-3-3 2-3-2Z" />
                  </svg>
                </span>
                <h3 className="font-bold text-slate-900 text-base">Clubs</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Register players, request transfers &amp; loans, name the squad for each match.</p>
              </li>

              <li className="relative flex flex-col gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200 hover:-translate-y-1 hover:shadow-lg transition-all duration-150">
                <span className="absolute top-4 right-5 text-4xl font-extrabold text-slate-200 leading-none select-none">04</span>
                <span className="grid place-items-center w-11 h-11 rounded-lg bg-slate-200 text-slate-700">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="3" width="12" height="17" rx="2" transform="rotate(8 12 12)" />
                  </svg>
                </span>
                <h3 className="font-bold text-slate-900 text-base">Referees</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Enter score, goals &amp; cards after the final whistle. Table updates itself.</p>
              </li>

            </ul>

            {/* CTA strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-8 rounded-xl bg-gradient-to-r from-[#063F2D] to-[#0B6E4F]">
              <div>
                <h3 className="text-white font-bold text-xl mb-1">Ready to run matchday?</h3>
                <p className="text-white/60 text-sm">Sign in to register players, approve transfers and publish results.</p>
              </div>
              <Link className="btn-ffms btn-ffms-primary" href="/account/login">Get started</Link>
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
