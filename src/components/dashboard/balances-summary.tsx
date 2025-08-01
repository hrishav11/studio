'use client';

import * as React from 'react';
import type { NetBalance } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BalancesSummaryProps {
  balances: NetBalance[];
}

export default function BalancesSummary({ balances }: BalancesSummaryProps) {
  const hasBalances = balances.some(b => Math.abs(b.amount) > 0.01);

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">Balances</CardTitle>
        <Scale className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {hasBalances ? (
          balances.map((balance, index) => (
            <React.Fragment key={balance.participantId}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={balance.avatar} alt={balance.name} />
                    <AvatarFallback>
                      {balance.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{balance.name}</span>
                </div>
                <span
                  className={cn(
                    'font-semibold text-lg',
                    balance.amount > 0 ? 'text-green-400' : 'text-red-400'
                  )}
                >
                  {balance.amount >= 0 ? '+' : ''}
                  ${Math.abs(balance.amount).toFixed(2)}
                </span>
              </div>
              {index < balances.length - 1 && <Separator />}
            </React.Fragment>
          ))
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p className="font-medium">✨ All settled up! ✨</p>
            <p className="text-sm">Everyone's balance is zero.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
