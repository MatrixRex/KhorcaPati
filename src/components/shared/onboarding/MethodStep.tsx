import { useTranslation } from 'react-i18next';
import { ChevronRight, PenLine, Sparkles } from 'lucide-react';
import type { EntryChoice } from '@/lib/aiSetup';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const OPTIONS = [
    { id: 'ai', icon: Sparkles, titleKey: 'onboardingAiTitle', descKey: 'onboardingAiDesc' },
    { id: 'manual', icon: PenLine, titleKey: 'onboardingManualTitle', descKey: 'onboardingManualDesc' },
] as const;

interface MethodStepProps {
    onChoose: (choice: EntryChoice) => void;
    onBack: () => void;
}

export function MethodStep({ onChoose, onBack }: MethodStepProps) {
    const { t } = useTranslation();

    return (
        <div className="px-6 pt-4 pb-8 space-y-4">
            <div>
                <h2 className="text-2xl font-black text-gradient">{t('onboardingMethodTitle')}</h2>
                <p className="text-sm text-muted-foreground font-medium mt-1">{t('onboardingMethodDesc')}</p>
            </div>

            {OPTIONS.map(({ id, icon: Icon, titleKey, descKey }) => (
                <button
                    key={id}
                    type="button"
                    onClick={() => onChoose(id)}
                    className={cn(
                        'w-full flex items-center gap-3 rounded-2xl border-2 p-4 text-left active:scale-95 transition-all duration-200',
                        id === 'ai' ? 'border-primary/40 bg-primary/10' : 'border-muted hover:border-primary/50'
                    )}
                >
                    <Icon className="w-6 h-6 text-primary shrink-0" />
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-foreground">{t(titleKey)}</span>
                        <span className="block text-xs font-medium text-muted-foreground mt-0.5">{t(descKey)}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
            ))}

            <Button type="button" variant="ghost" className="h-10 rounded-lg font-bold text-sm active:scale-95 transition-all duration-200" onClick={onBack}>
                ← {t('onboardingBack')}
            </Button>
        </div>
    );
}
