"use client";

import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, LabelList,
  AreaChart, Area, LineChart, Line, CartesianGrid,
} from "recharts";

const GREEN      = "#0B6E4F";
const GREEN_DEEP = "#063F2D";
const SUN        = "#FAD201";
const SKY        = "#00A1DE";
const RED        = "#B3261E";
const MUTED      = "#94a3b8";

/* ── Registrations by club bar chart ── */
interface RegBarProps { data: { club: string; count: number }[] }

export function RegistrationsBarChart({ data }: RegBarProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={24} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <XAxis dataKey="club" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "rgba(11,110,79,.06)" }}
          contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }}
        />
        <Bar dataKey="count" name="Pending" radius={[4, 4, 0, 0]}>
          <LabelList dataKey="count" position="top" style={{ fontSize: 10, fill: GREEN, fontWeight: 700 }} />
          {data.map((_, i) => (
            <Cell key={i} fill={GREEN} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ── License status donut ── */
interface DonutProps { licensed: number; pending: number; fine: number }

function CenterLabel({ viewBox, pct }: { viewBox?: { cx: number; cy: number }; pct: number }) {
  const { cx, cy } = viewBox ?? { cx: 0, cy: 0 };
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
      <tspan x={cx} dy="-4" fontSize={22} fontWeight={800} fill="#0B6E4F" fontFamily="Poppins, sans-serif">
        {pct}%
      </tspan>
      <tspan x={cx} dy={20} fontSize={10} fill="#94a3b8">
        licensed
      </tspan>
    </text>
  );
}

export function LicenseDonut({ licensed, pending, fine }: DonutProps) {
  const total = licensed + pending + fine;
  const pct = total > 0 ? Math.round((licensed / total) * 100) : 0;

  const data = [
    { name: "Licensed",  value: licensed, color: GREEN },
    { name: "Pending",   value: pending,  color: SUN   },
    { name: "With fine", value: fine,     color: RED   },
  ].filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={58}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
          labelLine={false}
          label={<CenterLabel pct={pct} />}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Legend
          iconType="circle"
          iconSize={7}
          formatter={(value) => <span style={{ fontSize: 11, color: "#475569" }}>{value}</span>}
        />
        <Tooltip contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* ── Weekly approvals trend sparkline ── */
const weekData = [
  { day: "Mon", approved: 2 },
  { day: "Tue", approved: 5 },
  { day: "Wed", approved: 3 },
  { day: "Thu", approved: 7 },
  { day: "Fri", approved: 4 },
  { day: "Sat", approved: 1 },
  { day: "Sun", approved: 6 },
];

export function ApprovalsTrend() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={weekData} barSize={20} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "rgba(11,110,79,.06)" }}
          contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }}
        />
        <Bar dataKey="approved" name="Approved" fill={GREEN} radius={[4, 4, 0, 0]}>
          <LabelList dataKey="approved" position="top" style={{ fontSize: 10, fill: GREEN, fontWeight: 700 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ── Goals per matchday area chart (league dashboard) ── */
const goalsPerMatchday = [
  { md: "MD1", goals: 8 },
  { md: "MD2", goals: 11 },
  { md: "MD3", goals: 7 },
  { md: "MD4", goals: 14 },
  { md: "MD5", goals: 9 },
  { md: "MD6", goals: 12 },
  { md: "MD7", goals: 10 },
  { md: "MD8", goals: 13 },
];

export function GoalsPerMatchdayChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={goalsPerMatchday} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="goalsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={GREEN} stopOpacity={0.18} />
            <stop offset="95%" stopColor={GREEN} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE3E0" vertical={false} />
        <XAxis dataKey="md" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }} />
        <Area type="monotone" dataKey="goals" name="Goals" stroke={GREEN} strokeWidth={2} fill="url(#goalsGrad)" dot={{ r: 3, fill: GREEN }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ── Season results donut (W/D/L) ── */
interface ResultsDonutProps { won: number; drawn: number; lost: number }

function ResultsCenterLabel({ viewBox, total }: { viewBox?: { cx: number; cy: number }; total: number }) {
  const { cx, cy } = viewBox ?? { cx: 0, cy: 0 };
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
      <tspan x={cx} dy="-4" fontSize={22} fontWeight={800} fill="#0B6E4F" fontFamily="Poppins, sans-serif">{total}</tspan>
      <tspan x={cx} dy={20} fontSize={10} fill="#94a3b8">matches</tspan>
    </text>
  );
}

export function SeasonResultsDonut({ won, drawn, lost }: ResultsDonutProps) {
  const total = won + drawn + lost;
  const data = [
    { name: "Won",   value: won,   color: GREEN },
    { name: "Drawn", value: drawn, color: MUTED },
    { name: "Lost",  value: lost,  color: RED   },
  ].filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="45%" innerRadius={58} outerRadius={80} paddingAngle={3} dataKey="value" labelLine={false} label={<ResultsCenterLabel total={total} />}>
          {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
        </Pie>
        <Legend iconType="circle" iconSize={7} formatter={(value) => <span style={{ fontSize: 11, color: "#475569" }}>{value}</span>} />
        <Tooltip contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* ── Points progression line chart (top 3 clubs) ── */
const pointsProgression = [
  { md: "MD1", MAR: 3,  APR: 0,  RAY: 1  },
  { md: "MD2", MAR: 6,  APR: 3,  RAY: 4  },
  { md: "MD3", MAR: 7,  APR: 6,  RAY: 5  },
  { md: "MD4", MAR: 10, APR: 9,  RAY: 8  },
  { md: "MD5", MAR: 11, APR: 12, RAY: 9  },
  { md: "MD6", MAR: 14, APR: 13, RAY: 12 },
  { md: "MD7", MAR: 15, APR: 13, RAY: 13 },
  { md: "MD8", MAR: 17, APR: 16, RAY: 15 },
];

export function PointsProgressionChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={pointsProgression} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#DDE3E0" vertical={false} />
        <XAxis dataKey="md" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ border: "1px solid #DDE3E0", borderRadius: 8, fontSize: 11 }} />
        <Legend iconType="circle" iconSize={7} formatter={(value) => <span style={{ fontSize: 11, color: "#475569" }}>{value}</span>} />
        <Line type="monotone" dataKey="MAR" name="Mariniers" stroke={GREEN}      strokeWidth={2} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="APR" name="APR FC"    stroke={SKY}        strokeWidth={2} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="RAY" name="Rayon"     stroke={SUN}        strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
