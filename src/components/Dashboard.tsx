import React, { useMemo } from "react";
import { Transaction, Goal, Alert } from "../types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
  Bell,
  AlertTriangle,
  CheckCircle,
  Wallet,
} from "lucide-react";

interface DashboardProps {
  transactions: Transaction[];
  goals: Goal[];
  financialAdvice: string | null;
  onRefreshAdvice: () => void;
  isLoadingAdvice: boolean;
  alerts: Alert[];
}

const COLORS = ["#10B981", "#F43F5E", "#6366F1", "#F59E0B", "#8B5CF6"];

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  goals,
  financialAdvice,
  onRefreshAdvice,
  isLoadingAdvice,
  alerts,
}) => {
  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, curr) => acc + curr.amount, 0);
    const balance = income - expense;
    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

    // Simple Health Score Calculation
    let score = 50;
    if (savingsRate > 20) score += 20;
    if (savingsRate > 10) score += 10;
    if (expense < income) score += 10;
    if (goals.some((g) => g.currentAmount / g.targetAmount > 0.5)) score += 10;

    return {
      income,
      expense,
      balance,
      savingsRate,
      score: Math.min(100, Math.max(0, score)),
    };
  }, [transactions, goals]);

  // Calculate percentage of income spent
  const spentPercentage =
    stats.income > 0
      ? Math.min(100, (stats.expense / stats.income) * 100)
      : stats.expense > 0
        ? 100
        : 0;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Visão Geral
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Bem-vindo de volta
          </p>
        </div>
        <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold">
          JD
        </div>
      </header>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-xl border flex items-start gap-3 ${
                alert.type === "warning"
                  ? "bg-orange-50 border-orange-100 text-orange-800 dark:bg-orange-900/20 dark:border-orange-900/50 dark:text-orange-300"
                  : alert.type === "success"
                    ? "bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-900/50 dark:text-emerald-300"
                    : "bg-blue-50 border-blue-100 text-blue-800 dark:bg-blue-900/20 dark:border-blue-900/50 dark:text-blue-300"
              }`}
            >
              {alert.type === "warning" && (
                <AlertTriangle size={18} className="mt-0.5" />
              )}
              {alert.type === "success" && (
                <CheckCircle size={18} className="mt-0.5" />
              )}
              {alert.type === "info" && <Bell size={18} className="mt-0.5" />}
              <div>
                <p className="text-sm font-semibold">{alert.title}</p>
                <p className="text-xs opacity-90">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Balance Card - Refined */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-indigo-100 text-xs font-semibold tracking-wider uppercase mb-1 flex items-center gap-1">
                <Wallet size={12} /> Saldo Total
              </p>
              <h2 className="text-4xl font-bold tracking-tight">
                R${" "}
                {stats.balance.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </h2>
            </div>
          </div>

          {/* Income Utilization Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-indigo-100 mb-2 font-medium">
              <span>Gasto do Mês ({Math.round(spentPercentage)}%)</span>
              <span>
                {stats.income > 0
                  ? `R$ ${(stats.income - stats.expense).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} restantes`
                  : "Sem receita"}
              </span>
            </div>
            <div className="h-2.5 w-full bg-black/20 rounded-full overflow-hidden backdrop-blur-sm ring-1 ring-white/10">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out relative ${spentPercentage > 90 ? "bg-gradient-to-r from-rose-400 to-rose-500" : "bg-gradient-to-r from-emerald-300 to-emerald-400"}`}
                style={{ width: `${spentPercentage}%` }}
              >
                {/* Shimmer effect */}
                <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Income & Expense Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 transition-transform hover:scale-[1.02]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <ArrowUpRight size={14} className="text-emerald-300" />
                </div>
                <span className="text-xs text-indigo-100 font-medium">
                  Entradas
                </span>
              </div>
              <p className="text-lg font-bold">
                R${" "}
                {stats.income.toLocaleString("pt-BR", {
                  minimumFractionDigits: 0,
                })}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 transition-transform hover:scale-[1.02]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center">
                  <ArrowDownRight size={14} className="text-rose-300" />
                </div>
                <span className="text-xs text-indigo-100 font-medium">
                  Saídas
                </span>
              </div>
              <p className="text-lg font-bold">
                R${" "}
                {stats.expense.toLocaleString("pt-BR", {
                  minimumFractionDigits: 0,
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Health Score & AI Insight */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Activity
              size={18}
              className="text-indigo-500 dark:text-indigo-400"
            />
            Saúde Financeira
          </h3>
          <span
            className={`px-2 py-1 rounded text-xs font-bold ${stats.score >= 80 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : stats.score >= 50 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"}`}
          >
            {stats.score} / 100
          </span>
        </div>
        <div className="relative pt-1 mb-4">
          <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-100 dark:bg-gray-700">
            <div
              style={{ width: `${stats.score}%` }}
              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ${stats.score >= 80 ? "bg-green-500" : stats.score >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
            ></div>
          </div>
        </div>

        {/* AI Advice Block */}
        <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-900/30">
          <div className="flex items-start gap-3">
            <div className="bg-white dark:bg-gray-700 p-2 rounded-lg shadow-sm">
              <Activity
                size={18}
                className="text-indigo-600 dark:text-indigo-300"
              />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200 mb-1">
                Análise Inteligente
              </h4>
              {isLoadingAdvice ? (
                <p className="text-xs text-indigo-700 dark:text-indigo-300 animate-pulse">
                  Consultando especialista financeiro virtual...
                </p>
              ) : (
                <p className="text-xs text-indigo-700 dark:text-indigo-300 leading-relaxed">
                  {financialAdvice ||
                    "Toque para analisar suas finanças com IA."}
                </p>
              )}
            </div>
          </div>
          {!financialAdvice && (
            <button
              onClick={onRefreshAdvice}
              className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-600 text-white text-xs font-bold py-2 rounded-lg transition-colors"
            >
              Gerar Análise
            </button>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-gray-900 dark:text-white">
            Atividade Recente
          </h3>
          <button className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-700 dark:hover:text-indigo-300">
            Ver Tudo
          </button>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
          {transactions.slice(0, 3).map((t) => (
            <div
              key={t.id}
              className="p-4 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex gap-3 items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === "income" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400" : "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400"}`}
                >
                  {t.type === "income" ? (
                    <Wallet size={18} />
                  ) : (
                    <PieChart size={18} />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                    {t.description}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t.category}
                  </p>
                </div>
              </div>
              <span
                className={`font-semibold text-sm ${t.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-gray-900 dark:text-gray-100"}`}
              >
                {t.type === "income" ? "+" : "-"} R${" "}
                {t.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Goals Teaser */}
      {goals.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">
            Metas em Destaque
          </h3>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {goals.map((goal) => {
              const progress = Math.min(
                100,
                (goal.currentAmount / goal.targetAmount) * 100,
              );
              return (
                <div
                  key={goal.id}
                  className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 min-w-[200px] flex-shrink-0 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                      <Target size={18} style={{ color: goal.color }} />
                    </div>
                    <span className="text-xs font-bold text-gray-400">
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-100 text-sm mb-1 truncate">
                    {goal.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                    R$ {goal.currentAmount} de R$ {goal.targetAmount}
                  </p>
                  <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: goal.color,
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
