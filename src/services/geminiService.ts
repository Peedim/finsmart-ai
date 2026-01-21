/// <reference types="vite/client" />
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Goal, BudgetItem } from "../types";
import { z } from "zod";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Schema de validação
const ReceiptSchema = z.object({
  amount: z.number(),
  description: z.string(),
  category: z.string(),
});

// Modelo unificado: gemini-2.0-flash é rápido, inteligente e aceita imagens.
// É a escolha mais segura para evitar erros de cota (429).
const MODEL_NAME = "gemini-2.0-flash";

export const getFinancialAdvice = async (
  transactions: Transaction[],
  goals: Goal[]
): Promise<string> => {
  if (!ai) return "Chave de API não configurada.";

  const prompt = `
    Analise os seguintes dados financeiros:
    Transações: ${JSON.stringify(transactions.slice(0, 50))}
    Metas: ${JSON.stringify(goals)}

    Forneça um resumo estratégico conciso de 3 pontos com conselhos financeiros acionáveis.
    Foque nos hábitos de consumo, taxa de poupança e viabilidade das metas.
    Dirija-se ao usuário diretamente.
    Responda em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Não foi possível gerar conselhos.";
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "Limite de uso da IA atingido ou serviço indisponível. Tente novamente em alguns instantes.";
  }
};

export const generateBudgetForecast = async (
  budgetItems: BudgetItem[],
  currentGoals: Goal[]
): Promise<string> => {
  if (!ai) return "Configure a chave de API para ver previsões.";

  const monthlyItems = budgetItems.filter(i => i.frequency === 'monthly');
  const annualItems = budgetItems.filter(i => i.frequency === 'annual');

  const prompt = `
    Atue como um analista financeiro preditivo rigoroso.
    Dados:
    Mensais: ${JSON.stringify(monthlyItems)}
    Anuais: ${JSON.stringify(annualItems)}
    Metas: ${JSON.stringify(currentGoals)}

    Cálculo: Fluxo anual = (Receitas*12 + Anuais) - (Despesas*12 + Anuais).
    Saída: 1. Saldo final aprox. 2. Impacto das anuais. 3. Recomendação.
    Responda em texto corrido, PT-BR. Máx 90 palavras.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Não foi possível gerar previsão.";
  } catch (error) {
    return "Erro ao gerar previsão (Cota excedida).";
  }
};

export const parseReceiptImage = async (base64Image: string): Promise<{ amount: number; description: string; category: string } | null> => {
  if (!ai) return null;

  try {
    // gemini-2.0-flash aceita imagens nativamente
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Extract the total amount, the merchant name (as description), and a suggested category (e.g., Alimentação, Transporte, Contas) from this receipt. Return JSON. keys: amount, description, category. PT-BR.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
          },
        },
      },
    });

    const jsonText = response.text;
    if (jsonText) {
      const rawData = JSON.parse(jsonText);
      const validatedData = ReceiptSchema.parse(rawData);
      return validatedData;
    }
    return null;
  } catch (error) {
    console.error("Receipt Parsing Error:", error);
    return null;
  }
};

export const suggestCategory = async (description: string): Promise<string> => {
  if (!ai) return "Geral";
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Categorize em uma palavra (PT-BR): "${description}"`,
    });
    return response.text?.trim() || "Geral";
  } catch (e) {
    return "Geral";
  }
};