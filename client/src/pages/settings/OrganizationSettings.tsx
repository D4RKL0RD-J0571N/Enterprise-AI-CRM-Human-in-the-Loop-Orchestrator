import { useState, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useBrandingContext } from "../../context/BrandingContext";
import { API_ENDPOINTS } from "../../lib/api";
import { IdentityTab, BrandingTab } from "../../components/admin/tabs";
import { Save, CheckCircle, Loader2 } from "lucide-react";
import type { AIConfig } from "../../types/admin";
import { motion } from "framer-motion";

interface SettingsContext {
    config: AIConfig;
    setConfig: Dispatch<SetStateAction<AIConfig>>;
    isDirty: boolean;
    setIsDirty: (isDirty: boolean) => void;
    fetchConfig: () => Promise<void>;
}

type OrganizationTab = "identity" | "branding" | "organization";

export default function OrganizationSettings({ tab }: { tab: OrganizationTab }) {
    const { t } = useTranslation();
    const { token } = useAuth();
    const { refreshBranding, applyBranding } = useBrandingContext();
    const { config, setConfig, setIsDirty, fetchConfig } = useOutletContext<SettingsContext>();
    
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
    const [activeTab, setActiveTab] = useState<"identity" | "branding">(tab === "branding" ? "branding" : "identity");

    // Live preview theme adjustments as sliders and presets are selected
    useEffect(() => {
        if (config && Object.keys(config).length > 0) {
            applyBranding(config as any);
        }
    }, [config, applyBranding]);

    // Restore saved settings on unmount (if navigating away without saving)
    useEffect(() => {
        return () => {
            refreshBranding();
        };
    }, [refreshBranding]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus("idle");
        try {
            const res = await fetch(API_ENDPOINTS.admin.config, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(config)
            });
            if (res.ok) {
                setSaveStatus("success");
                setIsDirty(false);
                refreshBranding();
                await fetchConfig();
                setTimeout(() => setSaveStatus("idle"), 3000);
            } else {
                setSaveStatus("error");
            }
        } catch (err) {
            setSaveStatus("error");
        }
        setIsSaving(false);
    };

    const updateConfig: Dispatch<SetStateAction<AIConfig>> = (value) => {
        setConfig((previousConfig) => (
            (() => {
                const nextConfig =
                    typeof value === "function"
                        ? (value as (prev: AIConfig) => AIConfig)(previousConfig)
                        : value;

                applyBranding(nextConfig as any);
                return nextConfig;
            })()
        ));
        setIsDirty(true);
    };

    const isComposite = tab === "organization";
    const resolvedTab = isComposite ? activeTab : tab;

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
                        {isComposite ? t('admin.organization.title', 'Organization Settings') : tab === "identity" ? t('admin.tabs.context', 'Business Identity') : t('admin.tabs.branding', 'Visual Branding')}
                    </h2>
                    <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                        {isComposite
                            ? t('admin.organization.desc', 'Manage your business identity and visual branding.')
                            : tab === "identity" 
                            ? t('admin.organization.desc', 'Manage your business identity and context.') 
                            : t('admin.branding.desc', 'Customize the look and feel of your AI assistant.')}
                    </p>
                </div>
                {isComposite && (
                    <div className="hidden sm:flex items-center gap-2 rounded-full border px-1 py-1" style={{ borderColor: 'var(--border)' }}>
                        <button
                            type="button"
                            onClick={() => setActiveTab("identity")}
                            className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-colors"
                            style={{
                                backgroundColor: activeTab === "identity" ? 'var(--accent)' : 'transparent',
                                color: activeTab === "identity" ? 'var(--bg-base)' : 'var(--fg-muted)'
                            }}
                        >
                            Identity
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("branding")}
                            className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-colors"
                            style={{
                                backgroundColor: activeTab === "branding" ? 'var(--accent)' : 'transparent',
                                color: activeTab === "branding" ? 'var(--bg-base)' : 'var(--fg-muted)'
                            }}
                        >
                            Visual Branding
                        </button>
                    </div>
                )}
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-[12px] font-bold uppercase tracking-widest transition-all outline-none disabled:opacity-50 hover:brightness-110 active:scale-[0.98]"
                    style={{
                        backgroundColor: saveStatus === "success" ? 'var(--status-ok)' : saveStatus === "error" ? 'var(--status-err)' : 'var(--brand-primary)',
                        color: (saveStatus === "success" || saveStatus === "error") ? '#ffffff' : 'var(--brand-primary-foreground, #ffffff)',
                        border: '1px solid transparent'
                    }}
                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 3px var(--accent-ring)'}
                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : saveStatus === "success" ? <CheckCircle size={16} /> : <Save size={16} />}
                    {saveStatus === "success" ? t('common.saved', 'Saved') : t('admin.actions.save_changes', 'Save Changes')}
                </button>
            </div>

            <motion.div 
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
            >
                {resolvedTab === "identity" && <IdentityTab config={config} setConfig={updateConfig} />}
                {resolvedTab === "branding" && <BrandingTab config={config} setConfig={updateConfig} />}
            </motion.div>
        </div>
    );
}
