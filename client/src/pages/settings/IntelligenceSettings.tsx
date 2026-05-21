import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_ENDPOINTS } from "../../lib/api";
import { BehaviorTab, AdvancedTab, DatasetsTab, SandboxTab } from "../../components/admin/tabs";
import { Save, CheckCircle, Loader2 } from "lucide-react";
import type { AIConfig, AIDataset } from "../../types/admin";
import { motion } from "framer-motion";

interface SettingsContext {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
    isDirty: boolean;
    setIsDirty: (isDirty: boolean) => void;
    fetchConfig: () => Promise<void>;
}

type IntelligenceTab = "behavior" | "advanced" | "datasets" | "sandbox" | "intelligence";

export default function IntelligenceSettings({ tab }: { tab: IntelligenceTab }) {
    const { t } = useTranslation();
    const { token } = useAuth();
    const { config, setConfig, setIsDirty, fetchConfig: refreshGlobalConfig } = useOutletContext<SettingsContext>();
    
    const [datasets, setDatasets] = useState<AIDataset[]>([]);
    const [testQuery, setTestQuery] = useState("");
    const [testResult, setTestResult] = useState<any>(null);
    const [isTesting, setIsTesting] = useState(false);
    const [selectedDataset, setSelectedDataset] = useState<AIDataset | null>(null);
    const [newDataset, setNewDataset] = useState({ name: "", data_type: "text", content: "" });
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
    const [activeTab, setActiveTab] = useState<"behavior" | "advanced" | "datasets" | "sandbox">(tab === "datasets" ? "datasets" : "behavior");

    const isComposite = tab === "intelligence";
    const resolvedTab = isComposite ? activeTab : tab;

    useEffect(() => {
        if (resolvedTab === "datasets") {
            fetchDatasets();
        }
    }, [resolvedTab]);

    const fetchDatasets = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.datasets, { headers: { "Authorization": `Bearer ${token}` } });
            if (res.ok) setDatasets(await res.json());
        } catch (err) {}
    };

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

    const handleCreateDataset = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.datasets, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(newDataset)
            });
            if (res.ok) { fetchDatasets(); setNewDataset({ name: "", data_type: "text", content: "" }); }
        } catch (err) {}
    };

    const handleUpdateDataset = async () => {
        if (!selectedDataset) return;
        try {
            await fetch(API_ENDPOINTS.admin.datasetAction(selectedDataset.id), {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ name: selectedDataset.name, data_type: selectedDataset.data_type, content: selectedDataset.content })
            });
            fetchDatasets();
        } catch (err) {}
    };

    const handleDeleteDataset = async (id: number) => {
        if (!confirm("Are you sure?")) return;
        try {
            await fetch(API_ENDPOINTS.admin.datasetAction(id), { 
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` } 
            });
            fetchDatasets();
            setSelectedDataset(null);
        } catch (err) {}
    };

    const toggleDatasetActive = async (id: number) => {
        try {
            await fetch(`${API_ENDPOINTS.admin.datasets}/${id}/toggle`, { 
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            fetchDatasets();
        } catch (err) {}
    };

    const handleFileUpload = async (file: File, name: string, type: string) => {
        const formData = new FormData();
        formData.append("file", file);
        await fetch(`${API_ENDPOINTS.admin.datasets}/upload?name=${encodeURIComponent(name)}&data_type=${type}`, {
            method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: formData
        });
        fetchDatasets();
    };

    const runTest = async () => {
        if (!testQuery.trim()) return;
        setIsTesting(true);
        try {
            const res = await fetch(API_ENDPOINTS.admin.test, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ message: testQuery })
            });
            setTestResult(await res.json());
        } catch (err) {}
        setIsTesting(false);
    };

    const updateConfig = (newConfig: AIConfig) => {
        setConfig(newConfig);
        setIsDirty(true);
    };

    const getTitle = () => {
        switch(resolvedTab) {
            case "behavior": return t('admin.tabs.behavior', 'Core Behavior');
            case "advanced": return t('admin.tabs.advanced', 'Advanced Logic');
            case "datasets": return t('admin.tabs.datasets', 'Knowledge Base');
            case "sandbox": return t('admin.tabs.sandbox', 'AI Sandbox');
            default: return "AI Intelligence";
        }
    };

    const getDesc = () => {
        switch(resolvedTab) {
            case "behavior": return t('admin.behavior.desc', 'Define the personality, tone, and core identity of your AI agent.');
            case "advanced": return t('admin.advanced.desc', 'Fine-tune model parameters, safety thresholds, and technical constraints.');
            case "datasets": return t('admin.datasets.desc', 'Manage documents and data sources that the AI uses as its ground truth.');
            case "sandbox": return t('admin.sandbox.desc', 'Live environment to test prompts and verify AI reasoning in real-time.');
            default: return "";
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
                        {getDesc()}
                    </p>
                </div>
                {isComposite && (
                    <div className="hidden xl:flex items-center gap-2 rounded-full border px-1 py-1" style={{ borderColor: 'var(--border)' }}>
                        {[
                            ["behavior", "Behavior"],
                            ["advanced", "Advanced"],
                            ["datasets", "Knowledge Base"],
                            ["sandbox", "Sandbox"]
                        ].map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveTab(key as any)}
                                className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-colors"
                                style={{
                                    backgroundColor: activeTab === key ? 'var(--accent)' : 'transparent',
                                    color: activeTab === key ? 'var(--bg-base)' : 'var(--fg-muted)'
                                }}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}
                
                {(resolvedTab === "behavior" || resolvedTab === "advanced") && (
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

            {/* ── Content Area ── */}
            <motion.div 
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
            >
                {resolvedTab === "behavior" && <BehaviorTab config={config} setConfig={updateConfig} />}
                {resolvedTab === "advanced" && <AdvancedTab config={config} setConfig={updateConfig} />}
                {resolvedTab === "datasets" && (
                    <DatasetsTab
                        datasets={datasets}
                        selectedDataset={selectedDataset}
                        setSelectedDataset={setSelectedDataset}
                        newDataset={newDataset}
                        setNewDataset={setNewDataset}
                        handleCreateDataset={handleCreateDataset}
                        handleUpdateDataset={handleUpdateDataset}
                        handleDeleteDataset={handleDeleteDataset}
                        toggleDatasetActive={toggleDatasetActive}
                        handleFileUpload={handleFileUpload}
                    />
                )}
                {resolvedTab === "sandbox" && (
                    <SandboxTab
                        testQuery={testQuery}
                        setTestQuery={setTestQuery}
                        testResult={testResult}
                        isTesting={isTesting}
                        runTest={runTest}
                    />
                )}
            </motion.div>
        </div>
    );
}
