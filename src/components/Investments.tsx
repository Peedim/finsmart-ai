import React from 'react';
import { TrendingUp, Target, DollarSign, Wallet } from 'lucide-react';
import { useFinance } from '../contexts/FinancialContext'; // Usando nosso novo hook!

export const Investments = () => {
  const { transactions } = useFinance(); // Acessando dados globais

  // Filtra transações categorizadas como 'Investimento'
  const investedTotal = transactions
    .filter(t => t.category === 'Investimento' || t.category === 'Aporte')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const TARGET_AMOUNT = 100000; // Sua meta de 100k
  const progress = (investedTotal / TARGET_AMOUNT) * 100;

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Investimentos</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Rumo aos R$ 100k</p>
      </header>

      {/* Card Principal - Meta 100k */}
      <div className="bg-gradient-to-r from-blue-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 p-4">
            <Target size={120} />
        </div>
        <div className="relative z-10">
            <p className="text-blue-200 text-xs font-bold uppercase tracking-wider mb-2">Patrimônio Acumulado</p>
            <h2 className="text-4xl font-bold mb-4">R$ {investedTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h2>
            
            <div className="space-y-2">
                <div className="flex justify-between text-xs text-blue-100">
                    <span>Progresso da Meta (100k)</span>
                    <span>{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-black/30 rounded-full h-3">
                    <div className="bg-blue-400 h-3 rounded-full transition-all duration-1000" style={{width: `${progress}%`}}></div>
                </div>
            </div>
        </div>
      </div>

      {/* Onde está o dinheiro */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
        <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Wallet size={18} className="text-indigo-500"/> Alocação (Mercado Pago)
        </h3>
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="flex items-center gap-3">
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg text-blue-600 dark:text-blue-400">
                    <DollarSign size={20} />
                </div>
                <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Fundo Monetário</p>
                    <p className="text-xs text-gray-500">Liquidez Diária</p>
                </div>
            </div>
            <span className="font-bold text-gray-900 dark:text-white">100%</span>
        </div>
      </div>
    </div>
  );
};