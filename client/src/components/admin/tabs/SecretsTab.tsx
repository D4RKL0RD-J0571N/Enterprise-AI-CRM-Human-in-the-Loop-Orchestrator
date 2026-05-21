import { Shield, Key, Server, Lock } from "lucide-react";
import type { AIConfig } from "../../../types/admin";
import { useTranslation } from "react-i18next";

interface SecretsTabProps {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
}

export function SecretsTab({ config, setConfig }: SecretsTabProps) {
    const { t } = useTranslation();

    const handleChange = (field: keyof AIConfig, value: string) => {
        setConfig({ ...config, [field]: value });
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-8 rounded-[2rem] border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'color-mix(in oklch, var(--destructive) 20%, transparent)' }}>
                        <Lock size={24} style={{ color: 'var(--destructive)' }} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.title', 'Secure Secrets')}</h2>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.secrets.subtitle', 'Manage API keys and external credentials.')}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* OpenAI / LLM Configuration */}
                    <div className="space-y-6">
                        <h3 className="text-[11px] font-black uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                            <BrainIcon className="w-4 h-4" /> {t('admin.secrets.llm_config', 'LLM Provider Configuration')}
                        </h3>

                        <div className="space-y-2">
                            <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.api_key_label', 'API Key')}</label>
                            <div className="relative">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                <input
                                    type="password"
                                    value={config.openai_api_key || ""}
                                    onChange={(e) => handleChange("openai_api_key", e.target.value)}
                                    placeholder={t('admin.secrets.api_key_placeholder', 'sk-...')}
                                    className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none text-[13px] transition-all"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                />
                            </div>
                            <p className="text-[10px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.secrets.api_key_hint', 'Required for OpenAI models. Ignored for local/LM Studio.')}</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.api_base_label', 'API Base URL')}</label>
                            <div className="relative">
                                <Server className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                <input
                                    type="text"
                                    value={config.openai_api_base || ""}
                                    onChange={(e) => handleChange("openai_api_base", e.target.value)}
                                    placeholder="http://localhost:1234/v1"
                                    className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none text-[13px] transition-all font-mono"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                />
                            </div>
                            <p className="text-[10px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.secrets.api_base_hint', 'Leave blank for default OpenAI API. Modify for LM Studio/Ollama.')}</p>
                        </div>
                    </div>

                    {/* WhatsApp Configuration */}
                    <div className="space-y-6">
                        <h3 className="text-[11px] font-black uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--fg-muted)' }}>
                            <MessageCircleIcon className="w-4 h-4" /> {t('admin.secrets.whatsapp_config', 'WhatsApp Configuration')}
                        </h3>

                        <div className="space-y-2">
                            <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.whatsapp_token_label', 'Permanent Access Token')}</label>
                            <div className="relative">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                <input
                                    type="password"
                                    value={config.whatsapp_api_token || ""}
                                    onChange={(e) => handleChange("whatsapp_api_token", e.target.value)}
                                    placeholder={t('admin.secrets.whatsapp_token_placeholder', 'EAABw...')}
                                    className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none text-[13px] transition-all"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px color-mix(in oklch, var(--emerald) 50%, transparent)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t grid grid-cols-1 md:grid-cols-2 gap-8" style={{ borderColor: 'var(--border)' }}>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.whatsapp_driver_label', 'WhatsApp Driver')}</label>
                            <select
                                value={config.whatsapp_driver || "mock"}
                                onChange={(e) => handleChange("whatsapp_driver", e.target.value as any)}
                                className="w-full p-4 rounded-xl border outline-none text-[13px] transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px color-mix(in oklch, var(--emerald) 50%, transparent)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="mock">{t('admin.secrets.whatsapp_driver_mock', 'Sandbox (Developer Mode)')}</option>
                                <option value="meta">{t('admin.secrets.whatsapp_driver_meta', 'Meta Cloud API (Official)')}</option>
                            </select>
                            <p className="text-[10px] italic" style={{ color: 'var(--fg-muted)' }}>{t('admin.secrets.whatsapp_driver_hint', 'Use Sandbox for local testing. Switch to Meta when deploying.')}</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {config.whatsapp_driver === 'meta' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.whatsapp_phone_id_label', 'Phone Number ID')}</label>
                                <div className="relative">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                    <input
                                        type="text"
                                        value={config.whatsapp_phone_id || ""}
                                        onChange={(e) => handleChange("whatsapp_phone_id", e.target.value)}
                                        placeholder={t('admin.secrets.whatsapp_phone_id_placeholder', 'e.g. 1092837465...')}
                                        className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none text-[13px] transition-all"
                                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                        onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px color-mix(in oklch, var(--emerald) 50%, transparent)'}
                                        onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                    />
                                </div>
                            </div>
                        )}
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.secrets.verify_token_label', 'Webhook Verify Token')}</label>
                            <div className="relative">
                                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                <input
                                    type="text"
                                    value={config.whatsapp_verify_token || ""}
                                    onChange={(e) => handleChange("whatsapp_verify_token", e.target.value)}
                                    placeholder={t('admin.secrets.verify_token_placeholder', 'Custom secure string...')}
                                    className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none text-[13px] transition-all font-mono"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px color-mix(in oklch, var(--emerald) 50%, transparent)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function BrainIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
            <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
            <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
            <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
            <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
            <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
            <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
            <path d="M6 18a4 4 0 0 1-1.97-3.284" />
            <path d="M17.97 14.716A4 4 0 0 1 18 18" />
        </svg>
    )
}

function MessageCircleIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" />
        </svg>
    )
}
