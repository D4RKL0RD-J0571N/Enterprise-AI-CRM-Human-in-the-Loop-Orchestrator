import { useState, useEffect } from "react";
import { Shield, Clock, Brain, AlertTriangle, CheckCircle, Activity } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { SecurityAudit, AuditLogItem } from "../../../types/admin";

interface Props {
    audits: SecurityAudit[];
    auditLogs: AuditLogItem[];
    refreshAudits: () => void;
}

export const AuditTab = ({ audits, auditLogs, refreshAudits }: Props) => {
    const { t } = useTranslation();
    const [view, setView] = useState<"security" | "operational">("security");

    useEffect(() => {
        const interval = setInterval(refreshAudits, 10000);
        return () => clearInterval(interval);
    }, [refreshAudits]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* View Switcher */}
            <div className="flex gap-2 p-1 rounded-2xl border w-fit" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <button
                    onClick={() => setView("security")}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl text-[11px] font-black transition-all outline-none"
                    style={{ 
                        backgroundColor: view === "security" ? 'var(--surface)' : 'transparent',
                        color: view === "security" ? 'var(--info)' : 'var(--fg-muted)',
                        boxShadow: view === "security" ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
                    }}
                >
                    <Shield size={16} /> {t('admin.audit.security_scans', 'AI SECURITY SCANS')}
                </button>
                <button
                    onClick={() => setView("operational")}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl text-[11px] font-black transition-all outline-none"
                    style={{ 
                        backgroundColor: view === "operational" ? 'var(--surface)' : 'transparent',
                        color: view === "operational" ? '#8b5cf6' : 'var(--fg-muted)', // purple-500 equivalent
                        boxShadow: view === "operational" ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
                    }}
                >
                    <Activity size={16} /> {t('admin.audit.operational_registry', 'OPERATIONAL REGISTRY')}
                </button>
            </div>

            {view === "security" ? (
                <>
                    {/* KPI Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="p-6 rounded-3xl border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                            <div className="flex items-center gap-3 mb-2">
                                <Shield size={20} style={{ color: 'var(--info)' }} />
                                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.total_scans', 'Total Scans')}</span>
                            </div>
                            <div className="text-3xl font-black" style={{ color: 'var(--fg-primary)' }}>{(audits || []).length}</div>
                        </div>
                        <div className="p-6 rounded-3xl border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                            <div className="flex items-center gap-3 mb-2">
                                <AlertTriangle size={20} style={{ color: 'var(--destructive)' }} />
                                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.blocked', 'Blocked')}</span>
                            </div>
                            <div className="text-3xl font-black" style={{ color: 'var(--destructive)' }}>{(audits || []).filter(a => a.status === 'Blocked').length}</div>
                        </div>
                        <div className="p-6 rounded-3xl border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                            <div className="flex items-center gap-3 mb-2">
                                <Clock size={20} style={{ color: 'var(--amber)' }} />
                                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.avg_latency', 'Avg. Latency')}</span>
                            </div>
                            <div className="text-3xl font-black" style={{ color: 'var(--fg-primary)' }}>
                                {(audits || []).length > 0 ? Math.round((audits || []).reduce((acc, current) => acc + (current.latency_ms || 0), 0) / (audits || []).length) : 0}ms
                            </div>
                        </div>
                        <div className="p-6 rounded-3xl border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                            <div className="flex items-center gap-3 mb-2">
                                <Brain size={20} style={{ color: '#8b5cf6' }} />
                                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.total_tokens', 'Total Tokens')}</span>
                            </div>
                            <div className="text-3xl font-black" style={{ color: 'var(--fg-primary)' }}>
                                {(audits || []).reduce((acc, current) => acc + (current.tokens_used || 0), 0)}
                            </div>
                        </div>
                    </div>

                    {/* Security Table */}
                    <div className="rounded-[2rem] border shadow-sm overflow-hidden" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <div className="p-6 border-b flex justify-between items-center" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 30%, transparent)', borderColor: 'var(--border)' }}>
                            <div>
                                <h2 className="text-lg font-black flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                                    <Shield size={20} style={{ color: 'var(--info)' }} /> {t('admin.audit.security_logs_title', 'Security Audit Logs')}
                                </h2>
                                <p className="text-[11px] mt-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.security_logs_desc', 'Real-time monitoring of AI domains and safety policies')}</p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[10px] uppercase font-black tracking-widest border-b" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 30%, transparent)', color: 'var(--fg-muted)', borderColor: 'var(--border)' }}>
                                        <th className="px-6 py-4">{t('common.timestamp', 'Timestamp')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.message', 'Input Message')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.domain_intent', 'Domain / Intent')}</th>
                                        <th className="px-6 py-4">{t('common.status', 'Status')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.latency', 'Latency')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.model', 'Model')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                                    {audits.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center italic font-medium" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.no_scans', 'No security scans found')}</td>
                                        </tr>
                                    ) : audits.map((audit) => (
                                        <tr key={audit.id} className="group transition-colors" style={{ backgroundColor: 'transparent' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--surface-2) 30%, transparent)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td className="px-6 py-4">
                                                <div className="text-[10px] font-mono" style={{ color: 'var(--fg-muted)' }}>
                                                    {new Date(audit.timestamp).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-[12px] font-medium max-w-xs truncate" title={audit.input_message} style={{ color: 'var(--fg-primary)' }}>
                                                    {audit.input_message}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <span className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase" style={{ 
                                                        backgroundColor: audit.domain === 'Commercial/Logistics' ? 'color-mix(in oklch, var(--emerald) 20%, transparent)' : 'color-mix(in oklch, var(--destructive) 20%, transparent)', 
                                                        color: audit.domain === 'Commercial/Logistics' ? 'var(--emerald)' : 'var(--destructive)' 
                                                    }}>
                                                        {audit.domain}
                                                    </span>
                                                    <div className="text-[10px] font-bold" style={{ color: 'var(--fg-muted)' }}>{audit.intent} ({audit.confidence}%)</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {audit.status === 'Passed' ? <CheckCircle size={16} style={{ color: 'var(--emerald)' }} /> : <Shield size={16} style={{ color: 'var(--destructive)' }} />}
                                                    <span className="text-[10px] font-black uppercase" style={{ color: audit.status === 'Passed' ? 'var(--emerald)' : 'var(--destructive)' }}>
                                                        {audit.status === 'Passed' ? (t('admin.audit.status_passed', 'Passed')) : (t('admin.audit.status_blocked', 'Blocked'))}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`text-[12px] font-mono font-bold`} style={{ color: audit.latency_ms > 2000 ? 'var(--amber)' : 'var(--fg-muted)' }}>
                                                    {audit.latency_ms}ms
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-[10px] font-bold uppercase tracking-tighter" style={{ color: 'var(--fg-muted)' }}>
                                                    {audit.model_name}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    {/* Operational Registry Table */}
                    <div className="rounded-[2rem] border shadow-sm overflow-hidden" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <div className="p-6 border-b flex justify-between items-center" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 30%, transparent)', borderColor: 'var(--border)' }}>
                            <div>
                                <h2 className="text-lg font-black flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                                    <Activity size={20} style={{ color: '#8b5cf6' }} /> {t('admin.audit.operational_logs_title', 'Operational Action Registry')}
                                </h2>
                                <p className="text-[11px] mt-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.operational_logs_desc', 'Immutable log of operator actions and system changes')}</p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[10px] uppercase font-black tracking-widest border-b" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 30%, transparent)', color: 'var(--fg-muted)', borderColor: 'var(--border)' }}>
                                        <th className="px-6 py-4">{t('common.timestamp', 'Timestamp')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.operator', 'Operator')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.action', 'Action')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.resource', 'Resource')}</th>
                                        <th className="px-6 py-4">{t('admin.audit.details', 'Details')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                                    {auditLogs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center italic font-medium" style={{ color: 'var(--fg-muted)' }}>{t('admin.audit.no_operational_logs', 'No operational logs found')}</td>
                                        </tr>
                                    ) : auditLogs.map((log) => (
                                        <tr key={log.id} className="group transition-colors" style={{ backgroundColor: 'transparent' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--surface-2) 30%, transparent)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td className="px-6 py-4">
                                                <div className="text-[10px] font-mono" style={{ color: 'var(--fg-muted)' }}>
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black" style={{ backgroundColor: 'color-mix(in oklch, #8b5cf6 20%, transparent)', color: '#8b5cf6' }}>
                                                        {log.user?.username?.substring(0, 2).toUpperCase() || "SYS"}
                                                    </div>
                                                    <span className="text-[12px] font-bold" style={{ color: 'var(--fg-primary)' }}>{log.user?.username || "System"}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-black uppercase tracking-widest leading-none" style={{ color: '#8b5cf6' }}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-[12px] font-bold" style={{ color: 'var(--fg-muted)' }}>
                                                    {log.resource}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-[12px] max-w-sm truncate" title={log.details} style={{ color: 'var(--fg-primary)' }}>
                                                    {log.details}
                                                </p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
