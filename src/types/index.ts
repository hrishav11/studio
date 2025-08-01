export type Participant = {
  id: string;
  name: string;
  avatar: string;
};

export type Split = {
  participantId: string;
  amount: number;
};

export type Expense = {
  id: string;
  description: string;
  totalAmount: number;
  paidBy: string; // participantId
  splits: Split[];
  date: string;
  isSettled?: boolean;
};

export type NetBalance = {
  participantId: string;
  name: string;
  avatar: string;
  amount: number;
};
