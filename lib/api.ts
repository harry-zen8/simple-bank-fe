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
  const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
  console.log('[API_CONFIG] Environment variable NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
  console.log('[API_CONFIG] Using baseURL:', baseURL);
  return baseURL;
};

const apiClient = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
  },
});

// Add request interceptor for debugging
apiClient.interceptors.request.use(
  (config) => {
    console.log('[API_REQUEST]', {
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      method: config.method,
    });
    return config;
  },
  (error) => {
    console.error('[API_REQUEST_ERROR]', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => {
    console.log('[API_RESPONSE]', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error('[API_RESPONSE_ERROR]', {
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      code: error.code,
    });
    return Promise.reject(error);
  }
);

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