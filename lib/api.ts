import axios, { AxiosError } from 'axios';
import {
  Account,
  CreateAccountPayload,
  CreateCustomerPayload,
  Customer,
  ProcessTransactionPayload,
  ProcessTransactionResponse,
  Transaction,
} from '@/types';

// Use environment variable for API URL configuration
// NEXT_PUBLIC_API_URL: for both client-side and server-side requests
const getBaseURL = () => {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
};

const apiClient = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Customer APIs
export const getCustomers = () => apiClient.get<Customer[]>('/customers');
export const getCustomerById = (id: number) => apiClient.get<Customer>(`/customers/${id}`);
export const createCustomer = (data: CreateCustomerPayload) =>
  apiClient.post<Customer>('/customers', data);
export const getAccountsByCustomerId = (id: number) => apiClient.get<Account[]>(`/accounts?customerId=${id}`);

// Account APIs
export const getAccountById = (id: number) => apiClient.get<Account>(`/accounts/${id}`);
export const createAccount = (data: CreateAccountPayload) =>
  apiClient.post<Account>('/accounts', data);
export const getAccountTransactions = (id: number) =>
  apiClient.get<Transaction[]>(`/accounts/${id}/transactions`);

// Operations APIs
export const processTransaction = async (data: ProcessTransactionPayload): Promise<ProcessTransactionResponse> => {
  try {
    const response = await apiClient.post<ProcessTransactionResponse>('/accounts/process', data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ProcessTransactionResponse>;
      if (axiosError.response?.data) {
        throw axiosError.response.data;
      }
    }
    throw error;
  }
};

export const applyMonthlyFees = (id:number) => apiClient.post<string>(`/accounts/${id}/fees`); 