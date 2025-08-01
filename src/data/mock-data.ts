import type { Participant, Expense } from '@/types';

export const initialParticipants: Participant[] = [
  { id: 'user-1', name: 'Alice', avatar: 'https://placehold.co/40x40/FF8C00/222222.png?text=A' },
  { id: 'user-2', name: 'Bob', avatar: 'https://placehold.co/40x40/FFA540/222222.png?text=B' },
  { id: 'user-3', name: 'Charlie', avatar: 'https://placehold.co/40x40/FFC180/222222.png?text=C' },
  { id: 'user-4', name: 'David', avatar: 'https://placehold.co/40x40/FFDAB9/222222.png?text=D' },
];

export const initialExpenses: Expense[] = [
  {
    id: 'exp-1',
    description: 'Dinner at The Grand Bistro',
    totalAmount: 120,
    paidBy: 'user-1',
    date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
    isSettled: false,
    splits: [
      { participantId: 'user-1', amount: 30 },
      { participantId: 'user-2', amount: 30 },
      { participantId: 'user-3', amount: 30 },
      { participantId: 'user-4', amount: 30 },
    ],
  },
  {
    id: 'exp-2',
    description: 'Movie Tickets',
    totalAmount: 45,
    paidBy: 'user-2',
    date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
    isSettled: false,
    splits: [
      { participantId: 'user-1', amount: 15 },
      { participantId: 'user-2', amount: 15 },
      { participantId: 'user-3', amount: 15 },
    ],
  },
  {
    id: 'exp-3',
    description: 'Groceries',
    totalAmount: 75.50,
    paidBy: 'user-3',
    date: new Date().toISOString(),
    isSettled: true,
    splits: [
      { participantId: 'user-1', amount: 37.75 },
      { participantId: 'user-3', amount: 37.75 },
    ],
  },
    {
    id: 'exp-4',
    description: 'Coffee run',
    totalAmount: 12.00,
    paidBy: 'user-4',
    date: new Date().toISOString(),
    isSettled: false,
    splits: [
      { participantId: 'user-1', amount: 6.00 },
      { participantId: 'user-4', amount: 6.00 },
    ],
  },
];
