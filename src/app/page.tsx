'use client';

import { useState, useCallback } from 'react';
import { useExpenses, useFilteredExpenses, useExpenseStats } from '@/hooks/useExpenses';
import { Expense, ExpenseFormData, FilterState } from '@/types/expense';
import { exportToCSV } from '@/lib/utils';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Dashboard from '@/components/Dashboard';
import ImportModal from '@/components/ImportModal';

type Tab = 'dashboard' | 'expenses';

export default function Home() {
  const { expenses, loaded, addExpense, updateExpense, deleteExpense, importExpenses } = useExpenses();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: 'All',
    dateFrom: '',
    dateTo: '',
  });

  const filtered = useFilteredExpenses(expenses, filters);
  const stats = useExpenseStats(expenses);

  const handleSubmit = useCallback(
    (data: ExpenseFormData) => {
      if (editingExpense) {
        updateExpense(editingExpense.id, data);
        setEditingExpense(null);
      } else {
        addExpense(data);
      }
    },
    [editingExpense, addExpense, updateExpense]
  );

  const handleEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setTab('expenses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleMonthClick = useCallback((year: number, monthIndex: number) => {
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    setFilters({
      search: '',
      category: 'All',
      dateFrom: `${firstDay.getFullYear()}-${pad(firstDay.getMonth() + 1)}-${pad(firstDay.getDate())}`,
      dateTo: `${lastDay.getFullYear()}-${pad(lastDay.getMonth() + 1)}-${pad(lastDay.getDate())}`,
    });
    setTab('expenses');
  }, []);

  const handleCategoryClick = useCallback((category: string) => {
    setFilters({
      search: '',
      category: category as FilterState['category'],
      dateFrom: '',
      dateTo: '',
    });
    setTab('expenses');
  }, []);

  const handleExport = useCallback(() => {
    const data = filtered.map((e) => ({
      Date: e.date,
      Description: e.description,
      Category: e.category,
      Amount: e.amount,
    }));
    exportToCSV(data, `expenses-${new Date().toISOString().split('T')[0]}.csv`);
  }, [filtered]);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-gray-900 hidden sm:block">ExpenseTracker</h1>
            </div>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setTab('dashboard')}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                  tab === 'dashboard'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setTab('expenses')}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                  tab === 'expenses'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Expenses
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setImportOpen(true)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 active:bg-gray-300 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m4-8l-4-4m0 0L16 8m-4-4v12" />
                </svg>
                <span className="hidden sm:inline">Import</span>
              </button>
              <button
                onClick={handleExport}
                disabled={expenses.length === 0}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 active:bg-gray-300 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {tab === 'dashboard' ? (
          <div className="space-y-6">
            <Dashboard stats={stats} onMonthClick={handleMonthClick} onCategoryClick={handleCategoryClick} />
            {/* Recent expenses */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900">Recent Expenses</h3>
                <button
                  onClick={() => setTab('expenses')}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  View all
                </button>
              </div>
              {expenses.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-8">
                  No expenses yet. Add your first expense to get started.
                </p>
              ) : (
                <div className="space-y-3">
                  {expenses.slice(0, 5).map((e) => (
                    <div key={e.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{
                          { Food: '🍔', Transportation: '🚗', Entertainment: '🎬', Shopping: '🛍️', Bills: '📄', Other: '📦' }[e.category]
                        }</span>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{e.description}</p>
                          <p className="text-xs text-gray-400">{e.category}</p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">
                        ${e.amount.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <ExpenseForm
                onSubmit={handleSubmit}
                editingExpense={editingExpense}
                onCancelEdit={() => setEditingExpense(null)}
              />
            </div>
            <div className="lg:col-span-2">
              <ExpenseList
                expenses={filtered}
                filters={filters}
                onFiltersChange={setFilters}
                onEdit={handleEdit}
                onDelete={deleteExpense}
              />
            </div>
          </div>
        )}
      </main>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={importExpenses}
      />
    </div>
  );
}
