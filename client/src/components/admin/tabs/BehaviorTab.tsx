import { Sliders, X, Plus, AlertTriangle } from "lucide-react";
import type { AIConfig } from "../../../types/admin";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface Props {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
}

export const BehaviorTab = ({ config, setConfig }: Props) => {
    const { t } = useTranslation();
    const [newRule, setNewRule] = useState("");
    const [newTopic, setNewTopic] = useState("");

    const SUGGESTED_TOPICS = [
        "Politics", "Adult Content", "Financial Advice", "Medical Diagnoses", "Competitor Pricing", "Passwords/Credentials"
    ];

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Rules Section */}
            <div className="p-8 rounded-[2rem] border shadow-sm space-y-6 flex flex-col h-fit" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                    <Sliders size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.operational_rules') || "Operational Rules"}
                </h2>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {(config.rules || []).map((rule, i) => (
                        <div key={i} className="flex items-start justify-between p-4 rounded-xl group transition-all border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                            <span className="text-sm leading-relaxed break-words flex-1 pr-4" style={{ color: 'var(--fg-primary)' }}>{rule}</span>
                            <button
                                onClick={() => setConfig({ ...config, rules: (config.rules || []).filter((_, idx) => idx !== i) })}
                                className="opacity-0 group-hover:opacity-100 p-2 rounded-lg transition-opacity flex-shrink-0"
                                style={{ color: 'var(--destructive)' }}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="flex gap-2 pt-4 border-t mt-auto" style={{ borderColor: 'var(--border)' }}>
                    <input
                        type="text"
                        value={newRule}
                        onChange={(e) => setNewRule(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && newRule && (setConfig({ ...config, rules: [...(config.rules || []), newRule] }), setNewRule(""))}
                        className="flex-1 p-4 rounded-xl border outline-none text-sm transition-all"
                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                        onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                        onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                        placeholder={t('admin.fields.operational_rules_placeholder') || "e.g. Always ask for order number..."}
                    />
                    <button
                        onClick={() => { if (newRule) { setConfig({ ...config, rules: [...(config.rules || []), newRule] }); setNewRule(""); } }}
                        className="p-4 rounded-xl shadow-lg transition-transform active:scale-95 border-none outline-none"
                        style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                    >
                        <Plus size={20} />
                    </button>
                </div>
            </div>

            {/* Thresholds & Topics */}
            <div className="space-y-8 h-fit">
                <div className="p-8 rounded-[2rem] border shadow-sm space-y-8" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <Sliders size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.thresholds') || "Confidence Thresholds"}
                    </h2>
                    <div className="space-y-10">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-[13px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.fields.auto_respond') || "Auto-Response Threshold (%)"}</label>
                                <span className="font-black text-xl" style={{ color: 'var(--accent)' }}>{config.auto_respond_threshold}%</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="100"
                                value={config.auto_respond_threshold}
                                onChange={(e) => setConfig({ ...config, auto_respond_threshold: parseInt(e.target.value) })}
                                style={{ accentColor: 'var(--accent)', backgroundColor: 'var(--surface-2)' }}
                                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
                            />
                            <p className="text-[10px] leading-relaxed uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.auto_respond_help') || "AI will respond autonomously..."}</p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-[13px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.fields.manual_review') || "Manual Review Threshold (%)"}</label>
                                <span className="font-black text-xl" style={{ color: 'var(--accent)' }}>{config.review_threshold}%</span>
                            </div>
                            <input
                                type="range"
                                min="0" max="100"
                                value={config.review_threshold}
                                onChange={(e) => setConfig({ ...config, review_threshold: parseInt(e.target.value) })}
                                style={{ accentColor: 'var(--accent)', backgroundColor: 'var(--surface-2)' }}
                                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
                            />
                            <p className="text-[10px] leading-relaxed uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.manual_review_help') || "AI will require approval..."}</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <AlertTriangle size={20} style={{ color: 'var(--destructive)' }} /> {t('admin.sections.forbidden_topics') || "Forbidden Topics"}
                    </h2>
                    <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.forbidden_topics_help') || "Topics the AI is strictly forbidden from discussing or judging."}</p>
                    <div className="flex flex-wrap gap-2">
                        {config.forbidden_topics?.map((topic, i) => (
                            <span key={i} className="px-4 py-2 rounded-xl text-[11px] font-bold flex items-center gap-2 group transition-all border" style={{ backgroundColor: 'color-mix(in oklch, var(--destructive) 10%, transparent)', color: 'var(--destructive)', borderColor: 'color-mix(in oklch, var(--destructive) 20%, transparent)' }}>
                                {topic}
                                <button onClick={() => setConfig({ ...config, forbidden_topics: config.forbidden_topics.filter((_, idx) => idx !== i) })}>
                                    <X size={14} className="hover:scale-125 transition-transform" />
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2 pt-4">
                        <input
                            type="text"
                            value={newTopic}
                            onChange={(e) => setNewTopic(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && newTopic && (setConfig({ ...config, forbidden_topics: [...(config.forbidden_topics || []), newTopic] }), setNewTopic(""))}
                            className="flex-1 p-4 rounded-xl border outline-none text-[13px] transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px color-mix(in oklch, var(--destructive) 50%, transparent)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.forbidden_topics_placeholder') || "e.g. Politics, religion..."}
                        />
                        <button
                            onClick={() => { if (newTopic) { setConfig({ ...config, forbidden_topics: [...(config.forbidden_topics || []), newTopic] }); setNewTopic(""); } }}
                            className="p-4 rounded-xl shadow-lg transition-all active:scale-95 outline-none border-none"
                            style={{ 
                                backgroundColor: newTopic ? 'var(--destructive)' : 'var(--surface-2)', 
                                color: newTopic ? 'white' : 'var(--fg-muted)' 
                            }}
                        >
                            <Plus size={20} />
                        </button>
                    </div>

                    <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-3" style={{ color: 'var(--fg-muted)' }}>Suggested Guardrails</p>
                        <div className="flex flex-wrap gap-2">
                            {SUGGESTED_TOPICS.filter(t => !(config.forbidden_topics || []).includes(t)).map((topic) => (
                                <button
                                    key={topic}
                                    onClick={() => setConfig({ ...config, forbidden_topics: [...(config.forbidden_topics || []), topic] })}
                                    className="px-3 py-1.5 border border-dashed rounded-full text-[10px] font-bold transition-all"
                                    style={{ borderColor: 'var(--border)', color: 'var(--fg-muted)' }}
                                    onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--destructive)'; e.currentTarget.style.color = 'var(--destructive)'; }}
                                    onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-muted)'; }}
                                >
                                    + {topic}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
