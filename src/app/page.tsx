'use client';

import ExpenseDashboard from '@/components/dashboard/expense-dashboard';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ExpenseDashboard />
    </div>
  );
}
