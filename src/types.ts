export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  type: TransactionType;
  isRecurring?: boolean;
  installmentTotal?: number;   // Total de parcelas
  installmentCurrent?: number; // Número da parcela atual (1, 2, 3...)
  installmentId?: string;      // ID para agrupar todas as parcelas da mesma compra
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  color: string;
}

export interface BudgetItem {
  id: string;
  name: string;
  amount: number;
  type: TransactionType; // 'income' ou 'expense'
  category: 'fixed' | 'variable' | 'reserve'; // Adicionado 'reserve'
  frequency: 'monthly' | 'annual'; // Mensal ou Anual
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  date?: string;
}

export interface FinancialHealth {
  score: number;
  status: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
  summary: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TRANSACTIONS = 'TRANSACTIONS',
  PLANNING = 'PLANNING',
  REPORTS = 'REPORTS',
  INVESTMENTS = 'INVESTMENTS',
  PROFILE = 'PROFILE'
}