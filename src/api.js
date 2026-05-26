// API layer – communication with OpenRouter and higher‑level helpers
import { getApiKey, removeApiKey } from './storage.js';
import { showApiKeyModal } from './ui.js';
import { currentPersona } from './state.js';
import { getCurrentHistory } from './chatHistory.js';

export const callOpenRouter = async messagesPayload => {
  const key = getApiKey();
  if (!key) {
    showApiKeyModal();
    throw new Error('API key not configured');
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b:free',
      messages: messagesPayload,
      max_tokens: 150
    })
  });

  if (res.status === 401) {
    removeApiKey();
    showApiKeyModal();
    throw new Error('Invalid API key');
  }

  const data = await res.json();
  return data.choices[0].message.content;
};

export const chatWithPersona = async userMessage => {
  const systemMsg = {
    role: 'system',
    content: `${currentPersona.systemPrompt}
    Respond in no more than three sentences.
    If the user sends an empty message, introduce yourself and respond with a friendly greeting.`
  };
  const history = getCurrentHistory().map(m => ({ role: m.role, content: m.content }));
  const recent = history.slice(-10);
  return await callOpenRouter([systemMsg, ...recent, { role: 'user', content: userMessage }]);
};

export const analyzeMessage = async userMessage => {
  const prompt = `Você é um professor de inglês. Analise a frase do aluno em busca de erros gramaticais, de vocabulário ou ortografia.
Retorne SOMENTE um JSON válido (sem markdown ou texto extra) no seguinte formato:
{
  "hasError": true/false,
  "correction": "frase corrigida (se houver erro) ou string vazia",
  "explanation": "explicação do erro em português",
  "flashcard": {
    "original": "frase original do aluno",
    "correction": "frase corrigida",
    "tip": "dica curta em português"
  }
}
Aluno: "${userMessage}"`;
  const systemMsg = { role: 'system', content: 'You are a helpful assistant that outputs only JSON.' };
  const text = await callOpenRouter([systemMsg, { role: 'user', content: prompt }]);
  try {
    const jsonStr = text.replace(/```json|```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Failed to parse analysis', e);
    return null;
  }
};
