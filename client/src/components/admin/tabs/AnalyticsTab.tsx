import { useTranslation } from "react-i18next";
import { BarChart2, Shield } from "lucide-react";
import type { AnalyticsItem, SecurityAudit } from "../../../types/admin";
import { motion } from "framer-motion";

interface Props {
    analytics: AnalyticsItem[];
    audits: SecurityAudit[];
}

export const AnalyticsTab = ({ analytics, audits }: Props) => {
    const { t } = useTranslation();

    return (
        <motion.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex flex-col space-y-6"
        >
            <div 
                className="p-8 rounded-2xl w-full min-h-[500px]"
                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
            >
                <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: 'var(--fg-primary)' }}>
                    <BarChart2 size={24} style={{ color: 'var(--accent)' }} /> 
                    {t('admin.sections.intent_analytics', 'Intent Analytics')}
                </h2>
                <p className="text-[13px] mt-2 mb-8" style={{ color: 'var(--fg-muted)' }}>
                    {t('admin.fields.analytics_help', 'Understanding what your customers are asking about.')}
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        <h3 className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                            <BarChart2 size={14} /> {t('admin.sections.intent_analytics', 'Intent Analytics')}
                        </h3>
                        {(!analytics || analytics.length === 0) ? (
                            <div 
                                className="text-center py-20 rounded-xl font-medium text-[13px] border-2 border-dashed"
                                style={{ color: 'var(--fg-muted)', borderColor: 'var(--border)' }}
                            >
                                {t('admin.fields.analytics_no_data', 'No data available yet')}
                            </div>
                        ) : (
                            analytics.map((item, idx) => {
                                const maxCount = Math.max(...(analytics || []).map(a => a.count));
                                const ratio = item.count / maxCount;

                                return (
                                    <div key={idx} className="space-y-2 group">
                                        <div className="flex justify-between items-center px-1">
                                            <span className="font-bold text-[13px] transition-colors" style={{ color: 'var(--fg-primary)' }}>
                                                {item.intent}
                                            </span>
                                            <span 
                                                className="text-[10px] px-2 py-0.5 rounded-full font-bold tracking-tighter"
                                                style={{ backgroundColor: 'var(--accent-dim)', color: 'var(--accent)' }}
                                            >
                                                {item.count} {t('admin.fields.items_count', 'hits')}
                                            </span>
                                        </div>
                                        <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-2)' }}>
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(100, ratio * 100)}%` }}
                                                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: idx * 0.05 }}
                                                className="h-full rounded-full"
                                                style={{ backgroundColor: 'var(--accent)' }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="space-y-8">
                        {/* Safety Funnel */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                                <Shield size={14} /> {t('admin.sections.safety_funnel', 'Safety Funnel')}
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: t('admin.sections.total_queries', 'Total Queries'), count: audits.length, color: "var(--fg-disabled)" },
                                    { label: t('admin.sections.commercial_domain', 'Commercial Domain'), count: audits.filter(a => a.domain === 'Commercial/Logistics').length, color: "var(--fg-muted)" },
                                    { label: t('admin.sections.auto_approved', 'Auto Approved'), count: audits.filter(a => a.status === 'Passed').length, color: "var(--status-ok)" },
                                    { label: t('admin.sections.blocked_violation', 'Blocked / Violation'), count: audits.filter(a => a.status === 'Blocked').length, color: "var(--status-err)" }
                                ].map((step, i) => {
                                    const percentage = audits.length > 0 ? (step.count / audits.length) * 100 : 0;
                                    return (
                                        <div key={i} className="relative">
                                            <div className="flex justify-between text-[11px] font-bold mb-1.5" style={{ color: 'var(--fg-muted)' }}>
                                                <span>{step.label}</span>
                                                <span>{step.count} ({Math.round(percentage)}%)</span>
                                            </div>
                                            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-2)' }}>
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percentage}%` }}
                                                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                                    className="h-full" 
                                                    style={{ backgroundColor: step.color }} 
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-5 rounded-xl flex flex-col justify-between" style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}>
                                <p className="text-[10px] uppercase font-black tracking-widest opacity-80">
                                    {t('admin.fields.total_ai_interactions', 'Total Interactions')}
                                </p>
                                <p className="text-3xl font-mono font-medium tracking-tight mt-2">
                                    {analytics.reduce((acc, curr) => acc + curr.count, 0)}
                                </p>
                            </div>
                            <div className="p-5 rounded-xl flex flex-col justify-between" style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                                <p className="text-[10px] uppercase font-black tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                    {t('admin.fields.primary_intent', 'Primary Intent')}
                                </p>
                                <p className="text-lg font-bold tracking-tight mt-2 truncate" style={{ color: 'var(--fg-primary)' }}>
                                    {analytics[0]?.intent || t('admin.fields.none', 'None')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
