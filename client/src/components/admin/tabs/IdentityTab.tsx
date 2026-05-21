import { useTranslation } from "react-i18next";
import { Brain, Globe } from "lucide-react";
import type { AIConfig } from "../../../types/admin";

interface Props {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
}

export const IdentityTab = ({ config, setConfig }: Props) => {
    const { t, i18n } = useTranslation();

    const handleLanguageChange = (lang: string) => {
        setConfig({ ...config, language_code: lang });
        if (lang.startsWith('en')) {
            i18n.changeLanguage('en');
        } else {
            i18n.changeLanguage('es');
        }
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-8 rounded-[2rem] border shadow-sm space-y-6 h-fit" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                    <Brain size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.business_identity', 'Business Identity')}
                </h2>
                <div className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.business_name', 'Business Name')}</label>
                        <input
                            type="text"
                            value={config.business_name}
                            onChange={(e) => setConfig({ ...config, business_name: e.target.value })}
                            className="w-full p-4 rounded-xl border outline-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.business_name_placeholder', 'e.g., Acme Corp')}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.business_tone', 'AI Tone')}</label>
                        <select
                            value={config.tone}
                            onChange={(e) => setConfig({ ...config, tone: e.target.value })}
                            className="w-full p-4 rounded-xl border outline-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                        >
                            <option value="friendly, concise, and professional">{t('admin.tones.professional', 'Professional')}</option>
                            <option value="casual and energetic">{t('admin.tones.casual', 'Casual')}</option>
                            <option value="luxury and sophisticated">{t('admin.tones.formal', 'Formal')}</option>
                            <option value="technical and precise">{t('admin.tones.technical', 'Technical')}</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.business_description', 'Business Description')}</label>
                        <textarea
                            value={config.business_description}
                            onChange={(e) => setConfig({ ...config, business_description: e.target.value })}
                            className="w-full p-4 rounded-xl border outline-none h-32 resize-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.business_description_placeholder', 'What does your business do?')}
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-8 h-fit">
                <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <Brain size={20} style={{ color: 'var(--accent)', opacity: 0.8 }} /> {t('admin.fields.identity_prompt', 'System Prompt')}
                    </h2>
                    <div className="space-y-2">
                        <p className="text-[10px] mb-4 uppercase tracking-tighter font-bold" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.identity_prompt_hint', 'Core identity instructions for the AI')}</p>
                        <textarea
                            value={config.identity_prompt || ""}
                            onChange={(e) => setConfig({ ...config, identity_prompt: e.target.value })}
                            className="w-full p-4 rounded-xl border outline-none h-48 resize-none font-mono text-sm transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.identity_prompt_placeholder', 'You are an AI assistant...')}
                        />
                    </div>
                </div>

                <div className="p-8 rounded-[2rem] border shadow-sm space-y-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold pb-3 flex items-center gap-2 border-b" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <Globe size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.language_analytics', 'Language & Localization')}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.app_language', 'App Language')}</label>
                            <select
                                value={config.language_code}
                                onChange={(e) => handleLanguageChange(e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="es-CR">{t('admin.languages.spanish', 'Spanish')}</option>
                                <option value="en-US">{t('admin.languages.english', 'English')}</option>
                            </select>
                        </div>
                        <div className="flex flex-col justify-center">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={config.translate_messages}
                                        onChange={(e) => setConfig({ ...config, translate_messages: e.target.checked })}
                                    />
                                    <div 
                                        className="w-12 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                                        style={{ 
                                            backgroundColor: config.translate_messages ? 'var(--accent)' : 'var(--surface-2)',
                                            borderColor: config.translate_messages ? 'var(--accent)' : 'var(--border)'
                                        }}
                                    ></div>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold leading-tight" style={{ color: 'var(--fg-primary)' }}>{t('admin.fields.auto_translate', 'Auto Translate')}</span>
                                    <p className="text-[10px] mt-0.5" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.auto_translate_hint', 'Automatically translate incoming messages')}</p>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
