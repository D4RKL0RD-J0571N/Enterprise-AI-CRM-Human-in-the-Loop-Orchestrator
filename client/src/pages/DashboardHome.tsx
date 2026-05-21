import { motion } from 'framer-motion';
import StatsGrid from '../components/dashboard/widgets/StatsGrid';
import AIActivityFeed from '../components/dashboard/widgets/AIActivityFeed';
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { MessageSquare, BarChart3, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardHome() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigate = useNavigate();

    const currentDate = new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <div className="w-full h-full overflow-y-auto custom-scrollbar p-6 lg:p-8" style={{ backgroundColor: 'var(--bg-base)' }}>
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-[1280px] mx-auto space-y-8"
            >
                {/* ── Page Header ── */}
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                            {t('dashboard.title', 'Overview')}, {user?.username || 'Operator'}
                        </h1>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                            {t('dashboard.subtitle', 'Monitor system performance and active engagements.')}
                        </p>
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-widest hidden sm:block" style={{ color: 'var(--fg-muted)' }}>
                        {currentDate}
                    </span>
                </div>

                {/* ── 4 KPI Slots (divide-x row) ── */}
                <StatsGrid />

                {/* ── Main Content: 2-column grid ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Activity Feed (8fr) */}
                    <div className="lg:col-span-8 flex flex-col min-h-0">
                        <div 
                            className="rounded-2xl flex flex-col h-full overflow-hidden"
                            style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
                        >
                            {/* We wrap the feed here */}
                            <AIActivityFeed />
                        </div>
                    </div>

                    {/* Quick Actions (4fr) */}
                    <div className="lg:col-span-4 space-y-4">
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] px-1" style={{ color: 'var(--fg-muted)' }}>
                            {t('common.take_action', 'Quick Actions')}
                        </h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/dashboard/chat')}
                                className="w-full flex items-center justify-between p-4 rounded-xl transition-colors group outline-none"
                                style={{ 
                                    backgroundColor: 'var(--surface)', 
                                    border: '1px solid var(--border)'
                                }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-2)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                                onFocus={e => {
                                    e.currentTarget.style.borderColor = 'var(--accent)';
                                    e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-ring)';
                                }}
                                onBlur={e => {
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div className="flex items-center gap-4 text-left">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                                         style={{ backgroundColor: 'var(--accent-dim)' }}>
                                        <MessageSquare size={18} style={{ color: 'var(--accent)' }} />
                                    </div>
                                    <div>
                                        <p className="text-[13px] font-bold tracking-wide" style={{ color: 'var(--fg-primary)' }}>
                                            {t('sidebar.messages', 'Messages')}
                                        </p>
                                        <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                                            View active conversations
                                        </p>
                                    </div>
                                </div>
                                <ArrowRight size={16} style={{ color: 'var(--fg-muted)' }} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            
                            <button
                                onClick={() => navigate('/dashboard/analytics')}
                                className="w-full flex items-center justify-between p-4 rounded-xl transition-colors group outline-none"
                                style={{ 
                                    backgroundColor: 'var(--surface)', 
                                    border: '1px solid var(--border)'
                                }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-2)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                                onFocus={e => {
                                    e.currentTarget.style.borderColor = 'var(--accent)';
                                    e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-ring)';
                                }}
                                onBlur={e => {
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div className="flex items-center gap-4 text-left">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                                         style={{ backgroundColor: 'color-mix(in oklch, var(--status-ok) 12%, transparent)' }}>
                                        <BarChart3 size={18} style={{ color: 'var(--status-ok)' }} />
                                    </div>
                                    <div>
                                        <p className="text-[13px] font-bold tracking-wide" style={{ color: 'var(--fg-primary)' }}>
                                            {t('sidebar.analytics', 'Analytics')}
                                        </p>
                                        <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                                            System performance metrics
                                        </p>
                                    </div>
                                </div>
                                <ArrowRight size={16} style={{ color: 'var(--fg-muted)' }} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
