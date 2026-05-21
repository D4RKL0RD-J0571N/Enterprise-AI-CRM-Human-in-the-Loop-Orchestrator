import { MessageSquare, Mail, Instagram, Shield, Key, Server } from "lucide-react";
import type { AIConfig } from "../../../types/admin";

interface ChannelsTabProps {
    config: AIConfig;
    setConfig: (config: AIConfig) => void;
}

export function ChannelsTab({ config, setConfig }: ChannelsTabProps) {
    const updateField = (field: keyof AIConfig, value: any) => {
        setConfig({ ...config, [field]: value });
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* WhatsApp Integration */}
            <div className="p-8 rounded-[2rem] shadow-sm border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'color-mix(in oklch, var(--emerald) 20%, transparent)' }}>
                        <MessageSquare size={24} style={{ color: 'var(--emerald)' }} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>WhatsApp Business API</h3>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Connect your official WhatsApp Business account.</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase" style={{ backgroundColor: config.whatsapp_driver === 'meta' ? 'var(--emerald)' : 'var(--amber)', color: '#fff' }}>
                            {config.whatsapp_driver === 'meta' ? 'Live' : 'Sandbox (Mock)'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Driver Mode</label>
                        <select
                            value={config.whatsapp_driver || 'mock'}
                            onChange={(e) => updateField('whatsapp_driver', e.target.value)}
                            className="w-full p-4 rounded-xl border outline-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                        >
                            <option value="mock">Sandbox (Developer Mock)</option>
                            <option value="meta">Meta Cloud API (Official)</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Phone ID</label>
                        <input
                            type="text"
                            value={config.whatsapp_phone_id || ''}
                            onChange={(e) => updateField('whatsapp_phone_id', e.target.value)}
                            className="w-full p-4 rounded-xl border outline-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder="e.g. 1092837465"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>API Access Token</label>
                        <div className="relative">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                            <input
                                type="password"
                                value={config.whatsapp_api_token || ''}
                                onChange={(e) => updateField('whatsapp_api_token', e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="EAABw..."
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Email Integration */}
            <div className="p-8 rounded-[2rem] shadow-sm border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 20%, transparent)' }}>
                        <Mail size={24} style={{ color: 'var(--info)' }} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>Email (SMTP)</h3>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Send and receive messages via professional email.</p>
                    </div>
                    <div className="ml-auto">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase" style={{ backgroundColor: config.email_driver === 'smtp' ? 'var(--emerald)' : 'color-mix(in oklch, var(--fg-muted) 50%, transparent)', color: '#fff' }}>
                            {config.email_driver === 'smtp' ? 'Active' : 'Disabled'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Driver</label>
                            <select
                                value={config.email_driver || 'mock'}
                                onChange={(e) => updateField('email_driver', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="mock">None (Placeholder Messages)</option>
                                <option value="smtp">Standard SMTP Server</option>
                            </select>
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl border border-dashed self-start" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 50%, transparent)', borderColor: 'var(--border)' }}>
                        <h4 className="text-[11px] font-black uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: 'var(--info)' }}>
                            <Mail size={12} />
                            SMTP Setup Guide
                        </h4>
                        <ul className="space-y-3 text-[12px]" style={{ color: 'var(--fg-muted)' }}>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 20%, transparent)', color: 'var(--info)' }}>1</span>
                                <div>Enable <b style={{ color: 'var(--fg-primary)' }}>2FA</b> on your email account.</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 20%, transparent)', color: 'var(--info)' }}>2</span>
                                <div>Generate an <b style={{ color: 'var(--fg-primary)' }}>App Password</b> (Gmail calls this 'App Passwords').</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 20%, transparent)', color: 'var(--info)' }}>3</span>
                                <div>Use port <b style={{ color: 'var(--fg-primary)' }}>587</b> for TLS or <b style={{ color: 'var(--fg-primary)' }}>465</b> for SSL.</div>
                            </li>
                        </ul>
                    </div>
                </div>

                {config.email_driver === 'smtp' && (
                    <>
                        <div className="space-y-2 mt-6">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>SMTP Server</label>
                            <div className="relative">
                                <Server className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--fg-muted)' }} />
                                <input
                                    type="text"
                                    value={config.email_smtp_server || ''}
                                    onChange={(e) => updateField('email_smtp_server', e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 rounded-xl border outline-none transition-all"
                                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                    placeholder="smtp.gmail.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 mt-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>SMTP Port</label>
                            <input
                                type="number"
                                value={config.email_smtp_port || 587}
                                onChange={(e) => updateField('email_smtp_port', parseInt(e.target.value))}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="587"
                            />
                        </div>

                        <div className="space-y-2 mt-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>User / Email</label>
                            <input
                                type="text"
                                value={config.email_user || ''}
                                onChange={(e) => updateField('email_user', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="support@company.com"
                            />
                        </div>

                        <div className="space-y-2 mt-4">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Password / App Key</label>
                            <input
                                type="password"
                                value={config.email_password || ''}
                                onChange={(e) => updateField('email_password', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="••••••••"
                            />
                        </div>
                    </>
                )}
            </div>

            {/* Meta Integration (Instagram / Messenger) */}
            <div className="p-8 rounded-[2rem] shadow-sm border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 rounded-2xl" style={{ backgroundColor: 'color-mix(in oklch, #ec4899 20%, transparent)' }}>
                        <Instagram size={24} style={{ color: '#ec4899' }} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>Instagram & Messenger</h3>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Connect your Meta Business Page and Instagram accounts.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Meta Driver</label>
                            <select
                                value={config.meta_driver || 'mock'}
                                onChange={(e) => updateField('meta_driver', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="mock">Sandbox (Developer Mock)</option>
                                <option value="meta">Meta Graph API (Official)</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Instagram Business ID</label>
                            <input
                                type="text"
                                value={config.instagram_business_id || ''}
                                onChange={(e) => updateField('instagram_business_id', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="e.g. 178414000..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'var(--fg-muted)' }}>Page Access Token</label>
                            <input
                                type="password"
                                value={config.facebook_api_token || ''}
                                onChange={(e) => updateField('facebook_api_token', e.target.value)}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder="EAAC..."
                            />
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl border border-dashed self-start" style={{ backgroundColor: 'color-mix(in oklch, var(--surface-2) 50%, transparent)', borderColor: 'var(--border)' }}>
                        <h4 className="text-[11px] font-black uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: '#ec4899' }}>
                            <Shield size={12} />
                            How to Link Meta
                        </h4>
                        <ul className="space-y-3 text-[12px]" style={{ color: 'var(--fg-muted)' }}>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, #ec4899 20%, transparent)', color: '#ec4899' }}>1</span>
                                <div>Create a Meta App in <b style={{ color: 'var(--fg-primary)' }}>developers.facebook.com</b></div>
                            </li>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, #ec4899 20%, transparent)', color: '#ec4899' }}>2</span>
                                <div>Add <b style={{ color: 'var(--fg-primary)' }}>WhatsApp</b> or <b style={{ color: 'var(--fg-primary)' }}>Messenger</b> products to your app.</div>
                            </li>
                            <li className="flex gap-2">
                                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 font-bold" style={{ backgroundColor: 'color-mix(in oklch, #ec4899 20%, transparent)', color: '#ec4899' }}>3</span>
                                <div>Generate a <b style={{ color: 'var(--fg-primary)' }}>Permanent system user token</b> with <i style={{ color: 'var(--fg-primary)' }}>whatsapp_business_messaging</i> permissions.</div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="flex gap-4 p-6 rounded-[1.5rem] border" style={{ backgroundColor: 'color-mix(in oklch, var(--accent) 10%, transparent)', borderColor: 'color-mix(in oklch, var(--accent) 20%, transparent)' }}>
                <Shield size={32} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <div>
                    <h4 className="font-bold" style={{ color: 'var(--accent)' }}>Security Note</h4>
                    <p className="text-[11px] mt-1" style={{ color: 'color-mix(in oklch, var(--accent) 80%, black)' }}>
                        All API tokens and passwords are encrypted using AES-256 before being stored in our database.
                        Never share your verify tokens or access keys with unauthorized users.
                    </p>
                </div>
            </div>
        </div >
    );
}
