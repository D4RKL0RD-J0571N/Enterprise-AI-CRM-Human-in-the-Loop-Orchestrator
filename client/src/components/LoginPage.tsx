import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, ArrowRight, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { API_ENDPOINTS } from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const res = await fetch(API_ENDPOINTS.auth.login, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                login(data.access_token, { username, role: data.role });
                navigate('/dashboard');
            } else {
                const data = await res.json();
                setError(data.detail || t('auth.error_failed', 'Authentication failed.'));
            }
        } catch (err) {
            setError(t('auth.error_unreachable', 'Service unreachable.'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full font-sans" style={{ backgroundColor: 'var(--bg-base)' }}>
            
            {/* ── Left Panel: Brand / Ambient ── */}
            <div className="hidden lg:flex flex-col relative w-[45%] overflow-hidden shrink-0 border-r" style={{ borderColor: 'var(--border)' }}>
                {/* Ambient glow */}
                <div 
                    className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none opacity-20 mix-blend-screen"
                    style={{ backgroundColor: 'var(--accent)' }}
                />
                
                {/* Grid dots */}
                <div 
                    className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle, var(--fg-primary) 1px, transparent 1px)', backgroundSize: '64px 64px' }} 
                />

                <div className="relative z-10 flex flex-col justify-between h-full p-12">
                    {/* Brand Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent)' }}>
                            <ShieldCheck size={24} style={{ color: 'var(--bg-base)' }} />
                        </div>
                        <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                            CarBlock <span style={{ color: 'var(--accent)' }}>CRM</span>
                        </span>
                    </div>

                    {/* Marketing Copy */}
                    <div className="space-y-6 max-w-sm">
                        <h1 className="text-4xl font-bold tracking-tight leading-[1.1]" style={{ color: 'var(--fg-primary)' }}>
                            Precision Orchestration.
                        </h1>
                        <p className="text-[13px] leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                            Operator environment for human-in-the-loop AI interactions. 
                            Secure access only. Activity is monitored and logged.
                        </p>
                    </div>

                    {/* Version */}
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--status-ok)' }} />
                        <span className="text-[11px] font-mono tracking-widest uppercase" style={{ color: 'var(--fg-muted)' }}>
                            System Nominal · v4.0.0
                        </span>
                    </div>
                </div>
            </div>

            {/* ── Right Panel: Form ── */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
                
                {/* Mobile-only logo */}
                <div className="lg:hidden flex items-center gap-3 mb-12">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent)' }}>
                        <ShieldCheck size={24} style={{ color: 'var(--bg-base)' }} />
                    </div>
                    <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                        CarBlock <span style={{ color: 'var(--accent)' }}>CRM</span>
                    </span>
                </div>

                <div className="w-full max-w-[380px] space-y-8">
                    
                    <div className="space-y-2">
                        <h2 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                            Operator Login
                        </h2>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                            Enter your credentials to access the workspace.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                Identity
                            </label>
                            <div className="relative">
                                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--fg-disabled)' }} />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="operator@carblock.com"
                                    required
                                    className="w-full pl-10 pr-4 rounded-lg text-[13px] font-medium transition-shadow outline-none"
                                    style={{
                                        height: 44,
                                        backgroundColor: 'var(--surface)',
                                        border: '1px solid var(--border)',
                                        color: 'var(--fg-primary)'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = 'var(--accent)';
                                        e.target.style.boxShadow = '0 0 0 3px var(--accent-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'var(--border)';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                Passkey
                            </label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--fg-disabled)' }} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    className="w-full pl-10 pr-4 rounded-lg font-mono text-[13px] transition-shadow outline-none"
                                    style={{
                                        height: 44,
                                        backgroundColor: 'var(--surface)',
                                        border: '1px solid var(--border)',
                                        color: 'var(--fg-primary)'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = 'var(--accent)';
                                        e.target.style.boxShadow = '0 0 0 3px var(--accent-ring)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'var(--border)';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                            
                            {error && (
                                <div className="flex items-center gap-2 mt-2 p-2.5 rounded-md" style={{ backgroundColor: 'color-mix(in oklch, var(--status-err) 10%, transparent)', border: '1px solid color-mix(in oklch, var(--status-err) 20%, transparent)' }}>
                                    <AlertCircle size={14} style={{ color: 'var(--status-err)' }} className="shrink-0" />
                                    <p className="text-[11px] font-medium leading-none" style={{ color: 'var(--status-err)' }}>{error}</p>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-11 rounded-lg flex items-center justify-center gap-2 text-[12px] font-bold uppercase tracking-widest transition-all outline-none disabled:opacity-50 mt-2 hover:brightness-110 active:scale-[0.98]"
                            style={{
                                backgroundColor: 'var(--accent)',
                                color: 'var(--bg-base)',
                                border: '1px solid transparent'
                            }}
                            onFocus={(e) => {
                                e.target.style.boxShadow = '0 0 0 3px var(--accent-ring)';
                            }}
                            onBlur={(e) => {
                                e.target.style.boxShadow = 'none';
                            }}
                        >
                            {isLoading ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <>
                                    Authorize Access
                                    <ArrowRight size={16} />
                                </>
                            )}
                        </button>
                    </form>

                </div>
            </div>
            
        </div>
    );
}
