import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_ENDPOINTS } from "../../lib/api";
import { ChannelsTab } from "../../components/admin/tabs";
import { Save, CheckCircle, Loader2 } from "lucide-react";
import type { AIConfig } from "../../types/admin";
import { motion } from "framer-motion";

interface SettingsContext {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
    isDirty: boolean;
    setIsDirty: (isDirty: boolean) => void;
    fetchConfig: () => Promise<void>;
}

export default function ChannelsSettings() {
    const { token } = useAuth();
    const { config, setConfig, setIsDirty, fetchConfig: refreshGlobalConfig } = useOutletContext<SettingsContext>();
    
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus("idle");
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
                setTimeout(() => setSaveStatus("idle"), 3000);
            } else setSaveStatus("error");
        } catch (err) { setSaveStatus("error"); }
        setIsSaving(false);
    };

    const updateConfig = (newConfig: AIConfig) => {
        setConfig(newConfig);
        setIsDirty(true);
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
                        Communication Channels
                    </h2>
                    <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                        Manage how your AI communicates with clients across platforms.
                    </p>
                </div>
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
                    {saveStatus === "success" ? "Saved" : "Save Changes"}
                </button>
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
            >
                <ChannelsTab config={config} setConfig={updateConfig} />
            </motion.div>
        </div>
    );
}
