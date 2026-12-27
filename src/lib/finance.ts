import { Transaction, Budget, Category } from '../types/finance';

export function filterTransactionsByMonth(transactions: Transaction[], yearMonth: string): Transaction[] {
  // yearMonth format: 'YYYY-MM'
  return transactions.filter((tx) => tx.date.startsWith(yearMonth));
}

export function calculateTotalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
}

export function calculateTotalExpense(transactions: Transaction[]): number {
  return transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
}

export function calculateNetBalance(transactions: Transaction[]): number {
  return calculateTotalIncome(transactions) - calculateTotalExpense(transactions);
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  color: string;
  amount: number;
  percentage: number;
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  type: 'income' | 'expense'
): CategoryBreakdownItem[] {
  const filtered = transactions.filter((tx) => tx.type === type);
  const total = filtered.reduce((sum, tx) => sum + Number(tx.amount), 0);

  const categoryMap = new Map<string, number>();
  filtered.forEach((tx) => {
    const current = categoryMap.get(tx.categoryId) || 0;
    categoryMap.set(tx.categoryId, current + Number(tx.amount));
  });

  const result: CategoryBreakdownItem[] = [];
  categoryMap.forEach((amount, categoryId) => {
    const category = categories.find((c) => c.id === categoryId);
    result.push({
      categoryId,
      categoryName: category ? category.name : 'Uncategorized',
      color: category ? category.color : '#94A3B8',
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
    });
  });

  return result.sort((a, b) => b.amount - a.amount);
}

export interface BudgetProgressItem {
  categoryId: string;
  categoryName: string;
  color: string;
  limit: number;
  spent: number;
  percentage: number;
  isExceeded: boolean;
}

export function getBudgetProgress(
  transactions: Transaction[],
  budgets: Budget[],
  categories: Category[],
  yearMonth: string
): BudgetProgressItem[] {
  const monthlyTx = filterTransactionsByMonth(transactions, yearMonth);
  
  // Calculate expenses per category for the month
  const spentMap = new Map<string, number>();
  monthlyTx
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      const cur = spentMap.get(tx.categoryId) || 0;
      spentMap.set(tx.categoryId, cur + Number(tx.amount));
    });

  return budgets.map((b) => {
    const category = categories.find((c) => c.id === b.categoryId);
    const spent = spentMap.get(b.categoryId) || 0;
    const limit = b.monthlyLimit;
    const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;

    return {
      categoryId: b.categoryId,
      categoryName: category ? category.name : 'Unknown',
      color: category ? category.color : '#64748B',
      limit,
      spent,
      percentage,
      isExceeded: spent > limit,
    };
  });
}

export function exportTransactionsToCSV(transactions: Transaction[], categories: Category[]): string {
  const headers = ['ID', 'Date', 'Type', 'Category', 'Title', 'Amount', 'Notes'];
  const rows = transactions.map((tx) => {
    const cat = categories.find((c) => c.id === tx.categoryId);
    return [
      tx.id,
      tx.date,
      tx.type,
      `"${cat ? cat.name : 'Uncategorized'}"`,
      `"${tx.title.replace(/"/g, '""')}"`,
      tx.amount,
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ];
  });

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
