'use client';

import { useState, useEffect } from 'react';
import { ExpenseFormData, Category, CATEGORIES, Expense } from '@/types/expense';
import { getTodayISO, getCategoryEmoji } from '@/lib/utils';

interface Props {
  onSubmit: (data: ExpenseFormData) => void;
  editingExpense?: Expense | null;
  onCancelEdit?: () => void;
}

const initialForm: ExpenseFormData = {
  amount: '',
  category: 'Food',
  description: '',
  date: getTodayISO(),
};

export default function ExpenseForm({ onSubmit, editingExpense, onCancelEdit }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ExpenseFormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setForm({
        amount: editingExpense.amount.toString(),
        category: editingExpense.category,
        description: editingExpense.description,
        date: editingExpense.date,
      });
      setErrors({});
    }
  }, [editingExpense]);

  function validate(data: ExpenseFormData): boolean {
    const errs: Partial<Record<keyof ExpenseFormData, string>> = {};
    const amt = parseFloat(data.amount);
    if (!data.amount || isNaN(amt) || amt <= 0) {
      errs.amount = 'Enter a valid amount greater than 0';
    }
    if (amt > 999999.99) {
      errs.amount = 'Amount cannot exceed $999,999.99';
    }
    if (!data.description.trim()) {
      errs.description = 'Description is required';
    }
    if (data.description.trim().length > 200) {
      errs.description = 'Description must be under 200 characters';
    }
    if (!data.date) {
      errs.date = 'Date is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate(form)) return;
    onSubmit(form);
    if (!editingExpense) {
      setForm({ ...initialForm, date: getTodayISO() });
    }
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  }

  function handleCancel() {
    setForm({ ...initialForm, date: getTodayISO() });
    setErrors({});
    onCancelEdit?.();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        {editingExpense ? 'Edit Expense' : 'Add Expense'}
      </h2>

      <div className="space-y-4">
        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className={`w-full pl-7 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition ${
                errors.amount ? 'border-red-300 bg-red-50' : 'border-gray-200'
              }`}
            />
          </div>
          {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setForm({ ...form, category: cat as Category })}
                className={`flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl text-xs font-medium transition ${
                  form.category === cat
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 active:bg-gray-100'
                }`}
              >
                <span>{getCategoryEmoji(cat)}</span>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <input
            id="description"
            type="text"
            placeholder="What did you spend on?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition ${
              errors.description ? 'border-red-300 bg-red-50' : 'border-gray-200'
            }`}
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">{errors.description}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition ${
              errors.date ? 'border-red-300 bg-red-50' : 'border-gray-200'
            }`}
          />
          {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
        </div>

        {/* Buttons */}
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 text-white py-3 sm:py-2.5 px-4 rounded-xl text-sm font-medium hover:bg-indigo-700 active:bg-indigo-800 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {submitted && !editingExpense ? '✓ Added!' : editingExpense ? 'Update' : 'Add Expense'}
          </button>
          {editingExpense && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
