'use client';

import { useState } from 'react';
import { formatCurrency, getCategoryColor, getCategoryEmoji } from '@/lib/utils';
import { Category } from '@/types/expense';

interface Stats {
  total: number;
  monthlyTotal: number;
  topCategory: Category | null;
  topCategoryAmount: number;
  avgDaily: number;
  count: number;
  monthlyCount: number;
  monthlyTrend: { month: string; total: number; year: number; monthIndex: number }[];
  categoryBreakdown: { name: string; value: number }[];
  categoryTotals: Record<string, number>;
}

interface Props {
  stats: Stats;
  onMonthClick: (year: number, monthIndex: number) => void;
  onCategoryClick: (category: string) => void;
}

export default function Dashboard({ stats, onMonthClick, onCategoryClick }: Props) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const displayedTrend = selectedMonth !== null
    ? [stats.monthlyTrend[selectedMonth]]
    : stats.monthlyTrend;

  const maxTrend = Math.max(...displayedTrend.map((m) => m.total), 1);

  const handleMonthClick = (idx: number) => {
    if (selectedMonth === idx) {
      // Deselect
      setSelectedMonth(null);
    } else {
      setSelectedMonth(idx);
      const m = stats.monthlyTrend[idx];
      onMonthClick(m.year, m.monthIndex);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SummaryCard
          label="Total Spent"
          value={formatCurrency(stats.total)}
          sub={`${stats.count} expenses`}
          color="bg-indigo-50 text-indigo-600"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <SummaryCard
          label="This Month"
          value={formatCurrency(stats.monthlyTotal)}
          sub={`${stats.monthlyCount} expenses`}
          color="bg-emerald-50 text-emerald-600"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <SummaryCard
          label="Daily Average"
          value={formatCurrency(stats.avgDaily)}
          sub="this month"
          color="bg-amber-50 text-amber-600"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <SummaryCard
          label="Top Category"
          value={stats.topCategory ? `${getCategoryEmoji(stats.topCategory)} ${stats.topCategory}` : 'N/A'}
          sub={stats.topCategory ? formatCurrency(stats.topCategoryAmount) : 'No data'}
          color="bg-purple-50 text-purple-600"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          }
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend Bar Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Monthly Spending</h3>
            {selectedMonth !== null && (
              <button
                onClick={() => setSelectedMonth(null)}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Show all
              </button>
            )}
          </div>
          {stats.monthlyTrend.every((m) => m.total === 0) ? (
            <div className="h-40 sm:h-48 flex items-center justify-center text-gray-400 text-sm">
              No data yet
            </div>
          ) : (
            <div className="flex items-end gap-1.5 sm:gap-3 h-40 sm:h-48">
              {stats.monthlyTrend.map((m, idx) => {
                const isSelected = selectedMonth === idx;
                const isDimmed = selectedMonth !== null && !isSelected;
                return (
                  <button
                    key={m.month}
                    onClick={() => handleMonthClick(idx)}
                    className={`flex-1 flex flex-col items-center gap-1 transition-opacity ${
                      isDimmed ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <span className="text-[10px] sm:text-xs text-gray-500 font-medium truncate max-w-full">
                      {m.total > 0 ? `$${Math.round(m.total)}` : ''}
                    </span>
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 min-h-[4px] ${
                        isSelected ? 'bg-indigo-600' : 'bg-indigo-400 hover:bg-indigo-500'
                      }`}
                      style={{
                        height: `${Math.max((m.total / maxTrend) * 120, 4)}px`,
                        opacity: m.total === 0 ? 0.2 : 1,
                      }}
                    />
                    <span className={`text-[10px] sm:text-xs ${
                      isSelected ? 'text-indigo-600 font-semibold' : 'text-gray-400'
                    }`}>
                      {m.month}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Category Breakdown</h3>
          {stats.categoryBreakdown.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              No data yet
            </div>
          ) : (
            <div className="space-y-3">
              {stats.categoryBreakdown.map((cat) => {
                const pct = stats.total > 0 ? (cat.value / stats.total) * 100 : 0;
                return (
                  <button
                    key={cat.name}
                    onClick={() => onCategoryClick(cat.name)}
                    className="w-full text-left group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700 flex items-center gap-2 group-hover:text-indigo-600 transition">
                        <span>{getCategoryEmoji(cat.name)}</span>
                        {cat.name}
                        <svg className="w-3 h-3 text-gray-300 group-hover:text-indigo-400 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(cat.value)}{' '}
                        <span className="text-gray-400 font-normal">({pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: getCategoryColor(cat.name),
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  color,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-4">
      <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center mb-2 sm:mb-3 ${color}`}>
        {icon}
      </div>
      <p className="text-[11px] sm:text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="text-base sm:text-lg font-bold text-gray-900 truncate">{value}</p>
      <p className="text-[11px] sm:text-xs text-gray-400">{sub}</p>
    </div>
  );
}
