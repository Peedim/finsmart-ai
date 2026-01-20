import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Goal, BudgetItem } from "../types";

const apiKey = process.env.API_KEY;
// Initialize securely - assumes API_KEY is present in env
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Uses Gemini 3 Pro with Thinking to analyze financial health and give complex advice.
 */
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
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 2048 }, // Using thinking for deep analysis
      },
    });
    return response.text || "Não foi possível gerar conselhos.";
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "Serviço de IA temporariamente indisponível.";
  }
};

/**
 * Gera uma previsão financeira baseada no planejamento inserido.
 */
export const generateBudgetForecast = async (
  budgetItems: BudgetItem[],
  currentGoals: Goal[]
): Promise<string> => {
  if (!ai) return "Configure a chave de API para ver previsões.";

  const monthlyItems = budgetItems.filter(i => i.frequency === 'monthly');
  const annualItems = budgetItems.filter(i => i.frequency === 'annual');

  const prompt = `
    Atue como um analista financeiro preditivo rigoroso.
    
    Dados do Planejamento:
    Itens Mensais (Receitas/Despesas): ${JSON.stringify(monthlyItems)}
    Itens Anuais Fixos (Receitas/Despesas): ${JSON.stringify(annualItems)}
    Metas: ${JSON.stringify(currentGoals)}

    TAREFA DE CÁLCULO (Mental):
    1. Calcule o Fluxo de Caixa Anual Projetado = (Soma das Receitas Mensais * 12 + Soma das Receitas Anuais) - (Soma das Despesas Mensais * 12 + Soma das Despesas Anuais).
    
    SAÍDA ESPERADA:
    Com base no cálculo acima:
    1. Diga o valor aproximado que sobrará (ou faltará) ao final de 12 meses.
    2. Avalie se as despesas anuais fixas estão comprometendo o orçamento mensal.
    3. Dê uma recomendação prática.

    Responda em texto corrido, tom encorajador mas realista, em Português do Brasil. Máximo de 90 palavras.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 1024 },
      },
    });
    return response.text || "Não foi possível gerar previsão.";
  } catch (error) {
    return "Erro ao gerar previsão inteligente.";
  }
};

/**
 * Uses Gemini 2.5 Flash Image to extract data from receipt images.
 */
export const parseReceiptImage = async (base64Image: string): Promise<{ amount: number; description: string; category: string } | null> => {
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Extract the total amount, the merchant name (as description), and a suggested category (e.g., Alimentação, Transporte, Contas) from this receipt. Return JSON. IMPORTANT: Ensure description and category are in Portuguese (PT-BR).",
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
      return JSON.parse(jsonText);
    }
    return null;
  } catch (error) {
    console.error("Receipt Parsing Error:", error);
    return null;
  }
};

/**
 * Uses Gemini 3 Flash for fast categorization of text.
 */
export const suggestCategory = async (description: string): Promise<string> => {
  if (!ai) return "Geral";
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Categorize esta descrição de transação em uma palavra em Português (ex: Alimentação, Transporte, Salário, Contas, Lazer): "${description}"`,
    });
    return response.text?.trim() || "Geral";
  } catch (e) {
    return "Geral";
  }
};