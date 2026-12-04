import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Crest } from "@/components/Crest";
import { demoLeagueSnapshot } from "@/lib/services/leagueSnapshotService";

export default function HomePage() {
  const s = demoLeagueSnapshot;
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
            <div id="standings" className="section__head">
              <h2>Standings</h2>
            </div>
            {relegationZoneSize > 0 && (
              <ul className="standings-legend">
                <li>
                  <span className="standings-legend__swatch standings-legend__swatch--top" />
                  Top {topZoneSize} · CAF qualification
                </li>
                <li>
                  <span className="standings-legend__swatch standings-legend__swatch--relegation" />
                  Bottom {relegationZoneSize} · Relegation risk
                </li>
              </ul>
            )}
            <div className="table-wrap" role="region" aria-labelledby="standings" tabIndex={0}>
              <table className="standings">
                <caption className="visually-hidden">
                  Rwanda Premier League {s.seasonName} standings, all {standings.length} clubs
                </caption>
                <thead>
                  <tr>
                    <th scope="col"><abbr title="Position">#</abbr></th>
                    <th scope="col" className="standings__club">Club</th>
                    <th scope="col"><abbr title="Played">P</abbr></th>
                    <th scope="col"><abbr title="Won">W</abbr></th>
                    <th scope="col"><abbr title="Drawn">D</abbr></th>
                    <th scope="col"><abbr title="Lost">L</abbr></th>
                    <th scope="col" className="hide-sm"><abbr title="Goals for">GF</abbr></th>
                    <th scope="col" className="hide-sm"><abbr title="Goals against">GA</abbr></th>
                    <th scope="col"><abbr title="Goal difference">GD</abbr></th>
                    <th scope="col"><abbr title="Points">Pts</abbr></th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row, i) => {
                    const isTopZone = i < topZoneSize;
                    const isRelegationZone = relegationZoneSize > 0 && i >= relegationStart;

                    return (
                      <React.Fragment key={row.club.shortCode}>
                        {topZoneSize > 0 && i === topZoneSize && (
                          <tr className="standings__divider">
                            <td colSpan={10}>Continental qualification</td>
                          </tr>
                        )}
                        {relegationZoneSize > 0 && i === relegationStart && i !== topZoneSize && (
                          <tr className="standings__divider standings__divider--relegation">
                            <td colSpan={10}>Relegation zone</td>
                          </tr>
                        )}
                        <tr
                          className={`${isTopZone ? "zone-top" : isRelegationZone ? "zone-relegation" : ""} ${
                            row.position === 1 ? "is-leader" : ""
                          }`.trim()}
                        >
                          <td>{row.position}</td>
                          <th scope="row" className="standings__club">
                            <span className="club-cell">
                              <Crest code={row.club.shortCode} />
                              {row.club.name}
                            </span>
                          </th>
                          <td>{row.played}</td>
                          <td>{row.won}</td>
                          <td>{row.drawn}</td>
                          <td>{row.lost}</td>
                          <td className="hide-sm">{row.goalsFor}</td>
                          <td className="hide-sm">{row.goalsAgainst}</td>
                          <td>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                          <td className="standings__pts">{row.points}</td>
                        </tr>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ROLES / HOW FFMS WORKS */}
        <section className="section" aria-labelledby="roles-title">
          <div className="container-ffms">
            <div className="roles-intro">
              <p className="results-head__eyebrow">How FFMS works</p>
              <h2 id="roles-title">One system for everyone who runs the season</h2>
              <p>
                Each role signs in and sees only its own work. A club can&apos;t approve its own transfer, and a referee
                can&apos;t edit the table.
              </p>
            </div>
            <ul className="roles" role="list">
              <li className="role role--green">
                <span className="role__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2 20 5v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <h3>FERWAFA</h3>
                <p>Licenses clubs, approves player registrations and transfers, and sets the league rules.</p>
              </li>
              <li className="role role--sky">
                <span className="role__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 4h10v3a5 5 0 0 1-10 0V4Z" />
                    <path d="M7 5H4v1a4 4 0 0 0 4 4" />
                    <path d="M17 5h3v1a4 4 0 0 1-4 4" />
                    <path d="M12 13v3" />
                    <path d="M9 20h6" />
                    <path d="M10 16h4l1 4H9l1-4Z" />
                  </svg>
                </span>
                <h3>Rwanda Premier League</h3>
                <p>Creates the season, schedules fixtures, assigns referees and publishes the table.</p>
              </li>
              <li className="role role--sun">
                <span className="role__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 3 5 6v4h2v10h10V10h2V6l-3-3-3 2-3-2Z" />
                  </svg>
                </span>
                <h3>Clubs</h3>
                <p>Register players, request transfers and loans, and name the squad for each match.</p>
              </li>
              <li className="role role--ink">
                <span className="role__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="3" width="12" height="17" rx="2" transform="rotate(8 12 12)" />
                  </svg>
                </span>
                <h3>Referees</h3>
                <p>Enter the score, goals and cards after the final whistle. The table updates itself.</p>
              </li>
            </ul>

            <div className="cta-banner">
              <div className="cta-banner__copy">
                <h3>Ready to run matchday?</h3>
                <p>Staff sign in to register players, approve transfers and publish results.</p>
              </div>
              <Link className="btn-ffms btn-ffms-primary" href="/account/login">
                Get started
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
