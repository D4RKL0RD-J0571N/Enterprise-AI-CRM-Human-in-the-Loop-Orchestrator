import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_ENDPOINTS } from "../../lib/api";
import { SecretsTab, LicenseTab, AuditTab, SnapshotsTab } from "../../components/admin/tabs";
import { Save, CheckCircle, Loader2 } from "lucide-react";
import type { AIConfig, AIConfigSnapshot, AuditLogItem, SecurityAudit } from "../../types/admin";
import { motion } from "framer-motion";

interface SettingsContext {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
    isDirty: boolean;
    setIsDirty: (isDirty: boolean) => void;
    fetchConfig: () => Promise<void>;
}

export default function SystemSettings({ tab }: { tab: "audit" | "secrets" | "license" | "snapshots" }) {
    const { t } = useTranslation();
    const { token } = useAuth();
    const { config, setConfig, setIsDirty, fetchConfig: refreshGlobalConfig } = useOutletContext<SettingsContext>();
    
    const [snapshots, setSnapshots] = useState<AIConfigSnapshot[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
    const [audits, setAudits] = useState<SecurityAudit[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
    const [isRollingBack, setIsRollingBack] = useState(false);

    useEffect(() => {
        const load = async () => {
            if (tab === "snapshots") await fetchSnapshots();
            if (tab === "audit") {
                await fetchAuditLogs();
                await fetchAudits();
            }
        };
        load();
    }, [tab]);

    const fetchSnapshots = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.snapshots, { headers: { "Authorization": `Bearer ${token}` } });
            if (res.ok) setSnapshots(await res.json());
        } catch (e) { }
    };

    const fetchAuditLogs = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.auditsOperational, { headers: { "Authorization": `Bearer ${token}` } });
            if (res.ok) setAuditLogs(await res.json());
        } catch (e) { }
    };

    const fetchAudits = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.auditsSecurity, { headers: { "Authorization": `Bearer ${token}` } });
            if (res.ok) setAudits(await res.json());
        } catch (e) { }
    };

    const handleRollback = async (snapshotId: number) => {
        if (!confirm("Confirm rollback?")) return;
        setIsRollingBack(true);
        try {
            const res = await fetch(API_ENDPOINTS.admin.snapshotAction(snapshotId.toString(), "rollback"), { method: "POST" });
            if (res.ok) { 
                await refreshGlobalConfig(); 
                setSaveStatus("success"); 
                setTimeout(() => setSaveStatus("idle"), 2000);
            }
        } catch (e) { console.error(e); }
        setIsRollingBack(false);
    };

    const handleDeleteSnapshot = async (id: number) => {
        if (!confirm("Delete snapshot?")) return;
        await fetch(API_ENDPOINTS.admin.snapshotAction(id.toString(), ""), { method: "DELETE" });
        fetchSnapshots();
    };

    const handleRenameSnapshot = async (id: number, newName: string) => {
        await fetch(API_ENDPOINTS.admin.snapshotAction(id.toString(), "name"), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName })
        });
        fetchSnapshots();
    };

    const handleToggleLock = async (id: number) => {
        await fetch(API_ENDPOINTS.admin.snapshotAction(id.toString(), "toggle-lock"), { method: "POST" });
        fetchSnapshots();
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const res = await fetch(API_ENDPOINTS.admin.config, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(config)
            });
            if (res.ok) { 
                setSaveStatus("success"); 
                setIsDirty(false);
                await refreshGlobalConfig();
                setTimeout(() => setSaveStatus("idle"), 2000); 
                fetchSnapshots(); 
            }
            else setSaveStatus("error");
        } catch (e) { setSaveStatus("error"); }
        setIsSaving(false);
    };

    const updateConfig = (newConfig: AIConfig) => {
        setConfig(newConfig);
        setIsDirty(true);
    };

    const getTitle = () => {
        switch(tab) {
            case "audit": return t('admin.tabs.audit', 'Audit Logs');
            case "secrets": return t('admin.tabs.secrets', 'Secrets & Keys');
            case "license": return t('admin.tabs.license', 'Licensing');
            case "snapshots": return t('admin.tabs.snapshots', 'Configuration Snapshots');
            default: return "System Core";
        }
    };

    return (
        <div className="space-y-8 pb-12 w-full relative">
            {/* ── Header ── */}
            <div 
                className="sticky top-0 z-40 flex items-center justify-between pb-4 pt-4 -mx-2 px-2 shadow-sm"
                style={{ 
                    backgroundColor: 'var(--bg-base)',
                    borderBottom: '1px solid var(--border)',
                    marginBottom: 'var(--sp-6)'
                }}
            >
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                        {getTitle()}
                    </h2>
                    <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                        {tab === "secrets" ? t('admin.secrets.desc', 'Manage API keys and sensitive environment variables.') :
                         tab === "snapshots" ? t('admin.snapshots.desc', 'Track configuration history and rollback to previous states.') :
                         tab === "audit" ? t('admin.audit.desc', 'Security and operational logs for compliance monitoring.') :
                         t('admin.sections.system_desc', 'Manage core system properties.')}
                    </p>
                </div>
                {tab === "secrets" && (
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-5 py-2 rounded-lg text-[12px] font-bold uppercase tracking-widest transition-all outline-none disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
                        style={{
                            backgroundColor: saveStatus === "success" ? 'var(--status-ok)' : saveStatus === "error" ? 'var(--status-err)' : 'var(--accent)',
                            color: 'var(--bg-base)',
                            border: '1px solid transparent'
                        }}
                        onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-ring)'}
                        onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : saveStatus === "success" ? <CheckCircle size={16} /> : <Save size={16} />}
                        {saveStatus === "success" ? t('common.saved', 'Saved') : t('common.save_changes', 'Save Changes')}
                    </button>
                )}
            </div>

            <motion.div 
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
            >
                {tab === "secrets" && <SecretsTab config={config} setConfig={updateConfig} />}
                {tab === "snapshots" && (
                    <SnapshotsTab
                        snapshots={snapshots}
                        isRollingBack={isRollingBack}
                        handleRollback={handleRollback}
                        onDelete={handleDeleteSnapshot}
                        onRename={handleRenameSnapshot}
                        onToggleLock={handleToggleLock}
                    />
                )}
                {tab === "audit" && <AuditTab audits={audits} auditLogs={auditLogs} refreshAudits={() => { fetchAuditLogs(); fetchAudits(); }} />}
                {tab === "license" && <LicenseTab />}
            </motion.div>
        </div>
    );
}
