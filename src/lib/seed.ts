import { Category, Transaction, Budget } from '../types/finance';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-salary', name: 'Salary & Wages', type: 'income', color: '#10B981', icon: 'Briefcase' },
  { id: 'cat-freelance', name: 'Freelance & Side Gig', type: 'income', color: '#34D399', icon: 'Laptop' },
  { id: 'cat-investments', name: 'Investments & Dividends', type: 'income', color: '#059669', icon: 'TrendingUp' },
  { id: 'cat-other-inc', name: 'Other Income', type: 'income', color: '#6EE7B7', icon: 'PlusCircle' },

  { id: 'cat-housing', name: 'Housing & Rent', type: 'expense', color: '#EF4444', icon: 'Home' },
  { id: 'cat-food', name: 'Food & Groceries', type: 'expense', color: '#F59E0B', icon: 'ShoppingCart' },
  { id: 'cat-transport', name: 'Transport & Fuel', type: 'expense', color: '#3B82F6', icon: 'Car' },
  { id: 'cat-utilities', name: 'Utilities & Bills', type: 'expense', color: '#8B5CF6', icon: 'Zap' },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', color: '#EC4899', icon: 'Film' },
  { id: 'cat-shopping', name: 'Shopping & Clothes', type: 'expense', color: '#6366F1', icon: 'ShoppingBag' },
  { id: 'cat-health', name: 'Health & Fitness', type: 'expense', color: '#14B8A6', icon: 'Heart' },
  { id: 'cat-other-exp', name: 'Miscellaneous', type: 'expense', color: '#64748B', icon: 'MoreHorizontal' },
];

export const DEFAULT_BUDGETS: Budget[] = [
  { categoryId: 'cat-housing', monthlyLimit: 1200 },
  { categoryId: 'cat-food', monthlyLimit: 500 },
  { categoryId: 'cat-transport', monthlyLimit: 250 },
  { categoryId: 'cat-utilities', monthlyLimit: 200 },
  { categoryId: 'cat-entertainment', monthlyLimit: 150 },
  { categoryId: 'cat-shopping', monthlyLimit: 200 },
  { categoryId: 'cat-health', monthlyLimit: 100 },
];

export const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Monthly Salary',
    amount: 3500,
    type: 'income',
    categoryId: 'cat-salary',
    date: new Date().toISOString().slice(0, 8) + '01',
    notes: 'Primary job monthly paycheck',
  },
  {
    id: 'tx-2',
    title: 'Apartment Rent',
    amount: 1150,
    type: 'expense',
    categoryId: 'cat-housing',
    date: new Date().toISOString().slice(0, 8) + '02',
    notes: 'Monthly rent payment',
  },
  {
    id: 'tx-3',
    title: 'Supermarket Groceries',
    amount: 120.50,
    type: 'expense',
    categoryId: 'cat-food',
    date: new Date().toISOString().slice(0, 8) + '04',
    notes: 'Weekly groceries from Trader Joes',
  },
  {
    id: 'tx-4',
    title: 'Gas Station Fuel',
    amount: 45.00,
    type: 'expense',
    categoryId: 'cat-transport',
    date: new Date().toISOString().slice(0, 8) + '05',
    notes: 'Full tank fill up',
  },
  {
    id: 'tx-5',
    title: 'Freelance Web Design',
    amount: 850,
    type: 'income',
    categoryId: 'cat-freelance',
    date: new Date().toISOString().slice(0, 8) + '10',
    notes: 'Landing page project milestone',
  },
  {
    id: 'tx-6',
    title: 'Electric & Internet Bills',
    amount: 145.20,
    type: 'expense',
    categoryId: 'cat-utilities',
    date: new Date().toISOString().slice(0, 8) + '12',
    notes: 'Monthly utility bundle',
  },
  {
    id: 'tx-7',
    title: 'Movie Night & Dinner',
    amount: 68.40,
    type: 'expense',
    categoryId: 'cat-entertainment',
    date: new Date().toISOString().slice(0, 8) + '15',
    notes: 'Cinema and casual dining',
  },
];
