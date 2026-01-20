import React, { useState, useEffect, useMemo } from 'react';
import { LayoutDashboard, Wallet, PieChart, Target, User, Plus, CalendarClock, Filter, Moon, Sun, ChevronRight, Settings, LogOut, Shield } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { Planning } from './components/Planning';
import { Reports } from './components/Reports';
import { AppView, Transaction, Goal, BudgetItem, Alert } from './types';
import { getFinancialAdvice } from './services/geminiService';

// Mock Data
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', amount: 3500, description: 'Salário Mensal', category: 'Salário', type: 'income', date: '2023-10-01' },
  { id: '2', amount: 1200, description: 'Aluguel', category: 'Habitação', type: 'expense', date: '2023-10-02' },
  { id: '3', amount: 85.50, description: 'Supermercado', category: 'Alimentação', type: 'expense', date: '2023-10-05' },
  { id: '4', amount: 45.00, description: 'Posto de Gasolina', category: 'Transporte', type: 'expense', date: '2023-10-06' },
  { id: '5', amount: 120.00, description: 'Projeto Freelance', category: 'Freelance', type: 'income', date: '2023-10-08' },
];

const INITIAL_GOALS: Goal[] = [
  { id: '1', name: 'Reserva de Emergência', targetAmount: 10000, currentAmount: 6500, deadline: '2024-01-01', color: '#6366F1' },
  { id: '2', name: 'Viagem de Férias', targetAmount: 2000, currentAmount: 800, deadline: '2024-06-01', color: '#F59E0B' },
];

const INITIAL_BUDGET: BudgetItem[] = [
  { id: '1', name: 'Salário', amount: 3500, type: 'income', category: 'fixed', frequency: 'monthly' },
  { id: '2', name: 'Aluguel', amount: 1200, type: 'expense', category: 'fixed', frequency: 'monthly' },
  { id: '3', name: 'Mercado', amount: 800, type: 'expense', category: 'variable', frequency: 'monthly' },
  { id: '4', name: 'IPTU', amount: 1200, type: 'expense', category: 'fixed', frequency: 'annual' },
  { id: '5', name: 'Bônus Anual', amount: 5000, type: 'income', category: 'variable', frequency: 'annual' },
];

function App() {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(INITIAL_BUDGET);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [financialAdvice, setFinancialAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  
  // Transactions Filter
  const [onlyInstallments, setOnlyInstallments] = useState(false);

  // Toggle Theme
  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  // Alert Generation Logic
  useEffect(() => {
    const newAlerts: Alert[] = [];
    const today = new Date();
    
    // Window for alerts
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const nextMonth = new Date();
    nextMonth.setDate(today.getDate() + 30);

    // Check for ending installments
    transactions.forEach(t => {
      if (t.installmentTotal && t.installmentCurrent && t.type === 'expense') {
        const tDate = new Date(t.date);
        
        // Alert: Installment due in next 7 days
        if (tDate >= today && tDate <= nextWeek) {
           newAlerts.push({
             id: `due-${t.id}`,
             title: 'Pagamento Próximo',
             message: `A parcela ${t.installmentCurrent}/${t.installmentTotal} de "${t.description.split('(')[0]}" vence em breve.`,
             type: 'info'
           });
        }

        // Alert: Installment plan ending (Celebratory)
        // Show only if it is the LAST installment AND it is happening within the next 30 days
        if (t.installmentCurrent === t.installmentTotal && tDate >= today && tDate <= nextMonth) {
           newAlerts.push({
             id: `end-${t.installmentId}`,
             title: '🎉 Liberdade Financeira!',
             message: `Boas notícias! Você está prestes a quitar "${t.description.split('(')[0]}". Em breve seu orçamento mensal terá um alívio!`,
             type: 'success'
           });
        }
      }
    });

    setAlerts(newAlerts);
  }, [transactions]);

  const handleAddTransaction = (data: any) => {
    const newTransactions: Transaction[] = [];
    const baseDate = new Date(data.date);

    if (data.installmentTotal && data.installmentTotal > 1) {
      const groupId = Math.random().toString(36).substr(2, 9);
      for (let i = 0; i < data.installmentTotal; i++) {
        const date = new Date(baseDate);
        date.setMonth(date.getMonth() + i);
        
        newTransactions.push({
          id: Math.random().toString(36).substr(2, 9),
          ...data,
          date: date.toISOString(),
          installmentTotal: data.installmentTotal,
          installmentCurrent: i + 1,
          installmentId: groupId,
          description: `${data.description} (${i + 1}/${data.installmentTotal})`
        });
      }
    } else {
      newTransactions.push({
        id: Math.random().toString(36).substr(2, 9),
        ...data
      });
    }

    setTransactions([...newTransactions, ...transactions]);
  };

  const handleAddBudgetItem = (item: BudgetItem) => {
    setBudgetItems([...budgetItems, item]);
  };

  const handleRemoveBudgetItem = (id: string) => {
    setBudgetItems(budgetItems.filter(item => item.id !== id));
  };

  const refreshAdvice = async () => {
    if (isLoadingAdvice) return;
    setIsLoadingAdvice(true);
    const advice = await getFinancialAdvice(transactions, goals);
    setFinancialAdvice(advice);
    setIsLoadingAdvice(false);
  };

  const installmentsSummary = useMemo(() => {
    const today = new Date();
    const futureInstallments = transactions.filter(t => 
      t.installmentTotal && 
      t.installmentTotal > 1 && 
      new Date(t.date) > today
    );
    
    const totalCommitted = futureInstallments.reduce((acc, curr) => acc + curr.amount, 0);
    const remainingCount = futureInstallments.length;
    
    return { totalCommitted, remainingCount };
  }, [transactions]);

  const sortedTransactions = useMemo(() => {
    let filtered = [...transactions];
    if (onlyInstallments) {
      filtered = filtered.filter(t => t.installmentTotal && t.installmentTotal > 1);
    }
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, onlyInstallments]);

  const renderContent = () => {
    switch (view) {
      case AppView.DASHBOARD:
        return <Dashboard 
          transactions={transactions} 
          goals={goals} 
          financialAdvice={financialAdvice}
          onRefreshAdvice={refreshAdvice}
          isLoadingAdvice={isLoadingAdvice}
          alerts={alerts}
        />;
      case AppView.PLANNING:
        return <Planning 
          goals={goals} 
          transactions={transactions}
          budgetItems={budgetItems}
          onAddBudgetItem={handleAddBudgetItem}
          onRemoveBudgetItem={handleRemoveBudgetItem}
        />;
      case AppView.REPORTS:
        return <Reports transactions={transactions} />;
      case AppView.TRANSACTIONS:
        return (
          <div className="space-y-4 pb-20">
            <header className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transações</h1>
              <button 
                onClick={() => setOnlyInstallments(!onlyInstallments)}
                className={`p-2 rounded-lg transition-colors ${onlyInstallments ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}
              >
                <Filter size={20} />
              </button>
            </header>

            {/* Installments Summary Card */}
            {installmentsSummary.totalCommitted > 0 && (
              <div className="bg-gradient-to-r from-purple-800 to-indigo-900 rounded-xl p-5 text-white shadow-lg mb-6">
                 <div className="flex items-center gap-3 mb-2">
                   <div className="p-2 bg-white/10 rounded-lg">
                      <CalendarClock size={20} className="text-purple-200" />
                   </div>
                   <h3 className="font-medium text-purple-100">Comprometido Futuro</h3>
                 </div>
                 <div className="flex justify-between items-end">
                    <div>
                      <p className="text-2xl font-bold">R$ {installmentsSummary.totalCommitted.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      <p className="text-xs text-purple-300 mt-1">{installmentsSummary.remainingCount} parcelas futuras pendentes</p>
                    </div>
                 </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
               {sortedTransactions.length === 0 ? (
                 <div className="p-8 text-center text-gray-400 dark:text-gray-500 text-sm">Nenhuma transação encontrada.</div>
               ) : (
                 sortedTransactions.map(t => (
                   <div key={t.id} className="p-4 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex gap-3 items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400'}`}>
                          {t.type === 'income' ? <Wallet size={18} /> : <PieChart size={18} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900 dark:text-gray-100">{t.description}</p>
                            {t.installmentTotal && (
                              <span className="text-[10px] font-bold bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-300 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                                {t.installmentCurrent}/{t.installmentTotal}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{t.category} • {new Date(t.date).toLocaleDateString('pt-BR')}</p>
                        </div>
                      </div>
                      <span className={`font-semibold ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {t.type === 'income' ? '+' : '-'}R$ {t.amount.toFixed(2)}
                      </span>
                   </div>
                 ))
               )}
            </div>
          </div>
        );
      case AppView.PROFILE:
        return (
          <div className="space-y-6 pb-20">
             <header>
               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Perfil</h1>
               <p className="text-sm text-gray-500 dark:text-gray-400">Gerenciar conta e preferências</p>
             </header>

             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 flex items-center gap-4 border-b border-gray-50 dark:border-gray-700">
                   <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 text-xl font-bold">
                     JD
                   </div>
                   <div>
                     <h2 className="font-bold text-gray-900 dark:text-white text-lg">John Doe</h2>
                     <p className="text-gray-500 dark:text-gray-400 text-sm">membro desde 2023</p>
                   </div>
                </div>

                <div className="p-2">
                   {/* Dark Mode Toggle */}
                   <button 
                     onClick={toggleTheme}
                     className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors group"
                   >
                     <div className="flex items-center gap-3">
                       <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-600'}`}>
                          {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                       </div>
                       <div className="text-left">
                         <p className="font-medium text-gray-900 dark:text-white text-sm">Aparência</p>
                         <p className="text-xs text-gray-500 dark:text-gray-400">{isDarkMode ? 'Modo Escuro' : 'Modo Claro'}</p>
                       </div>
                     </div>
                     <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-200'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${isDarkMode ? 'translate-x-4' : 'translate-x-0'}`}></div>
                     </div>
                   </button>

                   <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                          <Settings size={20} />
                       </div>
                       <span className="font-medium text-gray-900 dark:text-white text-sm">Configurações Gerais</span>
                     </div>
                     <ChevronRight size={16} className="text-gray-400" />
                   </button>
                   
                   <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="p-2 rounded-lg bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300">
                          <Shield size={20} />
                       </div>
                       <span className="font-medium text-gray-900 dark:text-white text-sm">Privacidade e Dados</span>
                     </div>
                     <ChevronRight size={16} className="text-gray-400" />
                   </button>
                </div>
             </div>

             <button className="w-full py-3 text-rose-600 dark:text-rose-400 font-medium text-sm hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors flex items-center justify-center gap-2">
                <LogOut size={16} /> Sair da Conta
             </button>
          </div>
        );
      default:
        return <div className="p-10 text-center text-gray-500 dark:text-gray-400">Em construção</div>;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans max-w-md mx-auto relative shadow-2xl overflow-hidden md:rounded-3xl md:my-10 md:h-[800px] md:border-8 md:border-gray-800 transition-colors duration-200">
        
        {/* Main Content Area */}
        <main className="h-full overflow-y-auto p-6 scroll-smooth no-scrollbar">
          {renderContent()}
        </main>

        {/* Floating Action Button (FAB) */}
        {view !== AppView.PROFILE && (
          <div className="absolute bottom-24 right-6 z-30">
            <button 
              onClick={() => setShowAddTransaction(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white w-14 h-14 rounded-full shadow-lg shadow-indigo-300 dark:shadow-indigo-900 flex items-center justify-center transition-transform active:scale-95"
            >
              <Plus size={28} />
            </button>
          </div>
        )}

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 px-6 py-4 flex justify-between items-center z-20 transition-colors">
          <button 
            onClick={() => setView(AppView.DASHBOARD)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === AppView.DASHBOARD ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <LayoutDashboard size={24} strokeWidth={view === AppView.DASHBOARD ? 2.5 : 2} />
            <span className="text-[10px] font-medium">Início</span>
          </button>

          <button 
            onClick={() => setView(AppView.TRANSACTIONS)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === AppView.TRANSACTIONS ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <Wallet size={24} strokeWidth={view === AppView.TRANSACTIONS ? 2.5 : 2} />
            <span className="text-[10px] font-medium">Transações</span>
          </button>

          <button 
            onClick={() => setView(AppView.PLANNING)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === AppView.PLANNING ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <Target size={24} strokeWidth={view === AppView.PLANNING ? 2.5 : 2} />
            <span className="text-[10px] font-medium">Planos</span>
          </button>

          <button 
            onClick={() => setView(AppView.REPORTS)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === AppView.REPORTS ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <PieChart size={24} strokeWidth={view === AppView.REPORTS ? 2.5 : 2} />
            <span className="text-[10px] font-medium">Relat.</span>
          </button>

          <button 
            onClick={() => setView(AppView.PROFILE)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === AppView.PROFILE ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <User size={24} strokeWidth={view === AppView.PROFILE ? 2.5 : 2} />
            <span className="text-[10px] font-medium">Perfil</span>
          </button>
        </nav>

        {/* Modals */}
        {showAddTransaction && (
          <TransactionForm 
            onAdd={handleAddTransaction} 
            onClose={() => setShowAddTransaction(false)} 
          />
        )}
      </div>
    </div>
  );
}

export default App;