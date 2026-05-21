import { useTranslation } from "react-i18next";
import { Shield, Brain, Plus, X, RefreshCw, Sparkles, Clock, Globe } from "lucide-react";
import type { AIConfig } from "../../../types/admin";
import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "../../../lib/api";

interface Props {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
}

export const AdvancedTab = ({ config, setConfig }: Props) => {
    const { t } = useTranslation();
    const [newIntent, setNewIntent] = useState({ keywords: "", intent: "", suggestions: "" });
    const [availableModels, setAvailableModels] = useState<string[]>([]);
    const [isLoadingModels, setIsLoadingModels] = useState(false);
    const [availableTimezones, setAvailableTimezones] = useState<string[]>([]);
    const [newGlobalSug, setNewGlobalSug] = useState("");

    // Fetch Timezones
    useEffect(() => {
        const loadTimezones = async () => {
            try {
                // Try to get all system timezones first (Modern browsers)
                if ((Intl as any).supportedValuesOf) {
                    const systemTzs = (Intl as any).supportedValuesOf('timeZone');
                    if (systemTzs && systemTzs.length > 0) {
                        setAvailableTimezones(systemTzs);
                        return;
                    }
                }

                // Try API
                const res = await fetch(`${API_ENDPOINTS.admin.models.replace('/models', '')}/timezones`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0) {
                        setAvailableTimezones(data);
                        return;
                    }
                }
            } catch (e) {
                console.error("Failed to load timezones", e);
            }

            // Final Fallback
            setAvailableTimezones([
                "UTC", "America/Costa_Rica", "America/New_York", "America/Los_Angeles",
                "America/Mexico_City", "America/Bogota", "America/Argentina/Buenos_Aires",
                "Europe/London", "Europe/Madrid", "Europe/Paris", "Europe/Berlin",
                "Asia/Tokyo", "Asia/Shanghai", "Asia/Dubai", "Australia/Sydney"
            ]);
        };

        loadTimezones();

        // AUTO-DETECT if not set
        if (!config.timezone) {
            const systemTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
            setConfig({ ...config, timezone: systemTz });
        }
    }, []);

    const fetchModels = async () => {
        setIsLoadingModels(true);
        try {
            const res = await fetch(API_ENDPOINTS.admin.models);
            const data = await res.json();
            if (Array.isArray(data)) {
                setAvailableModels(data);
            }
        } catch (e) {
            console.error("Failed to fetch models", e);
        }
        setIsLoadingModels(false);
    };

    useEffect(() => {
        if (availableModels.length === 0) fetchModels();
    }, []);

    const addGlobalSug = () => {
        if (!newGlobalSug.trim()) return;
        const current = config.suggestions_json || [];
        if (!current.includes(newGlobalSug.trim())) {
            setConfig({ ...config, suggestions_json: [...current, newGlobalSug.trim()] });
        }
        setNewGlobalSug("");
    };

    const removeGlobalSug = (sug: string) => {
        const current = config.suggestions_json || [];
        setConfig({ ...config, suggestions_json: current.filter(s => s !== sug) });
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Grounding Section */}
            <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                    <Brain size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.grounding_identity', 'Grounding & Identity')}
                </h2>
                <div className="space-y-4">
                    <div className="space-y-2 relative">
                        <div className="flex justify-between items-center">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.grounding_instructions', 'Grounding Instructions')}</label>
                            <span className="text-[10px] font-bold" style={{ color: 'var(--accent)' }}>{(config.grounding_template?.length || 0)} chars</span>
                        </div>
                        <textarea
                            value={config.grounding_template || ""}
                            onChange={(e) => setConfig({ ...config, grounding_template: e.target.value })}
                            className="w-full p-6 rounded-xl border outline-none h-64 resize-none font-mono text-[13px] leading-relaxed shadow-inner transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.grounding_placeholder', 'Instructions to ground the AI...')}
                        />
                    </div>
                </div>

                <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 50%, transparent)', borderColor: 'var(--border)' }}>
                    <h4 className="text-[11px] font-bold uppercase mb-2" style={{ color: 'var(--accent)' }}>{t('admin.fields.fallback_error_title', 'Fallback Message')}</h4>
                    <input
                        type="text"
                        value={config.fallback_message}
                        onChange={(e) => setConfig({ ...config, fallback_message: e.target.value })}
                        className="w-full p-3 rounded-xl border outline-none text-[13px] transition-all"
                        style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                        onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                        onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                        placeholder={t('admin.fields.fallback_error_placeholder', 'Fallback error...')}
                    />
                </div>
            </div>

            <div className="space-y-8">
                {/* Global Smart Templates */}
                <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <Sparkles size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.global_templates', 'Global Smart Templates')}
                    </h2>
                    <p className="text-[12px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.global_templates_desc', 'Global quick replies...')}</p>

                    <div className="flex flex-wrap gap-2">
                        {(config.suggestions_json || []).map((sug, i) => (
                            <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-full border group" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent)', borderColor: 'var(--border)' }}>
                                {sug}
                                <button onClick={() => removeGlobalSug(sug)} className="transition-colors" style={{ color: 'var(--fg-muted)' }} onMouseOver={e => e.currentTarget.style.color = 'var(--destructive)'} onMouseOut={e => e.currentTarget.style.color = 'var(--fg-muted)'}>
                                    <X size={12} />
                                </button>
                            </span>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newGlobalSug}
                            onChange={(e) => setNewGlobalSug(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addGlobalSug()}
                            placeholder={t('admin.fields.global_template_placeholder', 'Add new template...')}
                            className="flex-1 p-3 rounded-xl border outline-none text-[13px] transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                        />
                        <button onClick={addGlobalSug} className="p-3 rounded-xl transition-all border-none outline-none" style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}>
                            <Plus size={20} />
                        </button>
                    </div>
                </div>

                {/* System & Localization */}
                <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <Globe size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.system_localization', 'System Configuration')}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                                <Plus size={12} /> {t('admin.fields.model_engine', 'Model Engine')}
                            </label>
                            <div className="relative">
                                <select
                                    value={config.preferred_model || "gpt-4-turbo"}
                                    onChange={(e) => setConfig({ ...config, preferred_model: e.target.value })}
                                    className="w-full p-3.5 rounded-xl border outline-none text-[13px] appearance-none transition-all"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                >
                                    <option value="gpt-4-turbo">{t('admin.models.gpt_4_turbo', 'GPT-4 Turbo')}</option>
                                    <option value="lm-studio">{t('admin.models.lm_studio', 'LM Studio (Local)')}</option>
                                    {availableModels.map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                                <button onClick={fetchModels} className="absolute right-3 top-1/2 -translate-y-1/2 outline-none">
                                    <RefreshCw size={16} className={isLoadingModels ? 'animate-spin' : ''} style={{ color: 'var(--accent)' }} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[11px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                                    <Clock size={12} /> {t('admin.fields.timezone', 'Timezone')}
                                </label>
                                <button
                                    onClick={async (e) => {
                                        const btn = e.currentTarget;
                                        btn.classList.add('animate-pulse');
                                        try {
                                            const res = await fetch("http://worldtimeapi.org/api/ip");
                                            if (res.ok) {
                                                const data = await res.json();
                                                if (data.timezone) {
                                                    setConfig({ ...config, timezone: data.timezone });
                                                    return;
                                                }
                                            }
                                        } catch (e) {} finally {
                                            btn.classList.remove('animate-pulse');
                                        }
                                        const systemTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
                                        setConfig({ ...config, timezone: systemTz });
                                    }}
                                    className="px-2 py-1 text-[9px] font-black uppercase rounded-lg transition-all flex items-center gap-1 border outline-none"
                                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent)', borderColor: 'var(--border)' }}
                                >
                                    <Globe size={10} /> {t('admin.fields.sync_auto', 'Auto')}
                                </button>
                            </div>
                            <select
                                value={config.timezone || ""}
                                onChange={(e) => setConfig({ ...config, timezone: e.target.value })}
                                className="w-full p-3.5 rounded-xl border outline-none text-[13px] cursor-pointer transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="" disabled>{t('admin.fields.timezone_placeholder', 'Select timezone...')}</option>
                                {availableTimezones.length > 0 ? (
                                    availableTimezones.map(tz => (
                                        <option key={tz} value={tz}>{tz}</option>
                                    ))
                                ) : (
                                    <option value={config.timezone}>{config.timezone || "Detectando..."}</option>
                                )}
                            </select>
                            <p className="text-[9px] italic px-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.timezone_hint', 'Used for AI appointment reasoning.')}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Intent Mapping (Span Full Width) */}
            <div className="xl:col-span-2 p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                    <Shield size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.high_confidence_mapping', 'Intent Mappings')}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(config.intent_rules || []).map((rule, i) => (
                        <div key={i} className="p-5 rounded-xl border relative group transition-all" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                            <button
                                onClick={() => {
                                    const updated = (config.intent_rules || []).filter((_, idx) => idx !== i);
                                    setConfig({ ...config, intent_rules: updated });
                                }}
                                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all outline-none"
                                style={{ color: 'var(--fg-muted)' }}
                                onMouseOver={e => e.currentTarget.style.color = 'var(--destructive)'}
                                onMouseOut={e => e.currentTarget.style.color = 'var(--fg-muted)'}
                            >
                                <X size={16} />
                            </button>
                            <span className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: 'var(--accent)' }}>{rule.intent}</span>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {rule.keywords.map((kw, ki) => (
                                    <span key={ki} className="text-[9px] font-bold px-2 py-1 rounded-lg border shadow-sm" style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border)', color: 'var(--fg-muted)' }}>{kw}</span>
                                ))}
                            </div>
                            {rule.suggestions && rule.suggestions.length > 0 && (
                                <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                                    <p className="text-[9px] font-black uppercase mb-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.reply_templates', 'Reply Templates')}</p>
                                    <div className="flex flex-wrap gap-1">
                                        {rule.suggestions.map((s, si) => (
                                            <span key={si} className="text-[10px] italic" style={{ color: 'var(--accent)' }}>"{s}"{si < rule.suggestions!.length - 1 ? "," : ""}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Add New Intent Card */}
                    <div className="p-6 border-2 border-dashed rounded-xl flex flex-col gap-3 justify-center" style={{ borderColor: 'var(--border)' }}>
                        <input
                            type="text"
                            value={newIntent.intent}
                            onChange={(e) => setNewIntent({ ...newIntent, intent: e.target.value })}
                            className="w-full p-2.5 rounded-xl border outline-none text-[12px] transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.intent_label_placeholder', 'Intent label...')}
                        />
                        <input
                            type="text"
                            value={newIntent.keywords}
                            onChange={(e) => setNewIntent({ ...newIntent, keywords: e.target.value })}
                            className="w-full p-2.5 rounded-xl border outline-none text-[12px] transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.keywords_placeholder', 'Keywords...')}
                        />
                        <button
                            onClick={() => {
                                if (newIntent.intent && newIntent.keywords) {
                                    const kws = newIntent.keywords.split(",").map(k => k.trim()).filter(k => k);
                                    const sugs = newIntent.suggestions.split(",").map(k => k.trim()).filter(k => k);
                                    setConfig({ ...config, intent_rules: [...config.intent_rules, { intent: newIntent.intent, keywords: kws, suggestions: sugs }] });
                                    setNewIntent({ keywords: "", intent: "", suggestions: "" });
                                }
                            }}
                            className="w-full py-2.5 font-bold rounded-xl text-[12px] transition-all active:scale-95 border-none outline-none"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                        >
                            {t('admin.actions.create_mapping', 'Create Mapping')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
