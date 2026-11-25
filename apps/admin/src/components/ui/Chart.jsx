'use client';

import React from 'react';
import { formatINR } from '../../lib/formatters';

export function AreaRevenueChart({
  data = [
    { label: 'Mon', value: 84200 },
    { label: 'Tue', value: 92400 },
    { label: 'Wed', value: 110500 },
    { label: 'Thu', value: 98700 },
    { label: 'Fri', value: 145200 },
    { label: 'Sat', value: 184000 },
    { label: 'Sun', value: 215000 },
  ],
  height = 220,
}) {
  const maxVal = Math.max(...data.map((d) => d.value)) * 1.15;
  const minVal = 0;
  const width = 600;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 40) + 20;
    const y = height - 30 - ((d.value - minVal) / (maxVal - minVal)) * (height - 60);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    // smooth curve
    const prev = points[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - 25} L ${points[0].x} ${
    height - 25
  } Z`;

  return (
    <div className="w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height }}
      >
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0056c3" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0056c3" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0.25, 0.5, 0.75, 1].map((pct, idx) => {
          const y = height - 25 - pct * (height - 55);
          return (
            <line
              key={idx}
              x1="20"
              y1={y}
              x2={width - 20}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Gradient Area Fill */}
        <path d={areaD} fill="url(#areaGradient)" />

        {/* Primary Line */}
        <path d={pathD} fill="none" stroke="#0056c3" strokeWidth="3" strokeLinecap="round" />

        {/* Data points */}
        {points.map((pt, i) => (
          <g key={i} className="group cursor-pointer">
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4.5"
              fill="#ffffff"
              stroke="#0056c3"
              strokeWidth="2.5"
              className="transition-transform group-hover:scale-150"
            />
            {/* Value Label */}
            <text
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              className="text-[10px] font-bold fill-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              {formatINR(pt.value)}
            </text>
            {/* X-axis Label */}
            <text
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
              className="text-[11px] font-medium fill-slate-400"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BarCategoryChart({
  data = [
    { label: 'Ethnic Wear', value: 420, color: 'bg-primary-600' },
    { label: 'Electronics', value: 380, color: 'bg-amber-500' },
    { label: 'Kitchenware', value: 240, color: 'bg-emerald-600' },
    { label: 'Beauty Care', value: 160, color: 'bg-purple-600' },
    { label: 'Dry Fruits', value: 110, color: 'bg-indigo-600' },
  ],
}) {
  const maxVal = Math.max(...data.map((d) => d.value));

  return (
    <div className="space-y-3.5">
      {data.map((item) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value} Orders</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${item.color} transition-all duration-500`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
