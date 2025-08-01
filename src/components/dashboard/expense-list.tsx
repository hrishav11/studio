'use client';

import type { Expense, Participant } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle2, Circle, Users, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

interface ExpenseListProps {
  expenses: Expense[];
  participants: Participant[];
  onSettle: (expenseId: string) => void;
}

export default function ExpenseList({ expenses, participants, onSettle }: ExpenseListProps) {
  const getParticipant = (id: string) => participants.find(p => p.id === id);

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
        <FileText className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Expenses Yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">Add an expense to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <TooltipProvider>
        {expenses.map(expense => {
          const payer = getParticipant(expense.paidBy);
          const expenseParticipants = expense.splits.map(split => getParticipant(split.participantId)).filter(Boolean) as Participant[];

          return (
            <Card key={expense.id} className={cn('transition-all duration-300', expense.isSettled ? 'bg-card/50 opacity-60' : 'bg-card')}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{expense.description}</CardTitle>
                    <CardDescription>
                      {format(parseISO(expense.date), "MMMM d, yyyy")}
                    </CardDescription>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                    ${expense.totalAmount.toFixed(2)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Paid by</span>
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={payer?.avatar} alt={payer?.name} />
                    <AvatarFallback>{payer?.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">{payer?.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3">
                  <Users className="h-4 w-4" />
                  <span>Split between:</span>
                </div>
                 <div className="flex flex-wrap items-center gap-2 mt-2">
                  {expenseParticipants.map(p => (
                    <Tooltip key={p.id}>
                      <TooltipTrigger>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={p.avatar} alt={p.name} />
                          <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{p.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button
                  variant={expense.isSettled ? "secondary" : "default"}
                  onClick={() => onSettle(expense.id)}
                  disabled={expense.isSettled}
                  size="sm"
                  className="transition-all duration-300"
                >
                  {expense.isSettled ? <CheckCircle2 className="mr-2 h-4 w-4" /> : <Circle className="mr-2 h-4 w-4" />}
                  {expense.isSettled ? 'Settled' : 'Mark as Settled'}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </TooltipProvider>
    </div>
  );
}
