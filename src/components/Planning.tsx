import React, { useState, useMemo } from "react";
import { Goal, BudgetItem, Transaction } from "../types";
import {
  Plus,
  Target,
  Sparkles,
  TrendingUp,
  Calendar,
  CalendarRange,
  Trash2,
  X,
  CreditCard,
  ShieldCheck,
  PiggyBank,
} from "lucide-react";
import { generateBudgetForecast } from "../services/geminiService";

interface PlanningProps {
  goals: Goal[];
  budgetItems: BudgetItem[];
  transactions: Transaction[];
  onAddBudgetItem: (item: BudgetItem) => void;
  onRemoveBudgetItem: (id: string) => void;
}

export const Planning: React.FC<PlanningProps> = ({
  goals,
  budgetItems,
  transactions,
  onAddBudgetItem,
  onRemoveBudgetItem,
}) => {
  const [activeTab, setActiveTab] = useState<"monthly" | "annual">("monthly");
  const [showAddModal, setShowAddModal] = useState(false);
  const [forecast, setForecast] = useState<string | null>(null);
  const [isForecasting, setIsForecasting] = useState(false);

  // Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemAmount, setNewItemAmount] = useState("");
  const [newItemType, setNewItemType] = useState<"income" | "expense">(
    "expense",
  );
  const [newItemCategory, setNewItemCategory] = useState<"fixed" | "variable">(
    "fixed",
  );

  // New State for Auto Reserve
  const [createAutoReserve, setCreateAutoReserve] = useState(false);

  // Items to display in the list (filtered by tab)
  const listItems = useMemo(() => {
    return budgetItems.filter((item) => item.frequency === activeTab);
  }, [budgetItems, activeTab]);

  // Calculation Logic
  const summary = useMemo(() => {
    // 1. Calculate Monthly Totals
    const monthlyIncome = budgetItems
      .filter((i) => i.frequency === "monthly" && i.type === "income")
      .reduce((acc, c) => acc + c.amount, 0);

    const monthlyExpense = budgetItems
      .filter((i) => i.frequency === "monthly" && i.type === "expense")
      .reduce((acc, c) => acc + c.amount, 0);

    // 2. Calculate Annual Specific Items Totals
    const annualIncomeItems = budgetItems
      .filter((i) => i.frequency === "annual" && i.type === "income")
      .reduce((acc, c) => acc + c.amount, 0);

    const annualExpenseItems = budgetItems
      .filter((i) => i.frequency === "annual" && i.type === "expense")
      .reduce((acc, c) => acc + c.amount, 0);

    if (activeTab === "monthly") {
      // Monthly view: Just the monthly items
      return {
        income: monthlyIncome,
        expense: monthlyExpense,
        balance: monthlyIncome - monthlyExpense,
      };
    } else {
      // Annual view: (Monthly * 12) + Annual Items
      const totalAnnualIncome = monthlyIncome * 12 + annualIncomeItems;
      const totalAnnualExpense = monthlyExpense * 12 + annualExpenseItems;

      return {
        income: totalAnnualIncome,
        expense: totalAnnualExpense,
        balance: totalAnnualIncome - totalAnnualExpense,
      };
    }
  }, [budgetItems, activeTab]);

  // Logic to group installments for the Annual View
  const installmentGroups = useMemo(() => {
    const groups: Record<
      string,
      {
        description: string;
        total: number;
        paid: number;
        totalAmount: number;
        paidAmount: number;
      }
    > = {};

    transactions.forEach((t) => {
      if (t.installmentId && t.installmentTotal) {
        if (!groups[t.installmentId]) {
          groups[t.installmentId] = {
            description: t.description.split("(")[0].trim(),
            total: t.installmentTotal,
            paid: 0,
            totalAmount: t.amount * t.installmentTotal,
            paidAmount: 0,
          };
        }
        // Assume past or today is paid
        if (new Date(t.date) <= new Date()) {
          groups[t.installmentId].paid += 1;
          groups[t.installmentId].paidAmount += t.amount;
        }
      }
    });
    return Object.values(groups);
  }, [transactions]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemAmount) return;

    const amount = parseFloat(newItemAmount);

    onAddBudgetItem({
      id: Math.random().toString(36).substr(2, 9),
      name: newItemName,
      amount: amount,
      type: newItemType,
      category: newItemCategory as any,
      frequency: activeTab,
    });

    // Auto Reserve Logic
    if (
      activeTab === "annual" &&
      newItemType === "expense" &&
      createAutoReserve
    ) {
      onAddBudgetItem({
        id: Math.random().toString(36).substr(2, 9),
        name: `Reserva: ${newItemName}`,
        amount: parseFloat((amount / 12).toFixed(2)),
        type: "expense",
        category: "reserve",
        frequency: "monthly",
      });
    }

    setNewItemName("");
    setNewItemAmount("");
    setCreateAutoReserve(false);
    setShowAddModal(false);
    setForecast(null);
  };

  const handleGenerateForecast = async () => {
    setIsForecasting(true);
    const result = await generateBudgetForecast(budgetItems, goals);
    setForecast(result);
    setIsForecasting(false);
  };

  const createReserve = (name: string, totalAmount: number) => {
    // Create a monthly reserve item (simple logic: total / 12 for annual items)
    onAddBudgetItem({
      id: Math.random().toString(36).substr(2, 9),
      name: `Reserva: ${name}`,
      amount: parseFloat((totalAmount / 12).toFixed(2)),
      type: "expense",
      category: "reserve",
      frequency: "monthly",
    });
    setActiveTab("monthly"); // Switch to monthly to show the new reserve
  };

  return (
    <div className="space-y-6 pb-20 relative">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Planejamento
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Defina seu futuro financeiro
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
        <button
          onClick={() => setActiveTab("monthly")}
          className={`flex-1 py-2.5 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${
            activeTab === "monthly"
              ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
          }`}
        >
          <Calendar size={16} />
          Mensal
        </button>
        <button
          onClick={() => setActiveTab("annual")}
          className={`flex-1 py-2.5 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${
            activeTab === "annual"
              ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
          }`}
        >
          <CalendarRange size={16} />
          Anual (Projeção)
        </button>
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-950 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 p-6 opacity-5">
          <TrendingUp size={100} />
        </div>
        <div className="relative z-10">
          <p className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-1">
            {activeTab === "monthly"
              ? "Fluxo de Caixa Mensal"
              : "Projeção Anual Completa"}
          </p>
          <h2
            className={`text-3xl font-bold mb-4 ${summary.balance < 0 ? "text-rose-400" : "text-emerald-400"}`}
          >
            R${" "}
            {summary.balance.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })}
          </h2>

          <div className="flex gap-6 text-sm">
            <div>
              <p className="text-gray-400 text-xs">
                Entradas {activeTab === "annual" && "(12x + Anuais)"}
              </p>
              <p className="font-semibold text-emerald-300">
                R$ {summary.income.toLocaleString("pt-BR")}
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-xs">
                Saídas {activeTab === "annual" && "(12x + Anuais)"}
              </p>
              <p className="font-semibold text-rose-300">
                R$ {summary.expense.toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Prediction */}
      <div className="bg-indigo-600 dark:bg-indigo-900 rounded-xl p-5 text-white shadow-lg shadow-indigo-200 dark:shadow-none transition-colors">
        <div className="flex items-start gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Sparkles size={20} className="text-yellow-300" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm mb-1">Previsão Inteligente</h3>
            {forecast ? (
              <p className="text-xs text-indigo-100 leading-relaxed animate-in fade-in">
                {forecast}
              </p>
            ) : (
              <p className="text-xs text-indigo-100">
                A IA analisa seus gastos mensais (projetados para o ano) e
                despesas anuais fixas.
              </p>
            )}
            {!forecast && (
              <button
                onClick={handleGenerateForecast}
                disabled={isForecasting}
                className="mt-3 bg-white text-indigo-600 dark:bg-indigo-100 dark:text-indigo-800 text-xs font-bold px-3 py-1.5 rounded-full hover:bg-indigo-50 transition-colors disabled:opacity-70"
              >
                {isForecasting ? "Analisando..." : "Gerar Previsão Anual"}
              </button>
            )}
            {forecast && (
              <button
                onClick={() => setForecast(null)}
                className="mt-2 text-[10px] text-indigo-200 underline"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Annual Installment Overview (Only in Annual Tab) */}
      {activeTab === "annual" && installmentGroups.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <CreditCard size={18} className="text-purple-500" />
            Compras Parceladas Ativas
          </h3>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 space-y-4">
            {installmentGroups.map((group, idx) => {
              const percent = (group.paid / group.total) * 100;
              return (
                <div
                  key={idx}
                  className="border-b border-gray-50 dark:border-gray-700 last:border-0 pb-3 last:pb-0"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                      {group.description}
                    </span>
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400">
                      {group.paid}/{group.total} pagas
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 mb-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Restante: R${" "}
                      {(group.totalAmount - group.paidAmount).toLocaleString(
                        "pt-BR",
                      )}
                    </span>
                    {percent < 100 && (
                      <button
                        onClick={() =>
                          createReserve(
                            group.description,
                            group.totalAmount - group.paidAmount,
                          )
                        }
                        className="text-[10px] bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 px-2 py-1 rounded border border-purple-100 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/50"
                      >
                        Criar Reserva
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Budget Lists */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800 dark:text-gray-100">
            Itens do Planejamento {activeTab === "monthly" ? "Mensal" : "Anual"}
          </h3>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 px-3 py-1.5 rounded-full font-medium hover:bg-indigo-200 dark:hover:bg-indigo-800 flex items-center gap-1 transition-colors"
          >
            <Plus size={14} /> Adicionar
          </button>
        </div>

        {listItems.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
            <p className="text-gray-400 dark:text-gray-500 text-sm">
              Nenhum item planejado ainda.
            </p>
            <p className="text-gray-300 dark:text-gray-600 text-xs mt-1">
              Adicione receitas ou despesas{" "}
              {activeTab === "monthly" ? "mensais" : "anuais"}.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden transition-colors">
            {listItems.map((item) => (
              <div
                key={item.id}
                className="p-4 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-8 rounded-full ${item.category === "reserve" ? "bg-orange-400" : item.type === "income" ? "bg-emerald-400" : "bg-rose-400"}`}
                  ></div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                      {item.name}
                    </p>
                    <div className="flex gap-2">
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wide ${item.category === "reserve" ? "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300 font-bold" : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"}`}
                      >
                        {item.category === "fixed"
                          ? "Fixo"
                          : item.category === "reserve"
                            ? "Reserva"
                            : "Variável"}
                      </span>
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 capitalize">
                        {item.type === "income" ? "Receita" : "Despesa"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span
                      className={`font-semibold text-sm ${item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-gray-700 dark:text-gray-300"}`}
                    >
                      {item.type === "income" ? "+" : "-"} R${" "}
                      {item.amount.toLocaleString("pt-BR")}
                    </span>
                    {/* Button to convert annual to monthly reserve */}
                    {item.frequency === "annual" && item.type === "expense" && (
                      <div
                        onClick={() => createReserve(item.name, item.amount)}
                        className="text-[10px] text-indigo-500 dark:text-indigo-400 cursor-pointer hover:underline mt-0.5"
                      >
                        Gerar Reserva Mensal
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveBudgetItem(item.id)}
                    className="text-gray-300 dark:text-gray-600 hover:text-rose-500 dark:hover:text-rose-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Novo Item ({activeTab === "monthly" ? "Mensal" : "Anual"})
              </h3>
              <button onClick={() => setShowAddModal(false)}>
                <X size={20} className="text-gray-400 dark:text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                  Nome
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Ex: Aluguel, IPTU, Freelance"
                  className="w-full mt-1 p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                  Valor Estimado
                </label>
                <input
                  type="number"
                  value={newItemAmount}
                  onChange={(e) => setNewItemAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full mt-1 p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Tipo
                  </label>
                  <select
                    value={newItemType}
                    onChange={(e: any) => setNewItemType(e.target.value)}
                    className="w-full mt-1 p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  >
                    <option value="expense">Despesa</option>
                    <option value="income">Receita</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Categoria
                  </label>
                  <select
                    value={newItemCategory}
                    onChange={(e: any) => setNewItemCategory(e.target.value)}
                    className="w-full mt-1 p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                  >
                    <option value="fixed">Fixo (ex: IPTU)</option>
                    <option value="variable">Variável</option>
                    <option value="reserve">Reserva</option>
                  </select>
                </div>
              </div>

              {/* Auto Reserve Toggle */}
              {activeTab === "annual" && newItemType === "expense" && (
                <div className="flex items-start gap-3 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl border border-orange-100 dark:border-orange-900/30 transition-all animate-in slide-in-from-top-2">
                  <div className="mt-0.5 text-orange-500 dark:text-orange-400">
                    <PiggyBank size={18} />
                  </div>
                  <div className="flex-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={createAutoReserve}
                        onChange={(e) => setCreateAutoReserve(e.target.checked)}
                        className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
                      />
                      <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Reserva Automática
                      </span>
                    </label>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-snug">
                      Adicionar automaticamente
                      <strong className="text-orange-600 dark:text-orange-400">
                        {" "}
                        R${" "}
                        {newItemAmount
                          ? (parseFloat(newItemAmount) / 12).toFixed(2)
                          : "0.00"}
                        /mês{" "}
                      </strong>
                      ao planejamento mensal para cobrir este gasto.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl mt-2 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                Adicionar ao Planejamento
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
