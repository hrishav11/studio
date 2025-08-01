'use client';

import { useState, useMemo, useCallback } from 'react';
import type { Expense, Participant, NetBalance } from '@/types';
import { initialExpenses, initialParticipants } from '@/data/mock-data';
import Header from '@/components/dashboard/header';
import BalancesSummary from '@/components/dashboard/balances-summary';
import ExpenseList from '@/components/dashboard/expense-list';
import AddExpenseDialog from '@/components/dashboard/add-expense-dialog';
import SmartSplitDialog from '@/components/dashboard/smart-split-dialog';
import { useToast } from '@/hooks/use-toast';

function calculateNetBalances(expenses: Expense[], participants: Participant[]): NetBalance[] {
  const balances = new Map<string, number>(participants.map(p => [p.id, 0]));

  for (const expense of expenses) {
    if (expense.isSettled) continue;

    const payerBalance = balances.get(expense.paidBy) || 0;
    balances.set(expense.paidBy, payerBalance + expense.totalAmount);

    for (const split of expense.splits) {
      const participantBalance = balances.get(split.participantId) || 0;
      balances.set(split.participantId, participantBalance - split.amount);
    }
  }

  return Array.from(balances.entries()).map(([id, amount]) => {
    const participant = participants.find(p => p.id === id);
    return {
      participantId: id,
      name: participant?.name || 'Unknown',
      avatar: participant?.avatar || '',
      amount: amount,
    };
  }).sort((a,b) => b.amount - a.amount);
}

export default function ExpenseDashboard() {
  const [participants] = useState<Participant[]>(initialParticipants);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  const { toast } = useToast();

  const netBalances = useMemo(() => calculateNetBalances(expenses, participants), [expenses, participants]);

  const handleAddExpense = useCallback((expenseData: Omit<Expense, 'id' | 'date' | 'isSettled'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
      date: new Date().toISOString(),
      isSettled: false,
    };
    setExpenses(prev => [newExpense, ...prev]);
    toast({
      title: 'Expense Added!',
      description: `"${newExpense.description}" for $${newExpense.totalAmount.toFixed(2)} has been added.`,
    });
  }, [toast]);

  const handleAddExpenses = useCallback((expensesData: Omit<Expense, 'id' | 'date' | 'isSettled'>[]) => {
    const newExpenses: Expense[] = expensesData.map(expenseData => ({
        ...expenseData,
        id: `exp-${Date.now()}-${Math.random()}`,
        date: new Date().toISOString(),
        isSettled: false,
    }))
    setExpenses(prev => [...newExpenses, ...prev]);
    toast({
      title: 'Expenses Added!',
      description: `${newExpenses.length} expenses from your receipt have been added.`,
    });
  }, [toast]);

  const handleSettleExpense = useCallback((expenseId: string) => {
    setExpenses(prev =>
      prev.map(exp =>
        exp.id === expenseId ? { ...exp, isSettled: true } : exp
      )
    );
    const settledExpense = expenses.find(e => e.id === expenseId);
    if(settledExpense) {
        toast({
            title: 'Expense Settled',
            description: `"${settledExpense.description}" has been marked as settled.`,
        });
    }
  }, [expenses, toast]);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-background to-background/80">
      <Header />
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-3xl font-bold tracking-tight">Expenses</h2>
              <div className="flex gap-2">
                <AddExpenseDialog participants={participants} onAddExpense={handleAddExpense} />
                <SmartSplitDialog participants={participants} onAddExpenses={handleAddExpenses} />
              </div>
            </div>
            <ExpenseList
              expenses={expenses}
              participants={participants}
              onSettle={handleSettleExpense}
            />
          </div>
          <div className="space-y-6 lg:sticky lg:top-24 self-start">
             <h2 className="text-3xl font-bold tracking-tight hidden lg:block">Overview</h2>
            <BalancesSummary balances={netBalances} />
          </div>
        </div>
      </main>
    </div>
  );
}
