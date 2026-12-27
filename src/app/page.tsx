'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Transaction, Category, Budget, TransactionType 
} from '@/types/finance';
import { 
  DEFAULT_CATEGORIES, DEFAULT_BUDGETS, DEMO_TRANSACTIONS 
} from '@/lib/seed';
import { 
  calculateTotalIncome, calculateTotalExpense, calculateNetBalance, 
  filterTransactionsByMonth, getCategoryBreakdown, getBudgetProgress, 
  exportTransactionsToCSV 
} from '@/lib/finance';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  Wallet, TrendingUp, TrendingDown, DollarSign, PlusCircle, 
  Calendar, Download, Trash2, Edit3, Settings, PieChart as PieIcon, 
  BarChart2, FileText, CheckCircle, AlertTriangle, RefreshCw, Layers
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function ExpenseTrackerApp() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [budgets, setBudgets] = useState<Budget[]>(DEFAULT_BUDGETS);
  
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7) // 'YYYY-MM'
  );
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'budgets' | 'reports' | 'categories'>('dashboard');

  // Modal states
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txForm, setTxForm] = useState({
    title: '',
    amount: '',
    type: 'expense' as TransactionType,
    categoryId: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');

  // Load from localStorage on mount
  useEffect(() => {
    const savedTx = localStorage.getItem('finance_transactions');
    const savedCats = localStorage.getItem('finance_categories');
    const savedBudgets = localStorage.getItem('finance_budgets');

    if (savedTx) {
      try { setTransactions(JSON.parse(savedTx)); } catch (e) { console.error(e); }
    } else {
      setTransactions(DEMO_TRANSACTIONS);
    }

    if (savedCats) {
      try { setCategories(JSON.parse(savedCats)); } catch (e) { console.error(e); }
    }

    if (savedBudgets) {
      try { setBudgets(JSON.parse(savedBudgets)); } catch (e) { console.error(e); }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finance_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('finance_budgets', JSON.stringify(budgets));
  }, [budgets]);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('SW registration failed:', err);
      });
    }
  }, []);

  // Filtered transactions for selected month
  const monthlyTransactions = useMemo(() => {
    return filterTransactionsByMonth(transactions, selectedMonth);
  }, [transactions, selectedMonth]);

  const totalIncome = useMemo(() => calculateTotalIncome(monthlyTransactions), [monthlyTransactions]);
  const totalExpense = useMemo(() => calculateTotalExpense(monthlyTransactions), [monthlyTransactions]);
  const netBalance = useMemo(() => calculateNetBalance(monthlyTransactions), [monthlyTransactions]);

  const expenseBreakdown = useMemo(() => {
    return getCategoryBreakdown(monthlyTransactions, categories, 'expense');
  }, [monthlyTransactions, categories]);

  const incomeBreakdown = useMemo(() => {
    return getCategoryBreakdown(monthlyTransactions, categories, 'income');
  }, [monthlyTransactions, categories]);

  const budgetProgressList = useMemo(() => {
    return getBudgetProgress(transactions, budgets, categories, selectedMonth);
  }, [transactions, budgets, categories, selectedMonth]);

  // Handle open transaction modal
  const openAddTxModal = () => {
    setEditingTx(null);
    const defaultCat = categories.find(c => c.type === 'expense')?.id || '';
    setTxForm({
      title: '',
      amount: '',
      type: 'expense',
      categoryId: defaultCat,
      date: new Date().toISOString().slice(0, 10),
      notes: '',
    });
    setIsTxModalOpen(true);
  };

  const openEditTxModal = (tx: Transaction) => {
    setEditingTx(tx);
    setTxForm({
      title: tx.title,
      amount: tx.amount.toString(),
      type: tx.type,
      categoryId: tx.categoryId,
      date: tx.date,
      notes: tx.notes || '',
    });
    setIsTxModalOpen(true);
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.title || !txForm.amount || !txForm.categoryId) return;

    const numAmount = parseFloat(txForm.amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    if (editingTx) {
      setTransactions(transactions.map(t => t.id === editingTx.id ? {
        ...t,
        title: txForm.title,
        amount: numAmount,
        type: txForm.type,
        categoryId: txForm.categoryId,
        date: txForm.date,
        notes: txForm.notes,
      } : t));
    } else {
      const newTx: Transaction = {
        id: uuidv4(),
        title: txForm.title,
        amount: numAmount,
        type: txForm.type,
        categoryId: txForm.categoryId,
        date: txForm.date,
        notes: txForm.notes,
      };
      setTransactions([newTx, ...transactions]);
    }

    setIsTxModalOpen(false);
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat: Category = {
      id: `cat-${uuidv4().slice(0, 8)}`,
      name: newCatName.trim(),
      type: newCatType,
      color: newCatColor,
    };

    setCategories([...categories, newCat]);
    setNewCatName('');
    setIsCategoryModalOpen(false);

    // If expense, also add default budget entry
    if (newCatType === 'expense') {
      setBudgets([...budgets, { categoryId: newCat.id, monthlyLimit: 300 }]);
    }
  };

  const handleUpdateBudgetLimit = (categoryId: string, limitStr: string) => {
    const limit = parseFloat(limitStr);
    if (isNaN(limit) || limit < 0) return;

    const existing = budgets.find(b => b.categoryId === categoryId);
    if (existing) {
      setBudgets(budgets.map(b => b.categoryId === categoryId ? { ...b, monthlyLimit: limit } : b));
    } else {
      setBudgets([...budgets, { categoryId, monthlyLimit: limit }]);
    }
  };

  const loadDemoData = () => {
    if (confirm('Load demo seed data? This will add sample transactions and budgets.')) {
      setTransactions(DEMO_TRANSACTIONS);
      setCategories(DEFAULT_CATEGORIES);
      setBudgets(DEFAULT_BUDGETS);
    }
  };

  const resetAllData = () => {
    if (confirm('WARNING: This will wipe all your custom transactions and settings. Continue?')) {
      setTransactions([]);
      setBudgets(DEFAULT_BUDGETS);
    }
  };

  const downloadCSV = () => {
    const csvContent = exportTransactionsToCSV(monthlyTransactions, categories);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 text-emerald-400">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                FinPulse <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-normal">PWA Local</span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">Smart Budget & Expense Tracker</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm">
              <Calendar className="w-4 h-4 text-slate-400 mr-2" />
              <input 
                type="month" 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={openAddTxModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 shadow-lg shadow-emerald-900/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Add Transaction</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Navigation Tabs */}
      <div className="bg-slate-900/50 border-b border-slate-800/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto space-x-2 py-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
            { id: 'transactions', label: 'Transactions', icon: FileText },
            { id: 'budgets', label: 'Monthly Budgets', icon: Layers },
            { id: 'reports', label: 'Analytics & Reports', icon: PieIcon },
            { id: 'categories', label: 'Categories', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  isActive 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-emerald-500/10 p-3 rounded-xl text-emerald-400">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-400">Total Income ({selectedMonth})</p>
                <h3 className="text-3xl font-extrabold text-white mt-2">${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Inflows recorded this month
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-rose-500/10 p-3 rounded-xl text-rose-400">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-400">Total Expenses ({selectedMonth})</p>
                <h3 className="text-3xl font-extrabold text-white mt-2">${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                <p className="text-xs text-rose-400 mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Outflows recorded this month
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute right-4 top-4 bg-blue-500/10 p-3 rounded-xl text-blue-400">
                  <DollarSign className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-400">Net Savings Balance</p>
                <h3 className={`text-3xl font-extrabold mt-2 ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ${netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </h3>
                <p className="text-xs text-slate-400 mt-2">
                  {netBalance >= 0 ? 'Saving on track' : 'Deficit this month'}
                </p>
              </div>
            </div>

            {/* Charts & Quick Budget Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Expense Breakdown Chart */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Expense Breakdown</h3>
                  <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-lg">By Category</span>
                </div>
                {expenseBreakdown.length > 0 ? (
                  <div className="h-72 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseBreakdown}
                          dataKey="amount"
                          nameKey="categoryName"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          innerRadius={50}
                          paddingAngle={3}
                          label={(props: any) => `${props.categoryName}: ${props.percentage}%`}
                        >
                          {expenseBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Amount']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-slate-500 text-sm">
                    No expense data for {selectedMonth}
                  </div>
                )}
              </div>

              {/* Budget Health Overview */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">Monthly Budgets Status</h3>
                    <button 
                      onClick={() => setActiveTab('budgets')}
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      Manage Budgets &rarr;
                    </button>
                  </div>

                  <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                    {budgetProgressList.slice(0, 4).map((b) => (
                      <div key={b.categoryId} className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                        <div className="flex justify-between items-center text-sm mb-1.5">
                          <span className="font-medium text-white flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                            {b.categoryName}
                          </span>
                          <span className={b.isExceeded ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                            ${b.spent.toFixed(2)} / ${b.limit.toFixed(2)}
                          </span>
                        </div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${b.isExceeded ? 'bg-rose-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(b.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                  <button
                    onClick={loadDemoData}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Load Demo Data
                  </button>
                  <button
                    onClick={downloadCSV}
                    className="text-xs bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV ({selectedMonth})
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Transactions Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Recent Transactions ({selectedMonth})</h3>
                <button
                  onClick={() => setActiveTab('transactions')}
                  className="text-xs text-emerald-400 hover:underline"
                >
                  View All &rarr;
                </button>
              </div>

              {monthlyTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium">Title</th>
                        <th className="pb-3 font-medium">Category</th>
                        <th className="pb-3 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {monthlyTransactions.slice(0, 5).map((tx) => {
                        const cat = categories.find(c => c.id === tx.categoryId);
                        return (
                          <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="py-3 text-slate-400">{tx.date}</td>
                            <td className="py-3 font-medium text-white">{tx.title}</td>
                            <td className="py-3">
                              <span 
                                className="px-2.5 py-1 rounded-full text-xs font-medium"
                                style={{ backgroundColor: `${cat?.color || '#64748B'}20`, color: cat?.color || '#94A3B8' }}
                              >
                                {cat?.name || 'Uncategorized'}
                              </span>
                            </td>
                            <td className={`py-3 text-right font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-slate-100'}`}>
                              {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <p>No transactions found for {selectedMonth}.</p>
                  <button
                    onClick={openAddTxModal}
                    className="mt-3 text-emerald-400 hover:underline text-sm font-medium"
                  >
                    Add your first transaction
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === 'transactions' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">All Transactions ({selectedMonth})</h3>
                <p className="text-xs text-slate-400">Manage income and expenses</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={downloadCSV}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-slate-700"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
                <button
                  onClick={openAddTxModal}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Add Transaction
                </button>
              </div>
            </div>

            {monthlyTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Title & Notes</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium text-right">Amount</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {monthlyTransactions.map((tx) => {
                      const cat = categories.find(c => c.id === tx.categoryId);
                      return (
                        <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 text-slate-400 whitespace-nowrap">{tx.date}</td>
                          <td className="py-3">
                            <p className="font-medium text-white">{tx.title}</p>
                            {tx.notes && <p className="text-xs text-slate-400 mt-0.5">{tx.notes}</p>}
                          </td>
                          <td className="py-3">
                            <span 
                              className="px-2.5 py-1 rounded-full text-xs font-medium"
                              style={{ backgroundColor: `${cat?.color || '#64748B'}20`, color: cat?.color || '#94A3B8' }}
                            >
                              {cat?.name || 'Uncategorized'}
                            </span>
                          </td>
                          <td className="py-3 capitalize">
                            <span className={`text-xs px-2 py-0.5 rounded ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                              {tx.type}
                            </span>
                          </td>
                          <td className={`py-3 text-right font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-slate-100'}`}>
                            {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                          </td>
                          <td className="py-3 text-right space-x-2 whitespace-nowrap">
                            <button 
                              onClick={() => openEditTxModal(tx)}
                              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(tx.id)}
                              className="p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-500">
                <p>No transactions recorded for {selectedMonth}.</p>
                <button
                  onClick={openAddTxModal}
                  className="mt-3 text-emerald-400 hover:underline text-sm font-medium"
                >
                  Create a new transaction
                </button>
              </div>
            )}
          </div>
        )}

        {/* BUDGETS TAB */}
        {activeTab === 'budgets' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Monthly Category Budgets ({selectedMonth})</h3>
                  <p className="text-xs text-slate-400">Set spending limits to keep your expenses in check</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {budgetProgressList.map((b) => (
                  <div key={b.categoryId} className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color }} />
                        <h4 className="font-bold text-white">{b.categoryName}</h4>
                      </div>
                      <span className={`text-sm font-bold ${b.isExceeded ? 'text-rose-400' : 'text-emerald-400'}`}>
                        ${b.spent.toFixed(2)} spent
                      </span>
                    </div>

                    <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${b.isExceeded ? 'bg-rose-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
                      <span>{b.percentage}% of limit</span>
                      <div className="flex items-center gap-2">
                        <span>Limit: $</span>
                        <input
                          type="number"
                          defaultValue={b.limit}
                          onBlur={(e) => handleUpdateBudgetLimit(b.categoryId, e.target.value)}
                          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white w-20 text-right focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Income vs Expense Bar Comparison */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-4">Income vs Expense ({selectedMonth})</h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Income', amount: totalIncome, fill: '#10B981' },
                      { name: 'Expense', amount: totalExpense, fill: '#EF4444' },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94A3B8" />
                      <YAxis stroke="#94A3B8" />
                      <Tooltip formatter={(value: any) => [`$${Number(value).toFixed(2)}`, '']} />
                      <Bar dataKey="amount" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Income Breakdown */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-4">Income Sources</h3>
                {incomeBreakdown.length > 0 ? (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={incomeBreakdown}
                          dataKey="amount"
                          nameKey="categoryName"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          innerRadius={50}
                          paddingAngle={3}
                          label={(props: any) => `${props.categoryName}: ${props.percentage}%`}
                        >
                          {incomeBreakdown.map((entry, index) => (
                            <Cell key={`cell-inc-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Amount']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-slate-500 text-sm">
                    No income data for {selectedMonth}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white">Manage Categories</h3>
                <p className="text-xs text-slate-400">Custom categories for income and expenses</p>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" /> Add Category
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-slate-800/40 border border-slate-700/60 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                    <div>
                      <h4 className="font-bold text-white text-sm">{cat.name}</h4>
                      <span className="text-xs text-slate-400 capitalize">{cat.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-800 flex justify-between items-center">
              <button
                onClick={resetAllData}
                className="text-xs text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 rounded-lg border border-rose-500/20"
              >
                Reset All Local Storage Data
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Transaction Modal */}
      {isTxModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                {editingTx ? 'Edit Transaction' : 'New Transaction'}
              </h3>
              <button 
                onClick={() => setIsTxModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTxForm({ 
                        ...txForm, 
                        type: 'expense', 
                        categoryId: categories.find(c => c.type === 'expense')?.id || '' 
                      });
                    }}
                    className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                      txForm.type === 'expense' 
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300' 
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTxForm({ 
                        ...txForm, 
                        type: 'income', 
                        categoryId: categories.find(c => c.type === 'income')?.id || '' 
                      });
                    }}
                    className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                      txForm.type === 'income' 
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' 
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grocery store, Salary"
                  value={txForm.title}
                  onChange={(e) => setTxForm({ ...txForm, title: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={txForm.date}
                    onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                <select
                  value={txForm.categoryId}
                  onChange={(e) => setTxForm({ ...txForm, categoryId: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
                >
                  {categories
                    .filter((c) => c.type === txForm.type)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="Additional details..."
                  value={txForm.notes}
                  onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                >
                  {editingTx ? 'Update Transaction' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">New Category</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Subscriptions"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value as TransactionType)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Color Tag</label>
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="w-full h-10 bg-slate-800 border border-slate-700 rounded-lg px-2 cursor-pointer"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                >
                  Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
