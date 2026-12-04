"use client";

import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, LabelList,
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
