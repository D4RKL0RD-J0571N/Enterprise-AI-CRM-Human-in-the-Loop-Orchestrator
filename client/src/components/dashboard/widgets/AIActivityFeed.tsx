import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from "react-i18next";
import { API_ENDPOINTS } from '../../../lib/api';
import { Zap, MessageSquare, Shield, Activity, Inbox } from 'lucide-react';

export default function AIActivityFeed() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const formatTimestamp = (ts: string) => {
        const date = new Date(ts);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        if (diffInSeconds < 60) return t('common.just_now');
        if (diffInSeconds < 3600) return t('common.time_ago', { time: `${Math.floor(diffInSeconds / 60)}m` });
        if (diffInSeconds < 86400) return t('common.time_ago', { time: `${Math.floor(diffInSeconds / 3600)}h` });
        return date.toLocaleDateString();
    };

    const getIcon = (action: string) => {
        if (action.includes('MESSAGE')) return MessageSquare;
        if (action.includes('SECURITY')) return Shield;
        if (action.includes('AI')) return Zap;
        return Activity;
    };

    const getIconColor = (action: string) => {
        if (action.includes('MESSAGE')) return 'text-primary';
        if (action.includes('SECURITY')) return 'text-amber-400';
        if (action.includes('AI')) return 'text-emerald-400';
        return 'text-muted-foreground';
    };

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const res = await fetch(API_ENDPOINTS.dashboard.activity, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) setActivities(await res.json());
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        if (token) fetchActivity();
    }, [token]);

    return (
        <div className="space-y-4">
            {/* ── Section Header (no card wrapper) ── */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-bold text-foreground">{t('dashboard.activity.title')}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dashboard.activity.subtitle')}</p>
                </div>
            </div>

            {/* ── Activity Items ── */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
                {isLoading ? (
                    <div className="p-4 space-y-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-14 bg-muted/50 animate-pulse rounded-lg" />)}
                    </div>
                ) : activities.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                            <Inbox className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">
                            {t('dashboard.activity.empty')}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1">
                            {t('common.all_caught_up')}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {activities.map((log) => {
                            const Icon = getIcon(log.action);
                            const iconColor = getIconColor(log.action);
                            return (
                                <div key={log.id} className="flex items-start gap-3 px-4 py-3 hover:bg-accent/30 transition-colors">
                                    <div className="p-2 bg-muted rounded-lg shrink-0 mt-0.5">
                                        <Icon className={`w-4 h-4 ${iconColor}`} />
                                    </div>
                                    <div className="flex-1 min-w-0 space-y-0.5">
                                        <p className="text-sm font-medium leading-tight text-foreground truncate">
                                            {log.action.replace(/_/g, ' ')}
                                        </p>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {log.resource}: {log.details || t('dashboard.activity.no_details')}
                                        </p>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground font-mono tabular-nums shrink-0 mt-1">
                                        {formatTimestamp(log.timestamp)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
