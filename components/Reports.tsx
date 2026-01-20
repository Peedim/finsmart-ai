import React from 'react';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportsProps {
  transactions: Transaction[];
}

export const Reports: React.FC<ReportsProps> = ({ transactions }) => {
  // Mock monthly data processing
  const data = [
    { name: 'Jan', income: 4000, expense: 2400 },
    { name: 'Fev', income: 3000, expense: 1398 },
    { name: 'Mar', income: 2000, expense: 9800 },
    { name: 'Abr', income: 2780, expense: 3908 },
    { name: 'Mai', income: 1890, expense: 4800 },
    { name: 'Jun', income: 2390, expense: 3800 },
  ];

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Análise Financeira</p>
      </header>

      <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-6">Receitas vs Despesas</h3>
        <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={data}
                margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" strokeOpacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1F2937', color: '#F3F4F6' }}
                    itemStyle={{ color: '#F3F4F6' }}
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    formatter={(value: number) => `R$ ${value}`}
                />
                <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Receita" />
                <Bar dataKey="expense" fill="#F43F5E" radius={[4, 4, 0, 0]} name="Despesa" />
            </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center transition-colors">
             <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maior Gasto</p>
             <p className="text-lg font-bold text-gray-800 dark:text-white">Mercado</p>
             <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">+12% vs mês anterior</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center transition-colors">
             <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maior Receita</p>
             <p className="text-lg font-bold text-gray-800 dark:text-white">Salário</p>
             <p className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">Estável</p>
          </div>
      </div>
    </div>
  );
};