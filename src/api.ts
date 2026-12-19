// Cliente de modelo conectado (opcional): qualquer API compatível com
// OpenAI Chat Completions. A chave fica só no aparelho do usuário.
import { SYSTEM_PROMPT, MODES, type ModeId } from './brain';

export interface ProviderPreset {
  id: string;
  name: string;
  endpoint: string;
  model: string;
  hint: string;
}

export const PRESETS: ProviderPreset[] = [
  { id: 'gemini', name: 'Gemini (Google AI Studio)', endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-3.5-flash-lite', hint: 'Chave grátis em aistudio.google.com/apikey — cole só aqui no app' },
  { id: 'groq', name: 'Groq (grátis)', endpoint: 'https://api.groq.com/openai/v1/chat/completions', model: 'openai/gpt-oss-120b', hint: 'Chave grátis em console.groq.com' },
  { id: 'openai', name: 'OpenAI', endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini', hint: 'Chave em platform.openai.com' },
  { id: 'openrouter', name: 'OpenRouter', endpoint: 'https://openrouter.ai/api/v1/chat/completions', model: 'meta-llama/llama-3.3-70b-instruct:free', hint: 'Modelos grátis em openrouter.ai' },
  { id: 'ollama', name: 'Ollama (local)', endpoint: 'http://localhost:11434/v1/chat/completions', model: 'llama3.1', hint: 'Roda no seu PC, sem chave' },
  { id: 'custom', name: 'Personalizado', endpoint: '', model: '', hint: 'Qualquer endpoint compatível com OpenAI' },
];

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ApiSettings {
  providerId: string;
  endpoint: string;
  model: string;
  useApi: boolean;
}

export const DEFAULT_SETTINGS: ApiSettings = {
  providerId: 'gemini',
  endpoint: PRESETS[0].endpoint,
  model: PRESETS[0].model,
  useApi: false,
};

export async function askModel(
  settings: ApiSettings,
  apiKey: string,
  mode: ModeId,
  memories: string[],
  history: ChatMessage[],
  input: string
): Promise<string> {
  const modeName = MODES.find((m) => m.id === mode)?.name ?? 'Analista';
  const system =
    SYSTEM_PROMPT +
    ` Modo atual: ${modeName}.` +
    (memories.length ? ` Memórias do usuário (use com naturalidade): ${memories.join(' | ')}` : '');
  const messages = [
    { role: 'system', content: system },
    ...history.slice(-12).map((m) => ({ role: m.role, content: m.text })),
    { role: 'user', content: input },
  ];
  const res = await fetch(settings.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({ model: settings.model, messages, temperature: 0.7 }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}${body ? ` — ${body.slice(0, 160)}` : ''}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Resposta vazia do modelo.');
  return text;
}
