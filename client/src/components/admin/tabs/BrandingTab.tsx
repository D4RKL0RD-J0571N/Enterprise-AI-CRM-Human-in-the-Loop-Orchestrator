import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Image as ImageIcon, Layout, CheckCircle, Shield, Trash2, Plus, Type } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { AIConfig } from "../../../types/admin";

interface Props {
    config: AIConfig;
    setConfig: Dispatch<SetStateAction<AIConfig>>;
}

export const BrandingTab = ({ config, setConfig }: Props) => {
    const { t } = useTranslation();
    const [newThemeName, setNewThemeName] = useState("");
    const [isSavingTheme, setIsSavingTheme] = useState(false);
    
    const getWorkspace = () => {
        try {
            return typeof config.workspace_config === 'string'
                ? JSON.parse(config.workspace_config || "{}")
                : (config.workspace_config || {});
        } catch (e) { return {}; }
    };

    const ws = getWorkspace();
    const density = config.ui_density || 'comfortable';
    const sectionPadding = density === 'compact' ? '1.5rem' : '2rem';
    const sectionRadius = `${Math.max(12, ws.border_radius ?? 12)}px`;

    const updateConfigAndWorkspace = (configUpdates: Partial<AIConfig>, wsUpdates: Record<string, any> = {}) => {
        const latestWS = getWorkspace();
        const newWS = { ...latestWS, ...wsUpdates };
        setConfig(previousConfig => ({
            ...previousConfig,
            ...configUpdates,
            workspace_config: JSON.stringify(newWS)
        }));
    };

    const systemPresets = [
        { id: 'carblock-midnight', name: 'CarBlock Midnight', primary: '#F29422', secondary: '#F29422', bg: '#000000', border: '#D4AF37' },
        { id: 'arctic-minimal', name: 'Arctic Minimal', primary: '#1a1a1a', secondary: '#4b5563', bg: '#ffffff', border: '#e2e8f0' },
        { id: 'neon-violet', name: 'Neon Violet', primary: '#7c3aed', secondary: '#3b82f6', bg: '#0d0d1a', border: '#1e1e3f' },
    ];

    const customThemes = ws.custom_themes || [];

    const applyPreset = (presetId: string, isCustom = false) => {
        const theme = isCustom 
            ? customThemes.find((t: any) => t.id === presetId)
            : systemPresets.find((t: any) => t.id === presetId);
            
        if (!theme) return;

        const newWS = {
            ...ws,
            theme_preset: presetId,
            secondary_color: theme.secondary,
            bg_color: theme.bg,
            border_radius: theme.radius || ws.border_radius || 12
        };
        
        setConfig(previousConfig => ({
            ...previousConfig,
            primary_color: theme.primary,
            workspace_config: JSON.stringify(newWS)
        }));
    };

    const saveCustomTheme = () => {
        if (!newThemeName.trim()) return;
        const newTheme = {
            id: `custom-${Date.now()}`,
            name: newThemeName.trim(),
            primary: config.primary_color,
            secondary: ws.secondary_color || config.primary_color,
            bg: ws.bg_color || '#000000',
            radius: ws.border_radius || 12
        };
        
        updateConfigAndWorkspace({}, {
            custom_themes: [...customThemes, newTheme],
            theme_preset: newTheme.id
        });
        setNewThemeName("");
        setIsSavingTheme(false);
    };

    const deleteCustomTheme = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const updated = customThemes.filter((t: any) => t.id !== id);
        const wsUpdates: Record<string, any> = { custom_themes: updated };
        if (ws.theme_preset === id) {
            wsUpdates.theme_preset = 'carblock-midnight';
        }
        updateConfigAndWorkspace({}, wsUpdates);
    };

    const colors = [
        { name: "Blue", value: "#2563eb" },
        { name: "Green", value: "#10b981" },
        { name: "Navy", value: "#1e3a8a" },
        { name: "Gold", value: "#d4af37" },
        { name: "Purple", value: "#7c3aed" },
        { name: "Orange", value: "#f59e0b" },
        { name: "Rose", value: "#e11d48" },
        { name: "Cyan", value: "#06b6d4" },
    ];

    const bgColors = [
        { name: "Slate", value: "#030712" },
        { name: "Midnight", value: "#020617" },
        { name: "Ocean", value: "#080c1d" },
        { name: "Forest", value: "#06130b" },
        { name: "Pure", value: "#000000" },
    ];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Live Preview Header */}
            <div className="p-8 border shadow-xl relative overflow-hidden group transition-all mb-8 flex justify-between items-center"
                style={{ backgroundColor: 'var(--brand-bg)', borderRadius: 'var(--brand-radius)', borderColor: 'var(--border)' }}>
                <div
                    className="absolute inset-0 bg-gradient-to-r pointer-events-none opacity-[0.03]"
                    style={{ background: `linear-gradient(to right, ${config.primary_color}, ${ws.secondary_color || config.primary_color})` }}
                ></div>

                <div className="relative flex items-center gap-6 z-10">
                    <div className="w-14 h-14 flex items-center justify-center p-2 shadow-xl border bg-white" style={{ borderColor: 'var(--border)', borderRadius: `${ws.border_radius ?? 12}px` }}>
                        {config.logo_url ? <img src={config.logo_url} className="max-h-full object-contain" /> : <Shield size={28} style={{ color: config.primary_color }} />}
                    </div>
                    <div>
                        <h4 className="text-2xl font-black uppercase tracking-tighter" style={{ color: 'var(--fg-primary)' }}>{config.business_name || "Business Name"}</h4>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: ws.secondary_color || config.primary_color }}></span>
                            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.branding.live_engine', "LIVE THEME PREVIEW")}</span>
                        </div>
                    </div>
                </div>
                
                <div className="relative z-10 hidden sm:flex items-center gap-4">
                    <div className="px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-lg transition-transform" 
                         style={{ backgroundColor: config.primary_color, color: 'var(--brand-primary-foreground, #ffffff)' }}>
                        Primary Action
                    </div>
                    <div className="px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest shadow-sm border transition-transform" 
                         style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}>
                        Secondary
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Column: Colors & Typography */}
                <div className="xl:col-span-2 space-y-8">
                    <div className="border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', padding: sectionPadding, borderRadius: sectionRadius }}>
                        <h3 className="text-[12px] font-bold uppercase tracking-widest flex items-center gap-2 mb-8" style={{ color: 'var(--fg-primary)' }}>
                            <Layout size={16} style={{ color: 'var(--accent)' }}/> Base Colors
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Primary Color */}
                            <div className="space-y-4">
                                <label className="text-[10px] font-bold uppercase tracking-widest flex items-center justify-between" style={{ color: 'var(--fg-muted)' }}>
                                    <span>Primary Brand Color</span>
                                    <span className="font-mono">{config.primary_color || '#000'}</span>
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c) => (
                                        <button
                                            key={c.value}
                                            type="button"
                                            onClick={() => {
                                                updateConfigAndWorkspace(
                                                    { primary_color: c.value },
                                                    { theme_preset: 'custom' }
                                                );
                                            }}
                                            className="w-8 h-8 rounded-full transition-all outline-none border-2"
                                            style={{ 
                                                backgroundColor: c.value,
                                                borderColor: config.primary_color === c.value ? 'var(--fg-primary)' : 'transparent',
                                                transform: config.primary_color === c.value ? 'scale(1.1)' : 'scale(1)'
                                            }}
                                            title={c.name}
                                            aria-label={`Select ${c.name}`}
                                        />
                                    ))}
                                    <div className="relative w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer hover:border-[var(--fg-primary)] transition-all"
                                        style={{ borderColor: 'var(--border)' }}>
                                        <input
                                            type="color"
                                            value={config.primary_color}
                                            onChange={(e) => {
                                                updateConfigAndWorkspace(
                                                    { primary_color: e.target.value },
                                                    { theme_preset: 'custom' }
                                                );
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                            title="Custom Color"
                                        />
                                        <Plus size={14} style={{ color: 'var(--fg-muted)' }} />
                                    </div>
                                </div>
                            </div>

                            {/* Secondary Color */}
                            <div className="space-y-4">
                                <label className="text-[10px] font-bold uppercase tracking-widest flex items-center justify-between" style={{ color: 'var(--fg-muted)' }}>
                                    <span>Secondary Accent Color</span>
                                    <span className="font-mono">{ws.secondary_color || config.primary_color}</span>
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c) => (
                                        <button
                                            key={c.value}
                                            type="button"
                                            onClick={() => {
                                                updateConfigAndWorkspace(
                                                    {},
                                                    { secondary_color: c.value, theme_preset: 'custom' }
                                                );
                                            }}
                                            className="w-8 h-8 rounded-full transition-all outline-none border-2"
                                            style={{ 
                                                backgroundColor: c.value,
                                                borderColor: ws.secondary_color === c.value ? 'var(--fg-primary)' : 'transparent',
                                                transform: ws.secondary_color === c.value ? 'scale(1.1)' : 'scale(1)'
                                            }}
                                            title={c.name}
                                            aria-label={`Select ${c.name}`}
                                        />
                                    ))}
                                    <div className="relative w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer hover:border-[var(--fg-primary)] transition-all"
                                        style={{ borderColor: 'var(--border)' }}>
                                        <input
                                            type="color"
                                            value={ws.secondary_color || config.primary_color}
                                            onChange={(e) => {
                                                updateConfigAndWorkspace(
                                                    {},
                                                    { secondary_color: e.target.value, theme_preset: 'custom' }
                                                );
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                        />
                                        <Plus size={14} style={{ color: 'var(--fg-muted)' }} />
                                    </div>
                                </div>
                            </div>

                            {/* Background Color */}
                            <div className="space-y-4 md:col-span-2 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                                <label className="text-[10px] font-bold uppercase tracking-widest flex items-center justify-between" style={{ color: 'var(--fg-muted)' }}>
                                    <span>Workspace Background (Dark Mode)</span>
                                    <span className="font-mono">{ws.bg_color || '#030712'}</span>
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {bgColors.map((c) => (
                                        <button
                                            key={c.value}
                                            type="button"
                                            onClick={() => {
                                                updateConfigAndWorkspace(
                                                    {},
                                                    { bg_color: c.value, theme_preset: 'custom' }
                                                );
                                            }}
                                            className="w-10 h-10 rounded-xl transition-all outline-none border-2 flex items-center justify-center"
                                            style={{ 
                                                backgroundColor: c.value,
                                                borderColor: ws.bg_color === c.value ? 'var(--fg-primary)' : 'var(--border)',
                                            }}
                                            title={c.name}
                                        >
                                            {ws.bg_color === c.value && <CheckCircle size={14} style={{ color: 'var(--fg-muted)' }} />}
                                        </button>
                                    ))}
                                    <div className="relative w-10 h-10 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer hover:border-[var(--fg-primary)] transition-all"
                                        style={{ borderColor: 'var(--border)' }}>
                                        <input
                                            type="color"
                                            value={ws.bg_color || "#030712"}
                                            onChange={(e) => {
                                                updateConfigAndWorkspace(
                                                    {},
                                                    { bg_color: e.target.value, theme_preset: 'custom' }
                                                );
                                            }}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                        />
                                        <Plus size={16} style={{ color: 'var(--fg-muted)' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border shadow-sm" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', padding: sectionPadding, borderRadius: sectionRadius }}>
                        <h3 className="text-[12px] font-bold uppercase tracking-widest flex items-center gap-2 mb-8" style={{ color: 'var(--fg-primary)' }}>
                            <Type size={16} style={{ color: 'var(--accent)' }}/> UI Properties
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            {/* Interface Roundness */}
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-bold uppercase tracking-widest select-none" style={{ color: 'var(--fg-muted)' }}>
                                        Interface Roundness
                                    </label>
                                    <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--fg-muted)' }}>{ws.border_radius ?? 12}px</span>
                                </div>
                                <input
                                    type="range"
                                    min="0" max="32"
                                    value={ws.border_radius ?? 12}
                                    onChange={(e) => {
                                        updateConfigAndWorkspace(
                                            {},
                                            { border_radius: parseInt(e.target.value), theme_preset: 'custom' }
                                        );
                                    }}
                                    className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                                    style={{ backgroundColor: 'var(--surface-2)', accentColor: 'var(--accent)' }}
                                />
                                <div className="flex justify-between text-[9px] uppercase font-bold tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                    <span>Sharp</span>
                                    <span>Standard</span>
                                    <span>Rounded</span>
                                </div>
                            </div>

                            {/* UI Density */}
                            <div className="space-y-6">
                                <label className="text-[10px] font-bold uppercase tracking-widest block" style={{ color: 'var(--fg-muted)' }}>
                                    Interface Density
                                </label>
                                <div className="flex gap-2">
                                    {[
                                        { id: "comfortable", label: "Comfortable" },
                                        { id: "compact", label: "Compact" }
                                    ].map((opt) => (
                                        <button
                                            key={opt.id}
                                            onClick={() => setConfig({ ...config, ui_density: opt.id as any })}
                                            className="flex-1 py-3 transition-all font-bold text-[10px] uppercase tracking-widest border rounded-xl outline-none"
                                            style={{ 
                                                borderColor: config.ui_density === opt.id ? 'var(--accent)' : 'var(--border)', 
                                                color: config.ui_density === opt.id ? 'var(--accent)' : 'var(--fg-muted)',
                                                backgroundColor: config.ui_density === opt.id ? 'color-mix(in oklch, var(--accent) 10%, transparent)' : 'transparent'
                                            }}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t" style={{ borderColor: 'var(--border)' }}>
                            <label className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 mb-4" style={{ color: 'var(--fg-muted)' }}>
                                <ImageIcon size={14} /> Logo & Favicon URL
                            </label>
                            <input
                                type="text"
                                value={config.logo_url || ""}
                                onChange={(e) => setConfig({ ...config, logo_url: e.target.value })}
                                placeholder="https://example.com/logo.png"
                                className="w-full px-4 py-3 rounded-xl border text-[13px] outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Theme Presets & Saves */}
                <div className="space-y-6">
                    <div className="border shadow-sm sticky top-6" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', padding: sectionPadding, borderRadius: sectionRadius }}>
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-[12px] font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                                Theme Manager
                            </h3>
                        </div>

                        {/* Save Theme Section */}
                        <div className="space-y-3 mb-8 pb-8 border-b" style={{ borderColor: 'var(--border)' }}>
                            {isSavingTheme ? (
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        autoFocus
                                        value={newThemeName}
                                        onChange={e => setNewThemeName(e.target.value)}
                                        placeholder="Theme name..." 
                                        className="flex-1 px-3 py-2 text-[12px] rounded-lg border outline-none font-bold"
                                        style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                        onKeyDown={e => e.key === 'Enter' && saveCustomTheme()}
                                    />
                                    <button 
                                        type="button"
                                        onClick={saveCustomTheme}
                                        className="px-3 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-colors outline-none"
                                        style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                                    >
                                        Save
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    type="button"
                                    onClick={() => setIsSavingTheme(true)}
                                    className="w-full py-3 rounded-xl border border-dashed flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-widest transition-colors outline-none hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                    style={{ borderColor: 'var(--border)', color: 'var(--fg-muted)' }}
                                >
                                    <Plus size={14} /> Save Current as Theme
                                </button>
                            )}
                        </div>

                        {/* Custom Themes List */}
                        {customThemes.length > 0 && (
                            <div className="mb-8">
                                <label className="text-[9px] font-bold uppercase tracking-widest block mb-3" style={{ color: 'var(--fg-muted)' }}>Your Themes</label>
                                <div className="space-y-2">
                                    {customThemes.map((t: any) => (
                                        <div key={t.id} className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => applyPreset(t.id, true)}
                                                className="flex-1 p-3 rounded-xl border transition-all text-left flex items-center justify-between outline-none"
                                                style={{ 
                                                    backgroundColor: ws.theme_preset === t.id ? 'var(--surface-2)' : 'transparent',
                                                    borderColor: ws.theme_preset === t.id ? 'var(--accent)' : 'var(--border)'
                                                }}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex -space-x-1">
                                                        <div className="w-4 h-4 rounded-full border border-[var(--surface)]" style={{ backgroundColor: t.primary }}></div>
                                                        <div className="w-4 h-4 rounded-full border border-[var(--surface)]" style={{ backgroundColor: t.secondary }}></div>
                                                    </div>
                                                    <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-primary)' }}>{t.name}</span>
                                                </div>
                                                {ws.theme_preset === t.id && <CheckCircle size={14} style={{ color: 'var(--accent)' }} />}
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={(e) => deleteCustomTheme(t.id, e)}
                                                className="w-10 flex items-center justify-center rounded-xl border transition-colors outline-none hover:bg-[var(--status-err)] hover:text-white hover:border-[var(--status-err)]"
                                                style={{ borderColor: 'var(--border)', color: 'var(--fg-muted)' }}
                                                title="Delete Theme"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* System Presets List */}
                        <div>
                            <label className="text-[9px] font-bold uppercase tracking-widest block mb-3" style={{ color: 'var(--fg-muted)' }}>System Presets</label>
                            <div className="space-y-2">
                                {systemPresets.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => applyPreset(p.id)}
                                        className="w-full p-3 rounded-xl border transition-all text-left flex items-center justify-between outline-none"
                                        style={{ 
                                            backgroundColor: ws.theme_preset === p.id ? 'var(--surface-2)' : 'transparent',
                                            borderColor: ws.theme_preset === p.id ? 'var(--accent)' : 'var(--border)'
                                        }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex -space-x-1">
                                                <div className="w-4 h-4 rounded-full border border-[var(--surface)]" style={{ backgroundColor: p.primary }}></div>
                                                <div className="w-4 h-4 rounded-full border border-[var(--surface)]" style={{ backgroundColor: p.secondary }}></div>
                                            </div>
                                            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-primary)' }}>{p.name}</span>
                                        </div>
                                        {ws.theme_preset === p.id && <CheckCircle size={14} style={{ color: 'var(--accent)' }} />}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};
