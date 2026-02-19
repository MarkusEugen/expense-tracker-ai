'use client';

import { useState, useRef, useCallback } from 'react';
import { importCSV, ImportedExpense } from '@/lib/csvImport';
import { ExpenseFormData, CATEGORIES, Category } from '@/types/expense';
import { formatCurrency, getCategoryEmoji } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  onImport: (expenses: ExpenseFormData[]) => void;
}

export default function ImportModal({ open, onClose, onImport }: Props) {
  const [expenses, setExpenses] = useState<ImportedExpense[]>([]);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'upload' | 'review'>('upload');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = importCSV(text);
        if (parsed.length === 0) {
          setError('No expenses found in file. Make sure it contains transactions with negative amounts.');
          return;
        }
        setExpenses(parsed);
        setStep('review');
      } catch {
        setError('Failed to parse CSV file. Please check the format.');
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith('.csv')) handleFile(file);
      else setError('Please drop a CSV file.');
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const toggleSelect = (idx: number) => {
    setExpenses((prev) =>
      prev.map((exp, i) => (i === idx ? { ...exp, selected: !exp.selected } : exp))
    );
  };

  const toggleAll = () => {
    const allSelected = expenses.every((e) => e.selected);
    setExpenses((prev) => prev.map((e) => ({ ...e, selected: !allSelected })));
  };

  const changeCategory = (idx: number, category: Category) => {
    setExpenses((prev) =>
      prev.map((exp, i) => (i === idx ? { ...exp, category } : exp))
    );
  };

  const handleImport = () => {
    const selected = expenses.filter((e) => e.selected);
    const formData: ExpenseFormData[] = selected.map((e) => ({
      amount: e.amount.toString(),
      category: e.category,
      description: e.description,
      date: e.date,
    }));
    onImport(formData);
    handleClose();
  };

  const handleClose = () => {
    setExpenses([]);
    setError('');
    setStep('upload');
    if (fileRef.current) fileRef.current.value = '';
    onClose();
  };

  const selectedCount = expenses.filter((e) => e.selected).length;
  const selectedTotal = expenses
    .filter((e) => e.selected)
    .reduce((sum, e) => sum + e.amount, 0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleClose} />

      {/* Modal */}
      <div className="relative bg-white w-full sm:max-w-2xl sm:rounded-2xl rounded-t-2xl shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">Import CSV</h2>
            {step === 'review' && (
              <p className="text-xs text-gray-500 mt-0.5">
                {selectedCount} of {expenses.length} selected &middot;{' '}
                {formatCurrency(selectedTotal)}
              </p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {step === 'upload' ? (
            <div className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-gray-200 rounded-2xl p-8 sm:p-12 text-center hover:border-indigo-300 hover:bg-indigo-50/50 transition cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <div className="text-4xl mb-3">📄</div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Drop your CSV file here or click to browse
                </p>
                <p className="text-xs text-gray-400">
                  Supports bank export CSV files with date, description, and amount columns
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  onChange={handleInputChange}
                  className="hidden"
                />
              </div>
              {error && (
                <div className="bg-red-50 text-red-600 text-sm rounded-xl p-3">{error}</div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {/* Select all */}
              <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl mb-3">
                <input
                  type="checkbox"
                  checked={expenses.every((e) => e.selected)}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-gray-600">Select all</span>
                <button
                  onClick={() => {
                    setStep('upload');
                    setExpenses([]);
                  }}
                  className="ml-auto text-xs text-gray-500 hover:text-gray-700"
                >
                  Choose different file
                </button>
              </div>

              {/* Expense rows */}
              {expenses.map((exp, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 px-3 py-2.5 rounded-xl transition ${
                    exp.selected ? 'bg-white border border-gray-100' : 'bg-gray-50/50 opacity-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={exp.selected}
                    onChange={() => toggleSelect(idx)}
                    className="w-4 h-4 mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {exp.description}
                    </p>
                    <p className="text-xs text-gray-400">{exp.date}</p>
                  </div>
                  <select
                    value={exp.category}
                    onChange={(e) => changeCategory(idx, e.target.value as Category)}
                    className="text-xs px-2 py-1 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-shrink-0"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {getCategoryEmoji(c)} {c}
                      </option>
                    ))}
                  </select>
                  <span className="text-sm font-semibold text-gray-900 flex-shrink-0 w-20 text-right">
                    {formatCurrency(exp.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'review' && (
          <div className="border-t border-gray-100 p-4 sm:p-5 flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={selectedCount === 0}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition disabled:opacity-40"
            >
              Import {selectedCount} expense{selectedCount !== 1 ? 's' : ''}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
