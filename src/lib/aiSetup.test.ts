import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSettingsStore } from '@/stores/settingsStore';
import { getSmartNoteAvailability } from '@/services/smartNoteParser';
import {
    AI_PROVIDER_PRESETS,
    ONBOARDING_PROVIDER_ORDER,
    finishOnboardingChoice,
    saveVerifiedProvider,
    testProviderKey,
} from './aiSetup';

const respond = (status: number, body: unknown = {}) =>
    vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
    useSettingsStore.setState({ aiProviders: [], geminiApiKey: '', aiMode: 'offline', quickAddMode: 'single' });
});

afterEach(() => vi.unstubAllGlobals());

describe('provider presets', () => {
    it('offers Gemini, then Groq, then OpenRouter', () => {
        expect(ONBOARDING_PROVIDER_ORDER).toEqual(['gemini', 'groq', 'openrouter']);
    });

    it('does not default to retired models', () => {
        expect(AI_PROVIDER_PRESETS.gemini.defaultModel).toBe('gemini-flash-lite-latest');
        expect(AI_PROVIDER_PRESETS.openrouter.defaultModel).toBe('openrouter/free');
    });
});

describe('testProviderKey', () => {
    it('sends the Gemini key in a header, not the URL', async () => {
        const fetchMock = respond(200);
        vi.stubGlobal('fetch', fetchMock);

        expect(await testProviderKey({ type: 'gemini', apiKey: ' abc ', model: 'm1' })).toEqual({ ok: true });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toContain('/models/m1:generateContent');
        expect(url).not.toContain('abc');
        expect(init.headers['x-goog-api-key']).toBe('abc');
    });

    it.each([
        ['groq', 'https://api.groq.com/openai/v1/chat/completions'],
        ['openrouter', 'https://openrouter.ai/api/v1/chat/completions'],
    ] as const)('calls the %s chat endpoint with a bearer key', async (type, endpoint) => {
        const fetchMock = respond(200);
        vi.stubGlobal('fetch', fetchMock);

        await testProviderKey({ type, apiKey: 'abc', model: 'm1' });

        expect(fetchMock.mock.calls[0][0]).toBe(endpoint);
        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
    });

    it('uses the custom base URL', async () => {
        const fetchMock = respond(200);
        vi.stubGlobal('fetch', fetchMock);

        await testProviderKey({ type: 'custom', apiKey: '', model: 'm1', baseUrl: 'http://box/v1/' });

        expect(fetchMock.mock.calls[0][0]).toBe('http://box/v1/chat/completions');
    });

    it('rejects an empty key without calling the network', async () => {
        const fetchMock = respond(200);
        vi.stubGlobal('fetch', fetchMock);

        expect(await testProviderKey({ type: 'groq', apiKey: '  ', model: 'm1' })).toMatchObject({ ok: false, reason: 'invalid-key' });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([
        [401, 'Invalid API Key'],
        [403, 'Forbidden'],
        [400, 'API key not valid. Please pass a valid API key.'],
    ])('reports %i as an invalid key', async (status, message) => {
        vi.stubGlobal('fetch', respond(status, { error: { message } }));

        expect(await testProviderKey({ type: 'gemini', apiKey: 'abc', model: 'm1' })).toEqual({ ok: false, reason: 'invalid-key', message });
    });

    it('accepts a key that is only rate limited', async () => {
        vi.stubGlobal('fetch', respond(429));

        expect(await testProviderKey({ type: 'groq', apiKey: 'abc', model: 'm1' })).toEqual({ ok: true, rateLimited: true });
    });

    it('reports other server errors with their message', async () => {
        vi.stubGlobal('fetch', respond(404, { error: { message: 'model not found' } }));

        expect(await testProviderKey({ type: 'groq', apiKey: 'abc', model: 'm1' })).toEqual({ ok: false, reason: 'error', message: 'model not found' });
    });

    it('reports a failed connection', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

        expect(await testProviderKey({ type: 'groq', apiKey: 'abc', model: 'm1' })).toEqual({ ok: false, reason: 'network', message: 'Failed to fetch' });
    });
});

describe('saveVerifiedProvider', () => {
    it('adds the provider with its default model so Smart Notes can use it', () => {
        saveVerifiedProvider('groq', ' gsk_1 ');

        expect(useSettingsStore.getState().aiProviders).toMatchObject([
            { type: 'groq', apiKey: 'gsk_1', model: AI_PROVIDER_PRESETS.groq.defaultModel, enabled: true },
        ]);
        useSettingsStore.setState({ aiMode: 'online' });
        expect(getSmartNoteAvailability()).toBe('ready');
    });

    it('updates an existing provider of the same type and makes it primary', () => {
        saveVerifiedProvider('gemini', 'old');
        saveVerifiedProvider('groq', 'gsk_1');
        saveVerifiedProvider('gemini', 'new');

        const providers = useSettingsStore.getState().aiProviders;
        expect(providers.map(p => [p.type, p.apiKey])).toEqual([['gemini', 'new'], ['groq', 'gsk_1']]);
    });
});

describe('finishOnboardingChoice', () => {
    it('makes Smart Note the main action when AI is set up', () => {
        saveVerifiedProvider('gemini', 'abc');
        finishOnboardingChoice('ai');

        expect(useSettingsStore.getState()).toMatchObject({ aiMode: 'online', quickAddMode: 'ai' });
    });

    it('keeps the normal form as the main action when the key was skipped', () => {
        finishOnboardingChoice('ai');

        expect(useSettingsStore.getState()).toMatchObject({ aiMode: 'online', quickAddMode: 'single' });
    });

    it('leaves the AI engine alone for manual entry', () => {
        useSettingsStore.setState({ quickAddMode: 'ai' });
        finishOnboardingChoice('manual');

        expect(useSettingsStore.getState()).toMatchObject({ aiMode: 'offline', quickAddMode: 'single' });
    });
});
