import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnalyticsTab } from "../components/admin/tabs/AnalyticsTab";
import { useAuth } from "../context/AuthContext";
import { API_ENDPOINTS } from "../lib/api";
import type { AnalyticsItem, SecurityAudit } from "../types/admin";
import { Loader2 } from "lucide-react";

export default function AnalyticsPage() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const [analytics, setAnalytics] = useState<AnalyticsItem[]>([]);
    const [audits, setAudits] = useState<SecurityAudit[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            await Promise.all([fetchAnalytics(), fetchAudits()]);
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.analytics, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setAnalytics(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load analytics", err);
            setAnalytics([]);
        }
    };

    const fetchAudits = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.auditsSecurity, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            setAudits(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load audits", err);
            setAudits([]);
        }
    };

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-[var(--bg-base)]">
                <Loader2 size={24} className="animate-spin text-[var(--accent)]" />
            </div>
        );
    }

    return (
        <div className="w-full h-full overflow-y-auto custom-scrollbar p-6 lg:p-8" style={{ backgroundColor: 'var(--bg-base)' }}>
            <div className="max-w-[1280px] mx-auto space-y-8">
                {/* ── Page Header ── */}
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                        {t('sidebar.analytics', 'System Analytics')}
                    </h1>
                    <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                        {t('admin.fields.analytics_help', 'Monitor intent distribution and security events.')}
                    </p>
                </div>
                
                {/* ── Tab Content ── */}
                <AnalyticsTab analytics={analytics} audits={audits} />
            </div>
        </div>
    );
}
