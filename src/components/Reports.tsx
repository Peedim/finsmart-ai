import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportsProps {
  transactions: Transaction[];
}

export const Reports: React.FC<ReportsProps> = ({ transactions }) => {
  
  // 1. Processamento de dados para o Gráfico (Últimos 6 meses)
  const chartData = useMemo(() => {
    const today = new Date();
    const data = [];

    // Gerar os últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      // Nome do mês (ex: Jan, Fev)
      const monthName = d.toLocaleString('pt-BR', { month: 'short' });
      // Chave para comparação (ex: 2023-10)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      
      data.push({
        name: monthName.charAt(0).toUpperCase() + monthName.slice(1), // Capitalizar
        key: key,
        income: 0,
        expense: 0
      });
    }

    // Preencher com os valores das transações
    transactions.forEach(t => {
      const tDate = new Date(t.date);
      const tKey = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
      
      const monthData = data.find(m => m.key === tKey);
      if (monthData) {
        if (t.type === 'income') {
          monthData.income += t.amount;
        } else {
          monthData.expense += t.amount;
        }
      }
    });

    return data;
  }, [transactions]);

  // 2. Processamento para os Cards de Destaque (Mês Atual)
  const stats = useMemo(() => {
    const today = new Date();
    const currentMonthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    // Filtrar transações deste mês
    const currentMonthTrans = transactions.filter(t => {
       const tDate = new Date(t.date);
       const tKey = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
       return tKey === currentMonthStr;
    });

    // Agrupar gastos por categoria
    const expensesByCategory: Record<string, number> = {};
    const incomeByCategory: Record<string, number> = {};

    currentMonthTrans.forEach(t => {
        if (t.type === 'expense') {
            expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        } else {
            incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
        }
    });

    // Encontrar maiores
    const maxExpense = Object.entries(expensesByCategory).reduce((max, curr) => curr[1] > max[1] ? curr : max, ['N/A', 0]);
    const maxIncome = Object.entries(incomeByCategory).reduce((max, curr) => curr[1] > max[1] ? curr : max, ['N/A', 0]);

    return {
        biggestExpenseName: maxExpense[0],
        biggestExpenseValue: maxExpense[1],
        biggestIncomeName: maxIncome[0],
        biggestIncomeValue: maxIncome[1]
    };
  }, [transactions]);

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Análise dos últimos 6 meses</p>
      </header>

      <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-6">Fluxo de Caixa Semestral</h3>
        <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={chartData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" strokeOpacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9CA3AF'}} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1F2937', color: '#F3F4F6' }}
                    itemStyle={{ color: '#F3F4F6' }}
                    cursor={{fill: 'rgba(0,0,0,0.05)'}}
                    formatter={(value: number) => `R$ ${value.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`}
                />
                <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Receita" maxBarSize={50} />
                <Bar dataKey="expense" fill="#F43F5E" radius={[4, 4, 0, 0]} name="Despesa" maxBarSize={50} />
            </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
          {/* Card Maior Gasto */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center transition-colors">
             <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maior Gasto (Mês Atual)</p>
             <p className="text-lg font-bold text-gray-800 dark:text-white truncate">
                {stats.biggestExpenseName}
             </p>
             <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">
                R$ {stats.biggestExpenseValue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
             </p>
          </div>

          {/* Card Maior Receita */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center transition-colors">
             <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maior Receita (Mês Atual)</p>
             <p className="text-lg font-bold text-gray-800 dark:text-white truncate">
                {stats.biggestIncomeName}
             </p>
             <p className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">
                R$ {stats.biggestIncomeValue.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
             </p>
          </div>
      </div>
    </div>
  );
};