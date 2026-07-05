import { useState, useEffect } from 'react';

export type Expense = {
  id: string;
  name: string;
  amount: number;
};

export function useBudget() {
  // v2 keys — bumped to clear any stale test data from previous sessions
  const SALARY_KEY = 'budget-tracker-v2-salary';
  const EXPENSES_KEY = 'budget-tracker-v2-expenses';

  const [salary, setSalary] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(SALARY_KEY);
      if (!saved) return 0;
      const parsed = parseFloat(saved);
      return isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const saved = localStorage.getItem(EXPENSES_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (e): e is Expense =>
          e &&
          typeof e.id === 'string' &&
          typeof e.name === 'string' &&
          typeof e.amount === 'number' &&
          isFinite(e.amount) &&
          e.amount > 0
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(SALARY_KEY, salary.toString());
  }, [salary]);

  useEffect(() => {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (name: string, amount: number) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      name,
      amount
    };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const removeExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = salary - totalExpenses;
  // Raw percentage (can exceed 100 when over budget)
  const spentPercentage = salary > 0 ? (totalExpenses / salary) * 100 : 0;
  // Clamped 0-100 for the visual bar width
  const spentPercentageClamped = Math.min(spentPercentage, 100);

  return {
    salary,
    setSalary,
    expenses,
    addExpense,
    removeExpense,
    totalExpenses,
    remaining,
    spentPercentage,
    spentPercentageClamped,
  };
}
