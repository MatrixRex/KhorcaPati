import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ClipboardPaste, ExternalLink, Loader2 } from 'lucide-react';
import {
    AI_PROVIDER_PRESETS,
    ONBOARDING_PROVIDER_ORDER,
    saveVerifiedProvider,
    testProviderKey,
    type OnboardingProvider,
} from '@/lib/aiSetup';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const GUIDES = {
    gemini: {
        open: 'onboardingGeminiOpen',
        steps: ['onboardingGeminiStep1', 'onboardingGeminiStep2', 'onboardingGeminiStep3'],
        note: 'onboardingGeminiNote',
    },
    groq: {
        open: 'onboardingGroqOpen',
        steps: ['onboardingGroqStep1', 'onboardingGroqStep2', 'onboardingGroqStep3'],
        note: 'onboardingGroqNote',
    },
    openrouter: {
        open: 'onboardingOpenRouterOpen',
        steps: ['onboardingOpenRouterStep1', 'onboardingOpenRouterStep2', 'onboardingOpenRouterStep3'],
        note: 'onboardingOpenRouterNote',
    },
} as const;

type Status = { state: 'idle' | 'testing' | 'ok' } | { state: 'error'; text: string };

interface KeyFormProps {
    provider: OnboardingProvider;
    onStatus: (verified: boolean) => void;
}

/** Instructions and key field for one provider; remounted when the provider changes. */
function KeyForm({ provider, onStatus }: KeyFormProps) {
    const { t } = useTranslation();
    const savedKey = useSettingsStore(s => s.aiProviders.find(p => p.type === provider)?.apiKey ?? '');
    const [draft, setDraft] = useState(savedKey);
    const [status, setStatus] = useState<Status>({ state: savedKey ? 'ok' : 'idle' });
    // Only the latest check may report back, so an edited key can't show an older result.
    const latestCheck = useRef(0);
    const preset = AI_PROVIDER_PRESETS[provider];
    const guide = GUIDES[provider];

    const edit = (value: string) => {
        latestCheck.current++;
        setDraft(value);
        setStatus({ state: 'idle' });
        onStatus(false);
    };

    const check = async (value: string) => {
        const key = value.trim();
        if (!key) return;
        const id = ++latestCheck.current;
        setDraft(key);
        setStatus({ state: 'testing' });
        onStatus(false);

        const result = await testProviderKey({ type: provider, apiKey: key, model: preset.defaultModel });
        if (id !== latestCheck.current) return;

        if (result.ok) {
            saveVerifiedProvider(provider, key);
            setStatus({ state: 'ok' });
            onStatus(true);
            return;
        }
        const text =
            result.reason === 'invalid-key' ? t('onboardingKeyInvalid')
                : result.reason === 'network' ? t('onboardingKeyNetwork')
                    : t('onboardingKeyError', { error: result.message });
        setStatus({ state: 'error', text });
    };

    const paste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text.trim()) await check(text);
            else setStatus({ state: 'error', text: t('onboardingPasteFailed') });
        } catch {
            setStatus({ state: 'error', text: t('onboardingPasteFailed') });
        }
    };

    return (
        <div className="space-y-4">
            <Button asChild variant="outline" className="w-full h-11 rounded-lg font-bold text-sm border-primary/40 active:scale-95 transition-all duration-200">
                <a href={preset.keyUrl} target="_blank" rel="noreferrer">
                    {t(guide.open)} <ExternalLink className="w-4 h-4 ml-1.5" />
                </a>
            </Button>

            <ol className="space-y-2">
                {guide.steps.map((step, i) => (
                    <li key={step} className="flex gap-2.5 text-xs font-medium text-foreground">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-black text-primary">
                            {i + 1}
                        </span>
                        <span className="pt-0.5">{t(step)}</span>
                    </li>
                ))}
            </ol>
            <p className="text-[11px] text-muted-foreground font-medium">{t(guide.note)}</p>

            <form
                className="flex gap-2"
                onSubmit={e => {
                    e.preventDefault();
                    check(draft);
                }}
            >
                <Input
                    type="password"
                    autoComplete="off"
                    value={draft}
                    onChange={e => edit(e.target.value)}
                    onPaste={e => {
                        const text = e.clipboardData.getData('text');
                        if (!text.trim()) return;
                        e.preventDefault();
                        check(text);
                    }}
                    placeholder={t('onboardingKeyPlaceholder')}
                    aria-label={t('onboardingKeyPlaceholder')}
                    className="h-10 rounded-lg text-sm font-mono"
                />
                {draft.trim() && status.state === 'idle' ? (
                    <Button type="submit" className="h-10 shrink-0 active:scale-95 transition-all duration-200">
                        {t('onboardingKeyCheck')}
                    </Button>
                ) : (
                    <Button type="button" variant="outline" className="h-10 shrink-0 active:scale-95 transition-all duration-200" onClick={paste} disabled={status.state === 'testing'}>
                        <ClipboardPaste className="w-4 h-4 mr-1" /> {t('onboardingPaste')}
                    </Button>
                )}
            </form>

            <div aria-live="polite" className="text-xs font-semibold">
                {status.state === 'testing' && (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> {t('onboardingKeyChecking')}
                    </p>
                )}
                {status.state === 'ok' && (
                    <p className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" /> {t('onboardingKeyOk')}
                    </p>
                )}
                {status.state === 'error' && <p className="text-destructive">{status.text}</p>}
            </div>
        </div>
    );
}

interface AIKeyStepProps {
    provider: OnboardingProvider;
    onProviderChange: (provider: OnboardingProvider) => void;
    onNext: () => void;
    onBack: () => void;
}

export function AIKeyStep({ provider, onProviderChange, onNext, onBack }: AIKeyStepProps) {
    const { t } = useTranslation();
    const hasSavedKey = useSettingsStore(s => s.aiProviders.some(p => p.type === provider && p.apiKey.trim()));
    // False while the field has been edited or is being checked.
    const [isSettled, setIsSettled] = useState(true);
    const canContinue = hasSavedKey && isSettled;

    return (
        <div className="px-6 pt-4 pb-8 space-y-4">
            <div>
                <h2 className="text-2xl font-black text-gradient">{t('onboardingKeyTitle')}</h2>
                <p className="text-sm text-muted-foreground font-medium mt-1">{t('onboardingKeyDesc')}</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
                {ONBOARDING_PROVIDER_ORDER.map(id => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={provider === id}
                        onClick={() => {
                            setIsSettled(true);
                            onProviderChange(id);
                        }}
                        className={cn(
                            'h-11 rounded-lg border-2 px-1 text-xs font-bold active:scale-95 transition-all duration-200',
                            provider === id ? 'border-primary bg-primary/10 text-foreground ring-2 ring-primary/20' : 'border-muted text-muted-foreground'
                        )}
                    >
                        {AI_PROVIDER_PRESETS[id].name.replace('Google ', '')}
                    </button>
                ))}
            </div>

            <KeyForm key={provider} provider={provider} onStatus={setIsSettled} />

            <div className="flex gap-2">
                <Button type="button" variant="ghost" className="h-12 rounded-lg font-bold text-sm active:scale-95 transition-all duration-200" onClick={onBack}>
                    ← {t('onboardingBack')}
                </Button>
                <Button
                    type="button"
                    variant={canContinue ? 'default' : 'outline'}
                    className="flex-1 h-12 rounded-lg font-bold text-sm active:scale-95 transition-all duration-200"
                    onClick={onNext}
                >
                    {canContinue ? `${t('onboardingNext')} →` : t('onboardingSkip')}
                </Button>
            </div>
        </div>
    );
}
