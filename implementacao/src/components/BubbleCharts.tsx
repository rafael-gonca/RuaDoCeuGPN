"use client";

import React from "react";

export interface MonthlyPoint {
  label: string;
  value: number;
}

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}

export function MonthlyLineChart({
  title,
  data,
  stroke = "#6D9BC3",
}: {
  title: string;
  data: MonthlyPoint[];
  stroke?: string;
}) {
  const width = 340;
  const height = 175;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const coords = data.map((d, i) => ({
    x: padL + i * stepX,
    y: padT + innerH - (d.value / maxVal) * innerH,
    ...d,
  }));

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : "";

  return (
    <div className="space-y-1.5">
      <p className="text-center text-xs font-medium text-[#3a4a63]">{title}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {[0, 0.5, 1].map((t) => {
          const y = padT + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#E4ECF7" strokeWidth="1" />
              <text x={padL - 5} y={y + 3} textAnchor="end" fontSize="9" fill="#6B7B93">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}
        {areaPath && <path d={areaPath} fill={stroke} fillOpacity="0.16" />}
        {linePath && <path d={linePath} fill="none" stroke={stroke} strokeWidth="2.2" />}
        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="3.2" fill="#ffffff" stroke={stroke} strokeWidth="2" />
            <text
              x={c.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="8.5"
              fill="#6B7B93"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function MonthlyBarChart({
  title,
  data,
  color = "#6D9BC3",
  valuePrefix = "",
}: {
  title: string;
  data: MonthlyPoint[];
  color?: string;
  valuePrefix?: string;
}) {
  const width = 340;
  const height = 175;
  const padL = 38;
  const padR = 12;
  const padT = 14;
  const padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const slot = innerW / Math.max(data.length, 1);
  const barW = Math.min(26, slot * 0.58);

  return (
    <div className="space-y-1.5">
      <p className="text-center text-xs font-medium text-[#3a4a63]">{title}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {[0, 0.5, 1].map((t) => {
          const y = padT + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#E4ECF7" strokeWidth="1" />
              <text x={padL - 5} y={y + 3} textAnchor="end" fontSize="9" fill="#6B7B93">
                {valuePrefix}
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / maxVal) * innerH;
          const x = padL + i * slot + (slot - barW) / 2;
          const y = padT + innerH - h;
          return (
            <g key={d.label}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(h, d.value > 0 ? 3 : 0)}
                fill={color}
                fillOpacity="0.22"
                stroke={color}
                strokeWidth="1.5"
                rx="2"
              />
              <text
                x={x + barW / 2}
                y={height - 10}
                textAnchor="middle"
                fontSize="8.5"
                fill="#6B7B93"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function CategoryPieChart({
  title,
  slices,
  totalLabel,
  totalDisplay,
}: {
  title: string;
  slices: PieSlice[];
  totalLabel: string;
  totalDisplay: string;
}) {
  const nonZero = slices.filter((s) => s.value > 0);
  const sum = nonZero.reduce((acc, s) => acc + s.value, 0);

  let cumulative = 0;
  const cx = 64;
  const cy = 64;
  const r = 52;

  const arcPath = (startFrac: number, endFrac: number) => {
    if (endFrac - startFrac >= 0.9999) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
    }
    const startAngle = startFrac * Math.PI * 2 - Math.PI / 2;
    const endAngle = endFrac * Math.PI * 2 - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endFrac - startFrac > 0.5 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-[#3a4a63]">{title}</p>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 128 128" className="w-32 h-32 shrink-0">
          {sum === 0 ? (
            <circle cx={cx} cy={cy} r={r} fill="#EAF1FC" />
          ) : (
            nonZero.map((slice) => {
              const start = cumulative;
              const frac = slice.value / sum;
              cumulative += frac;
              return (
                <path
                  key={slice.label}
                  d={arcPath(start, cumulative)}
                  fill={slice.color}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              );
            })
          )}
        </svg>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="text-center">
            <p className="text-xs font-medium text-[#3a4a63]">{totalLabel}</p>
            <p className="text-2xl font-extrabold text-[#1c2434] leading-tight">{totalDisplay}</p>
          </div>
          <div className="space-y-1">
            {nonZero.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-[#3a4a63] truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.label}
                </span>
                <span className="font-semibold text-[#091747] tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
