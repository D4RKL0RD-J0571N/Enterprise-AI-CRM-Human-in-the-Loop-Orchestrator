import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { API_ENDPOINTS } from '../../../lib/api';
import { useTranslation } from 'react-i18next';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsGrid() {
    const { token } = useAuth();
    const { t } = useTranslation();
    const [statsData, setStatsData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch(API_ENDPOINTS.dashboard.stats, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) setStatsData(await res.json());
            } catch (err) { console.error(err); }
            finally { setIsLoading(false); }
        };
        if (token) fetchStats();
    }, [token]);

    const stats = [
        {
            label: t('dashboard.stats.total_interactions', 'Total Interactions'),
            value: statsData?.interactions?.total ?? '--',
            change: statsData?.interactions?.change ?? '+14%',
            trend: 'up',
        },
        {
            label: t('dashboard.stats.ai_resolution', 'AI Resolution Rate'),
            value: statsData?.ai_efficiency?.value ?? '--',
            change: statsData?.ai_efficiency?.change ?? '+2.1%',
            trend: 'up',
        },
        {
            label: t('dashboard.stats.active_leads', 'Active Leads'),
            value: statsData?.leads?.active ?? '--',
            change: statsData?.leads?.change ?? '+32',
            trend: 'up',
        },
        {
            label: t('dashboard.stats.trust_score', 'Trust Score'),
            value: statsData?.trust?.score ?? '--',
            change: t('dashboard.stats.verified', 'Verified'),
            trend: 'up',
        },
    ];

    if (isLoading) {
        return (
            <div 
                className="w-full h-[104px] rounded-2xl flex animate-pulse"
                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
            />
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex rounded-2xl overflow-hidden divide-x"
            style={{ 
                backgroundColor: 'var(--surface)', 
                border: '1px solid var(--border)',
                borderColor: 'var(--border)'
            }}
        >
            {stats.map((stat, index) => {
                const isPositive = stat.trend === 'up';

                return (
                    <div 
                        key={index}
                        className="flex-1 p-5 lg:p-6 flex flex-col justify-between"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <span 
                                className="text-[10px] font-bold uppercase tracking-[0.1em]"
                                style={{ color: 'var(--fg-muted)' }}
                            >
                                {stat.label}
                            </span>
                            <div 
                                className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                style={{ 
                                    color: isPositive ? 'var(--status-ok)' : 'var(--status-err)',
                                    backgroundColor: `color-mix(in oklch, ${isPositive ? 'var(--status-ok)' : 'var(--status-err)'} 12%, transparent)`
                                }}
                            >
                                {isPositive ? <TrendingUp size={10} strokeWidth={3} /> : <TrendingDown size={10} strokeWidth={3} />}
                                <span>{stat.change}</span>
                            </div>
                        </div>

                        <div 
                            className="text-2xl lg:text-3xl font-mono font-medium tracking-tight"
                            style={{ color: 'var(--fg-primary)' }}
                        >
                            {stat.value}
                        </div>
                    </div>
                );
            })}
        </motion.div>
    );
}
