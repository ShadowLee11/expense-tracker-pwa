export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon?: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface Budget {
  categoryId: string;
  monthlyLimit: number;
}

export interface UserSettings {
  currency: string;
  monthlyIncomeGoal: number;
}
