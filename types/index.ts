export type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  customerLevel: 'GOLD' | 'SILVER' | 'BRONZE';
};

export type Account = {
  id: number;
  balance: number;
  accountType: 'SAVINGS' | 'CHECKING' | 'STUDENT';
  custId: number;
};

export type Transaction = {
  id: number;
  value: number;
  date: string; // ISO 8601 date string
  description: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'INTERNATIONAL_TRANSFER';
  fromAccount: number | null;
  toAccount: number;
};

export type CreateCustomerPayload = {
  name: string;
  email: string;
  phone: string;
};

export type CreateAccountPayload = {
  customerId: number;
  accountType: 'SAVINGS' | 'CHECKING' | 'STUDENT';
};

export type ProcessTransactionPayload = {
  from?: number;
  to?: number;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'INTERNATIONAL_TRANSFER';
  details?: string;
};

// API Response Types
export type ApiSuccessResponse = {
  success: true;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  error: string;
  message: string;
  accountId?: string;
  requiredAmount?: string;
  availableAmount?: string;
  feeAmount?: string;
  amount?: string;
  limit?: string;
  transactionType?: string;
  lspViolation?: boolean;
};

export type ProcessTransactionResponse = ApiSuccessResponse | ApiErrorResponse; 