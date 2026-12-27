import { describe, it, expect } from 'vitest';
import {
  calculateTotalIncome,
  calculateTotalExpense,
  calculateNetBalance,
  filterTransactionsByMonth,
  getCategoryBreakdown,
  getBudgetProgress,
} from '../finance';
import { Transaction, Category, Budget } from '../../types/finance';

const mockCategories: Category[] = [
  { id: 'inc-1', name: 'Salary', type: 'income', color: '#10B981' },
  { id: 'exp-1', name: 'Food', type: 'expense', color: '#F59E0B' },
  { id: 'exp-2', name: 'Rent', type: 'expense', color: '#EF4444' },
];

const mockTransactions: Transaction[] = [
  { id: '1', title: 'Job', amount: 2000, type: 'income', categoryId: 'inc-1', date: '2026-06-10' },
  { id: '2', title: 'Groceries', amount: 150, type: 'expense', categoryId: 'exp-1', date: '2026-06-12' },
  { id: '3', title: 'Apartment', amount: 800, type: 'expense', categoryId: 'exp-2', date: '2026-06-01' },
  { id: '4', title: 'Old Food', amount: 50, type: 'expense', categoryId: 'exp-1', date: '2026-05-15' },
];

const mockBudgets: Budget[] = [
  { categoryId: 'exp-1', monthlyLimit: 200 },
  { categoryId: 'exp-2', monthlyLimit: 750 },
];

describe('Finance Calculation Helpers', () => {
  it('calculates total income correctly', () => {
    const total = calculateTotalIncome(mockTransactions);
    expect(total).toBe(2000);
  });

  it('calculates total expense correctly', () => {
    const total = calculateTotalExpense(mockTransactions);
    expect(total).toBe(1000);
  });

  it('calculates net balance correctly', () => {
    const balance = calculateNetBalance(mockTransactions);
    expect(balance).toBe(1000);
  });

  it('filters transactions by month correctly', () => {
    const juneTx = filterTransactionsByMonth(mockTransactions, '2026-06');
    expect(juneTx.length).toBe(3);
    expect(juneTx.every((tx) => tx.date.startsWith('2026-06'))).toBe(true);
  });

  it('computes category breakdown correctly', () => {
    const breakdown = getCategoryBreakdown(mockTransactions, mockCategories, 'expense');
    expect(breakdown.length).toBe(2);
    // Rent is 800 (80%), Food is 200 (20%) in total expenses
    const rentItem = breakdown.find((b) => b.categoryId === 'exp-2');
    expect(rentItem?.amount).toBe(800);
    expect(rentItem?.percentage).toBe(80);
  });

  it('computes budget progress correctly including over-budget states', () => {
    const progress = getBudgetProgress(mockTransactions, mockBudgets, mockCategories, '2026-06');
    
    const foodBudget = progress.find((p) => p.categoryId === 'exp-1');
    expect(foodBudget?.spent).toBe(150);
    expect(foodBudget?.limit).toBe(200);
    expect(foodBudget?.isExceeded).toBe(false);

    const rentBudget = progress.find((p) => p.categoryId === 'exp-2');
    expect(rentBudget?.spent).toBe(800);
    expect(rentBudget?.limit).toBe(750);
    expect(rentBudget?.isExceeded).toBe(true);
  });
});
