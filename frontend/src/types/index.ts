export const ACCOUNT_TYPES = ['CHECKING', 'SAVINGS', 'INVESTMENT', 'LOAN'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_STATUSES = ['ACTIVE', 'INACTIVE', 'FROZEN', 'CLOSED', 'BLOCKED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const LEDGER_TRANSACTION_STATUSES = [
  'PENDING',
  'POSTED',
  'REVERSED',
  'FAILED',
  'COMPLETED',
] as const;
export type LedgerTransactionStatus = (typeof LEDGER_TRANSACTION_STATUSES)[number];

export interface User {
  username: string;
}

export interface AuthRes {
  accessToken: string;
  username: string;
  tokenType: string;
}

export interface AccountRes {
  id: number;
  accountNumber: string;
  type: AccountType;
  status: AccountStatus;
  balance: number;
  createdAt: string;
}

export interface OpenAccountReq {
  type: AccountType;
}

export interface TransferReq {
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  description: string;
}

export interface TransferRes {
  reference: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  status: LedgerTransactionStatus;
  createdAt: string;
}
