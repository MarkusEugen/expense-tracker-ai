'use client';

import { Expense, FilterState, CATEGORIES } from '@/types/expense';
import { formatCurrency, formatDate, getCategoryEmoji, getCategoryColor } from '@/lib/utils';

interface Props {
  expenses: Expense[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({
  expenses,
  filters,
  onFiltersChange,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      {/* Header & Filters */}
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Expenses</h2>
          <span className="text-xs sm:text-sm text-gray-500">{expenses.length} items</span>
        </div>

        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[auto_auto_auto_auto] gap-2">
            {/* Category Filter */}
            <select
              value={filters.category}
              onChange={(e) =>
                onFiltersChange({ ...filters, category: e.target.value as FilterState['category'] })
              }
              className="w-full sm:w-auto px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Date Filters */}
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onFiltersChange({ ...filters, dateFrom: e.target.value })}
              className="w-full sm:w-auto px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="From"
            />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => onFiltersChange({ ...filters, dateTo: e.target.value })}
              className="w-full sm:w-auto px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="To"
            />

            {(filters.search || filters.category !== 'All' || filters.dateFrom || filters.dateTo) && (
              <button
                onClick={() =>
                  onFiltersChange({ search: '', category: 'All', dateFrom: '', dateTo: '' })
                }
                className="w-full sm:w-auto px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
        {expenses.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500 text-sm">No expenses found</p>
          </div>
        ) : (
          expenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-3 sm:gap-4 px-3 py-3 sm:px-4 sm:py-4 hover:bg-gray-50 transition group"
            >
              {/* Category Icon */}
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-base sm:text-lg flex-shrink-0"
                style={{ backgroundColor: getCategoryColor(expense.category) + '15' }}
              >
                {getCategoryEmoji(expense.category)}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {expense.description}
                </p>
                <p className="text-xs text-gray-500">
                  {expense.category} &middot; {formatDate(expense.date)}
                </p>
              </div>

              {/* Amount */}
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-gray-900">
                  {formatCurrency(expense.amount)}
                </p>
              </div>

              {/* Actions - always visible on mobile, hover-reveal on desktop */}
              <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex-shrink-0">
                <button
                  onClick={() => onEdit(expense)}
                  className="p-1.5 text-gray-400 hover:text-indigo-600 active:text-indigo-600 hover:bg-indigo-50 active:bg-indigo-50 rounded-lg transition"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this expense?')) onDelete(expense.id);
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-600 active:text-red-600 hover:bg-red-50 active:bg-red-50 rounded-lg transition"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
