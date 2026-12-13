import { useSettingsStore } from '@/stores/settingsStore';
import type { AIProviderConfig, AIProviderType } from '@/lib/aiProviders';

export const AI_PROVIDER_PRESETS: Record<AIProviderType, { name: string; keyUrl: string; placeholder: string; defaultModel: string }> = {
    groq: {
        name: 'Groq',
        keyUrl: 'https://console.groq.com/keys',
        placeholder: 'gsk_...',
        defaultModel: 'openai/gpt-oss-20b'
    },
    gemini: {
        name: 'Google Gemini',
        keyUrl: 'https://aistudio.google.com/app/apikey',
        placeholder: 'AIzaSy...',
        defaultModel: 'gemini-flash-lite-latest'
    },
    openrouter: {
        name: 'OpenRouter',
        keyUrl: 'https://openrouter.ai/keys',
        placeholder: 'sk-or-v1-...',
        // The free router, because individual free models come and go.
        defaultModel: 'openrouter/free'
    },
    custom: {
        name: 'Custom (OpenAI Compatible)',
        keyUrl: '',
        placeholder: 'sk-...',
        defaultModel: 'llama3'
    }
};

export type OnboardingProvider = Exclude<AIProviderType, 'custom'>;

export const ONBOARDING_PROVIDER_ORDER: OnboardingProvider[] = ['gemini', 'groq', 'openrouter'];

export type KeyTestResult =
    | { ok: true; rateLimited?: boolean }
    | { ok: false; reason: 'invalid-key' | 'network' | 'error'; message: string };

/** Sends one tiny request, proving both the key and the model work. */
export async function testProviderKey(
    provider: Pick<AIProviderConfig, 'type' | 'apiKey' | 'model' | 'baseUrl'>
): Promise<KeyTestResult> {
    const { type, model, baseUrl } = provider;
    const key = provider.apiKey.trim();
    if (!key && type !== 'custom') return { ok: false, reason: 'invalid-key', message: 'API key is empty' };

    let url: string;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let body: unknown;

    if (type === 'gemini') {
        url = `https://generativelanguage.googleapis.com/v1beta/models/${model || AI_PROVIDER_PRESETS.gemini.defaultModel}:generateContent`;
        headers['x-goog-api-key'] = key;
        body = { contents: [{ role: 'user', parts: [{ text: 'Respond with OK' }] }] };
    } else {
        if (type === 'groq') url = 'https://api.groq.com/openai/v1/chat/completions';
        else if (type === 'openrouter') url = 'https://openrouter.ai/api/v1/chat/completions';
        else url = (baseUrl?.replace(/\/$/, '') || 'http://localhost:11434/v1') + '/chat/completions';
        if (key) headers.Authorization = `Bearer ${key}`;
        body = { model, messages: [{ role: 'user', content: 'Say OK' }], max_tokens: 5 };
    }

    try {
        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
        if (res.ok) return { ok: true };
        // A rate limit only happens after the key was accepted.
        if (res.status === 429) return { ok: true, rateLimited: true };

        const json = await res.json().catch(() => null);
        const message: string = json?.error?.message || `Error ${res.status}`;
        const invalidKey = res.status === 401 || res.status === 403 || /api key not valid/i.test(message);
        return { ok: false, reason: invalidKey ? 'invalid-key' : 'error', message };
    } catch (e) {
        return { ok: false, reason: 'network', message: e instanceof Error ? e.message : 'Connection failed' };
    }
}

/** Stores a key that passed the test and makes that provider the first one tried. */
export function saveVerifiedProvider(type: OnboardingProvider, apiKey: string): void {
    const { aiProviders, setAIProviders, addAIProvider } = useSettingsStore.getState();
    const preset = AI_PROVIDER_PRESETS[type];
    const values = { apiKey: apiKey.trim(), model: preset.defaultModel, enabled: true };
    const existing = aiProviders.find(p => p.type === type);

    if (!existing) addAIProvider({ name: preset.name, type, ...values });
    const list = useSettingsStore.getState().aiProviders;
    const target = existing ?? list[list.length - 1];
    setAIProviders([{ ...target, ...values }, ...list.filter(p => p.id !== target.id)]);
}

export type EntryChoice = 'ai' | 'manual';

/** Applies the entry method picked during onboarding. */
export function finishOnboardingChoice(choice: EntryChoice): void {
    const { aiProviders, setAIMode, setQuickAddMode } = useSettingsStore.getState();
    if (choice === 'manual') {
        setQuickAddMode('single');
        return;
    }
    setAIMode('online');
    // Without a key, Smart Note can't run yet, so the main button stays on the normal form.
    setQuickAddMode(aiProviders.some(p => p.enabled && p.apiKey.trim()) ? 'ai' : 'single');
}
