import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { API_ENDPOINTS } from "../../../lib/api";
import { useAuth } from "../../../context/AuthContext";
import { Key, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

interface LicensePayload {
    business_name: string;
    plan: string;
    features: string[];
    max_seats: number;
    expires_at: string;
}

export function LicenseTab() {
    const { t } = useTranslation();
    const { token } = useAuth();

    const [status, setStatus] = useState<"loading" | "active" | "missing" | "invalid">("loading");
    const [payload, setPayload] = useState<LicensePayload | null>(null);
    const [licenseKey, setLicenseKey] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.admin.license, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setStatus(data.status);
            if (data.payload) setPayload(data.payload);
            if (data.error) setError(data.error);
        } catch (err) {
            console.error(err);
            setStatus("invalid");
        }
    };

    const handleUpload = async () => {
        if (!licenseKey.trim()) return;
        setIsSubmitting(true);
        setError("");
        setMessage("");

        try {
            const res = await fetch(API_ENDPOINTS.admin.license, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ license_key: licenseKey.trim() })
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.detail || "Failed to activate license");

            setMessage(t('admin.license.success'));
            setPayload(data.payload);
            setStatus("active");
            setLicenseKey("");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                    <Key size={20} style={{ color: 'var(--accent)' }} />
                    {t('admin.license.title')}
                </h2>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" 
                    style={{ 
                        backgroundColor: status === "active" ? 'color-mix(in oklch, var(--emerald) 20%, transparent)' : 'color-mix(in oklch, var(--destructive) 20%, transparent)',
                        color: status === "active" ? 'var(--emerald)' : 'var(--destructive)'
                    }}>
                    {t(`admin.license.${status}`)}
                </span>
            </div>

            {/* Status Card */}
            <div className="p-6 rounded-[2rem] shadow-sm border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                {status === "loading" ? (
                    <div className="flex items-center justify-center p-6">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--fg-muted)' }} />
                    </div>
                ) : status === "active" && payload ? (
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <div className="p-3 rounded-full" style={{ backgroundColor: 'color-mix(in oklch, var(--emerald) 20%, transparent)' }}>
                                <CheckCircle size={32} style={{ color: 'var(--emerald)' }} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold" style={{ color: 'var(--fg-primary)' }}>{payload.business_name}</h3>
                                <p className="text-[13px] mb-2" style={{ color: 'var(--fg-muted)' }}>
                                    {t('admin.license.plan')}: <span className="uppercase font-semibold" style={{ color: 'var(--fg-primary)' }}>{payload.plan}</span>
                                </p>
                                <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                                    {t('admin.license.expires')}: {new Date(payload.expires_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-4 text-[13px]">
                            <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                <span className="block text-[11px] uppercase mb-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.license.max_seats')}</span>
                                <span className="font-mono font-bold" style={{ color: 'var(--fg-primary)' }}>{payload.max_seats}</span>
                            </div>
                            <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                <span className="block text-[11px] uppercase mb-1" style={{ color: 'var(--fg-muted)' }}>{t('admin.license.features')}</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {payload.features.map(f => (
                                        <span key={f} className="px-1.5 py-0.5 rounded text-[10px] font-bold" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 20%, transparent)', color: 'var(--info)' }}>
                                            {f}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-6">
                        <AlertTriangle className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--amber)' }} />
                        <h3 className="text-lg font-medium" style={{ color: 'var(--fg-primary)' }}>{t('admin.license.action_required')}</h3>
                        <p className="text-[13px] max-w-md mx-auto mt-2" style={{ color: 'var(--fg-muted)' }}>
                            {t('admin.license.no_license_found')}
                        </p>
                    </div>
                )}
            </div>

            {/* Upload Form */}
            <div className="p-6 rounded-[2rem] border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h3 className="text-[13px] font-semibold mb-3" style={{ color: 'var(--fg-primary)' }}>{t('admin.license.update_key')}</h3>
                <textarea
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    placeholder={t('admin.license.placeholder')}
                    className="w-full h-24 p-3 text-[12px] font-mono rounded-xl border outline-none mb-3 resize-none transition-all"
                    style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                    spellCheck={false}
                />

                {error && <p className="text-[11px] font-bold mb-3" style={{ color: 'var(--destructive)' }}>{error}</p>}
                {message && <p className="text-[11px] font-bold mb-3" style={{ color: 'var(--emerald)' }}>{message}</p>}

                <button
                    onClick={handleUpload}
                    disabled={isSubmitting || !licenseKey}
                    className="px-6 py-3 font-black rounded-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 outline-none border-none shadow-xl"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                >
                    {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                    {t('admin.license.activate')}
                </button>
            </div>
        </div>
    );
}
