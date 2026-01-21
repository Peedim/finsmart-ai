import React, { useState, useRef } from "react";
import { TransactionType } from "../types";
import { Camera, Sparkles, X, Loader2, Upload, CreditCard } from "lucide-react";
import { parseReceiptImage, suggestCategory } from "../services/geminiService";

interface TransactionFormProps {
  onAdd: (data: {
    amount: number;
    description: string;
    type: TransactionType;
    category: string;
    date: string;
    installmentTotal?: number;
  }) => void;
  onClose: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  onAdd,
  onClose,
}) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentCount, setInstallmentCount] = useState("2");

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !category) return;

    onAdd({
      amount: parseFloat(amount),
      description,
      type,
      category,
      date: new Date().toISOString(),
      installmentTotal:
        type === "expense" && isInstallment
          ? parseInt(installmentCount)
          : undefined,
    });
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(",")[1];

      const result = await parseReceiptImage(base64Data);

      if (result) {
        setAmount(result.amount.toString());
        setDescription(result.description);
        setCategory(result.category);
        setType("expense");
      }
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSmartCategory = async () => {
    if (!description) return;
    setIsSuggesting(true);
    const result = await suggestCategory(description);
    setCategory(result);
    setIsSuggesting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 w-full md:w-96 rounded-t-2xl md:rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 transition-colors">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Nova Transação
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
          >
            <X size={24} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Scan Receipt Action */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="mb-6 border-2 border-dashed border-indigo-200 dark:border-indigo-700 rounded-xl p-4 flex flex-col items-center justify-center text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
        >
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileUpload}
          />
          {isProcessing ? (
            <div className="flex items-center gap-2">
              <Loader2 className="animate-spin" />
              <span>Analisando Recibo...</span>
            </div>
          ) : (
            <>
              <Camera className="mb-2" />
              <span className="text-sm font-medium">
                Escanear Recibo com IA
              </span>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
            <button
              type="button"
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${type === "expense" ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"}`}
              onClick={() => {
                setType("expense");
                setIsInstallment(false);
              }}
            >
              Despesa
            </button>
            <button
              type="button"
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${type === "income" ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"}`}
              onClick={() => {
                setType("income");
                setIsInstallment(false);
              }}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Valor {type === "expense" && isInstallment ? "(da parcela)" : ""}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                R$
              </span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Descrição
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              placeholder="ex: Café na Padaria"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Categoria
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Categoria"
                required
              />
              <button
                type="button"
                onClick={handleSmartCategory}
                disabled={!description || isSuggesting}
                className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 p-3 rounded-xl hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors disabled:opacity-50"
              >
                {isSuggesting ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Sparkles size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Installment Toggle */}
          {type === "expense" && (
            <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-xl border border-gray-100 dark:border-gray-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard
                    size={18}
                    className="text-gray-500 dark:text-gray-400"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Compra Parcelada?
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={isInstallment}
                    onChange={() => setIsInstallment(!isInstallment)}
                  />
                  <div className="w-11 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {isInstallment && (
                <div className="mt-3 animate-in slide-in-from-top-2">
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Número de Parcelas
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="48"
                    value={installmentCount}
                    onChange={(e) => setInstallmentCount(e.target.value)}
                    className="w-full px-4 py-2 bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white font-semibold py-3.5 rounded-xl hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none mt-4"
          >
            Salvar Transação
          </button>
        </form>
      </div>
    </div>
  );
};
