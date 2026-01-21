// src/contexts/FinancialContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Goal, BudgetItem, TransactionType } from '../types';

// Definição do formato do nosso Contexto
interface FinancialContextType {
  transactions: Transaction[];
  goals: Goal[];
  budgetItems: BudgetItem[];
  addTransaction: (transaction: Transaction) => void;
  addGoal: (goal: Goal) => void;
  addBudgetItem: (item: BudgetItem) => void;
  removeBudgetItem: (id: string) => void;
  refreshFinancialData: () => void; // Para recarregar se necessário
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

// Dados iniciais (seu mock atual) para caso o storage esteja vazio
const INITIAL_TRANSACTIONS: Transaction[] = []; // Começar vazio ou com seus mocks
const INITIAL_GOALS: Goal[] = [];
const INITIAL_BUDGET: BudgetItem[] = [];

export const FinancialProvider = ({ children }: { children: ReactNode }) => {
  // Inicializa o estado buscando do localStorage primeiro
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finsmart_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('finsmart_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(() => {
    const saved = localStorage.getItem('finsmart_budget');
    return saved ? JSON.parse(saved) : INITIAL_BUDGET;
  });

  // Efeitos para Salvar Automaticamente sempre que algo mudar
  useEffect(() => {
    localStorage.setItem('finsmart_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finsmart_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('finsmart_budget', JSON.stringify(budgetItems));
  }, [budgetItems]);

  // Funções de Ação
  const addTransaction = (t: Transaction) => setTransactions(prev => [t, ...prev]);
  const addGoal = (g: Goal) => setGoals(prev => [...prev, g]);
  const addBudgetItem = (i: BudgetItem) => setBudgetItems(prev => [...prev, i]);
  const removeBudgetItem = (id: string) => setBudgetItems(prev => prev.filter(i => i.id !== id));
  
  const refreshFinancialData = () => {
    // Aqui futuramente você colocará a chamada ao Supabase
    console.log("Dados recarregados");
  };

  return (
    <FinancialContext.Provider value={{ 
      transactions, goals, budgetItems, 
      addTransaction, addGoal, addBudgetItem, removeBudgetItem, 
      refreshFinancialData 
    }}>
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinancialContext);
  if (!context) throw new Error('useFinance deve ser usado dentro de um FinancialProvider');
  return context;
};
