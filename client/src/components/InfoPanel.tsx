import { Bot, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface InfoPanelProps {
    currentAction?: {
        intent: string;
        reasoning: string;
        confidence: number;
    } | null;
    clientName?: string;
    clientPhone?: string;
}

/**
 * Generates initials from a client name (max 2 characters).
 */
function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

export default function InfoPanel({ currentAction, clientName, clientPhone = "" }: InfoPanelProps) {
    const { t } = useTranslation();
    const effectiveClientName = clientName || t('chat.select_client');

    if (!clientPhone) {
        return (
            <div className="w-80 bg-card border-l border-border hidden lg:flex flex-col h-full items-center justify-center text-muted-foreground p-6 text-center">
                <Bot className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm">{t('info.select_to_see')}</p>
            </div>
        );
    }

    const confidence = currentAction?.confidence || 0;
    const isHighConfidence = confidence > 80;

    return (
        <div className="w-80 bg-background/30 backdrop-blur-3xl border-l border-white/5 flex flex-col h-full transition-all duration-300">
            {/* ── Client Header ── */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-primary font-bold text-sm">
                            {getInitials(effectiveClientName)}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-bold text-lg text-foreground truncate">{effectiveClientName}</h2>
                        <p className="text-xs text-muted-foreground font-mono tabular-nums">{clientPhone}</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-xs rounded-full font-medium flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> {t('info.active')}
                    </span>
                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                        {t('info.new_customer')}
                    </span>
                </div>
            </div>

            {/* ── AI Insights ── */}
            <div className="p-6 flex-1 bg-muted/30 overflow-y-auto">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-4">
                    {t('info.ai_assistant')}
                </h3>

                {currentAction ? (
                    <div className="bg-card p-4 rounded-xl border border-border space-y-3">
                        <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                            <Bot className="w-4 h-4 text-primary" />
                            <span>{t('info.suggested_action')}</span>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-bold text-muted-foreground uppercase">
                                {t('info.intent')}: <span className="text-foreground font-medium normal-case">{currentAction.intent}</span>
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {currentAction.reasoning}
                            </p>
                        </div>

                        {/* ── Confidence Meter ── */}
                        <div className="space-y-1.5 pt-1">
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${confidence}%`,
                                        backgroundColor: isHighConfidence
                                            ? 'hsl(var(--primary))'
                                            : '#f59e0b'
                                    }}
                                />
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{t('info.confidence')}</span>
                                <span
                                    className="font-bold font-mono tabular-nums"
                                    style={{ color: isHighConfidence ? 'hsl(var(--primary))' : '#f59e0b' }}
                                >
                                    {confidence}%
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-card p-6 rounded-xl border border-dashed border-border text-center space-y-1">
                        <p className="text-sm text-muted-foreground">{t('info.no_pending')}</p>
                        <p className="text-xs text-muted-foreground/60">{t('info.waiting')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
