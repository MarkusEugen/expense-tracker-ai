'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, ExpenseFormData, FilterState, Category } from '@/types/expense';

const STORAGE_KEY = 'expense-tracker-data';

function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveExpenses(expenses);
  }, [expenses, loaded]);

  const addExpense = useCallback((formData: ExpenseFormData) => {
    const expense: Expense = {
      id: uuidv4(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description.trim(),
      date: formData.date,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev]);
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, formData: ExpenseFormData) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              amount: parseFloat(formData.amount),
              category: formData.category,
              description: formData.description.trim(),
              date: formData.date,
            }
          : e
      )
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const importExpenses = useCallback((items: ExpenseFormData[]) => {
    const newExpenses: Expense[] = items.map((formData) => ({
      id: uuidv4(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      description: formData.description.trim(),
      date: formData.date,
      createdAt: new Date().toISOString(),
    }));
    setExpenses((prev) => [...newExpenses, ...prev]);
  }, []);

  return { expenses, loaded, addExpense, updateExpense, deleteExpense, importExpenses };
}

export function useFilteredExpenses(expenses: Expense[], filters: FilterState) {
  return useMemo(() => {
    return expenses.filter((e) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !e.description.toLowerCase().includes(q) &&
          !e.category.toLowerCase().includes(q)
        )
          return false;
      }
      if (filters.category !== 'All' && e.category !== filters.category) return false;
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      return true;
    });
  }, [expenses, filters]);
}

export function useExpenseStats(expenses: Expense[]) {
  return useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const monthlyExpenses = expenses.filter((e) => {
      const d = new Date(e.date + 'T00:00:00');
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryTotals: Record<string, number> = {};
    expenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });

    const topCategory = Object.entries(categoryTotals).sort(
      ([, a], [, b]) => b - a
    )[0];

    const dailySpending: Record<string, number> = {};
    monthlyExpenses.forEach((e) => {
      dailySpending[e.date] = (dailySpending[e.date] || 0) + e.amount;
    });

    const avgDaily =
      Object.keys(dailySpending).length > 0
        ? monthlyTotal / Object.keys(dailySpending).length
        : 0;

    // Monthly totals for chart (last 6 months)
    const monthlyTrend: { month: string; total: number; year: number; monthIndex: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const mTotal = expenses
        .filter((e) => {
          const ed = new Date(e.date + 'T00:00:00');
          return ed.getMonth() === m && ed.getFullYear() === y;
        })
        .reduce((sum, e) => sum + e.amount, 0);
      monthlyTrend.push({ month: label, total: mTotal, year: y, monthIndex: m });
    }

    // Category breakdown for pie chart
    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      total,
      monthlyTotal,
      topCategory: topCategory ? (topCategory[0] as Category) : null,
      topCategoryAmount: topCategory ? topCategory[1] : 0,
      avgDaily,
      count: expenses.length,
      monthlyCount: monthlyExpenses.length,
      monthlyTrend,
      categoryBreakdown,
      categoryTotals,
    };
  }, [expenses]);
}
