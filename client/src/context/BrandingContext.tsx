import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { API_ENDPOINTS } from "../lib/api";

interface BrandingConfig {
    business_name?: string;
    primary_color?: string;
    logo_url?: string;
    timezone?: string;
    ui_density?: 'comfortable' | 'compact';
    workspace_config?: string | Record<string, any>;
}

interface BrandingContextType {
    config: BrandingConfig;
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    refreshBranding: () => Promise<void>;
    applyBranding: (data: BrandingConfig) => void;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

/**
 * Converts a hex color string to HSL values string (e.g., "30 89% 54%").
 * Used to inject dynamic brand colors into Shadcn HSL token format.
 */
function hexToHSL(hex: string): string {
    const cleaned = hex.replace('#', '');
    const r = parseInt(cleaned.substring(0, 2), 16) / 255;
    const g = parseInt(cleaned.substring(2, 4), 16) / 255;
    const b = parseInt(cleaned.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/**
 * Lightens a hex color by a given amount (0-255 per channel).
 * Returns a hex string.
 */
function lightenHex(hex: string, amount: number): string {
    const cleaned = hex.replace('#', '');
    const r = Math.min(255, parseInt(cleaned.substring(0, 2), 16) + amount);
    const g = Math.min(255, parseInt(cleaned.substring(2, 4), 16) + amount);
    const b = Math.min(255, parseInt(cleaned.substring(4, 6), 16) + amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Calculates a contrasting text color (white or black) based on the background hex.
 */
function getContrastHSL(hex: string): string {
    const cleaned = hex.replace('#', '');
    const r = parseInt(cleaned.substring(0, 2), 16);
    const g = parseInt(cleaned.substring(2, 4), 16);
    const b = parseInt(cleaned.substring(4, 6), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '0 0% 5%' : '0 0% 100%';
}

function getContrastHex(hex: string): string {
    const cleaned = hex.replace('#', '');
    const r = parseInt(cleaned.substring(0, 2), 16);
    const g = parseInt(cleaned.substring(2, 4), 16);
    const b = parseInt(cleaned.substring(4, 6), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
}

function isHexLight(hex: string): boolean {
    const cleaned = hex.replace('#', '');
    if (cleaned.length === 3) {
        const r = parseInt(cleaned.substring(0, 1), 16) * 17;
        const g = parseInt(cleaned.substring(1, 2), 16) * 17;
        const b = parseInt(cleaned.substring(2, 3), 16) * 17;
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return yiq >= 128;
    }
    if (cleaned.length === 6) {
        const r = parseInt(cleaned.substring(0, 2), 16);
        const g = parseInt(cleaned.substring(2, 4), 16);
        const b = parseInt(cleaned.substring(4, 6), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return yiq >= 128;
    }
    return false;
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
    const { token } = useAuth();
    const [config, setConfig] = useState<BrandingConfig>({});
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("theme");
            return saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
        }
        return false;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
            root.style.colorScheme = 'dark';
            localStorage.setItem("theme", "dark");
        } else {
            root.classList.remove('dark');
            root.style.colorScheme = 'light';
            localStorage.setItem("theme", "light");
        }
    }, [isDarkMode]);

    const applyBranding = (data: BrandingConfig) => {
        let styleTag = document.getElementById('branding-vars') as HTMLStyleElement;
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = 'branding-vars';
            document.head.appendChild(styleTag);
        }

        const THEME_PRESETS: Record<string, {
            primary: string;
            secondary: string;
            bg: string;
            surface: string;
            radius: string;
            border: string;
        }> = {
            'carblock-midnight': {
                primary: '#F29422',
                secondary: '#D4AF37',
                bg: '#0A0A0F',
                surface: '#101118',
                radius: '2px',
                border: 'rgba(212, 175, 55, 0.2)'
            },
            'arctic-minimal': {
                primary: '#1a1a1a',
                secondary: '#64748b',
                bg: '#ffffff',
                surface: '#f8fafc',
                radius: '8px',
                border: 'rgba(0,0,0,0.1)'
            },
            'neon-violet': {
                primary: '#7c3aed',
                secondary: '#3b82f6',
                bg: '#0d0d1a',
                surface: '#16162a',
                radius: '16px',
                border: 'rgba(124, 58, 237, 0.2)'
            }
        };

        // 1. Gather all configuration inputs
        let bgHex = '#0A0A0F';
        let primaryHex = data.primary_color || '#F29422';
        let secondaryHex = '#D4AF37';
        let borderRadius = '12px';
        let themePreset = '';

        if (data.workspace_config) {
            try {
                const ws = typeof data.workspace_config === 'string'
                    ? JSON.parse(data.workspace_config)
                    : data.workspace_config;
                themePreset = ws.theme_preset || '';
                
                // Get preset custom theme list if any
                const customThemes = ws.custom_themes || [];
                const allPresets = { ...THEME_PRESETS };
                customThemes.forEach((t: any) => {
                    allPresets[t.id] = {
                        primary: t.primary,
                        secondary: t.secondary,
                        bg: t.bg,
                        surface: lightenHex(t.bg, 15),
                        radius: `${t.radius || 12}px`,
                        border: 'rgba(255,255,255,0.1)'
                    };
                });

                if (themePreset && allPresets[themePreset]) {
                    const preset = allPresets[themePreset];
                    primaryHex = preset.primary;
                    secondaryHex = preset.secondary;
                    bgHex = preset.bg;
                    borderRadius = preset.radius;
                }
                
                if (ws.secondary_color) {
                    secondaryHex = ws.secondary_color;
                }
                if (ws.bg_color) {
                    bgHex = ws.bg_color;
                }
                if (ws.border_radius !== undefined) {
                    borderRadius = `${ws.border_radius}px`;
                }
            } catch (e) {
                console.error("Failed to parse workspace config", e);
            }
        }

        const isLight = isHexLight(bgHex);

        // ── Shadcn HSL Token Defaults ──
        const tokens: Record<string, string> = {
            '--primary': hexToHSL(primaryHex),
            '--primary-foreground': getContrastHSL(primaryHex),
            '--ring': hexToHSL(primaryHex),
        };

        // ── Legacy bridge: keep --brand-* ──
        const legacyVars: Record<string, string> = {
            '--brand-primary': primaryHex,
            '--brand-primary-foreground': getContrastHex(primaryHex),
            '--brand-secondary': secondaryHex,
            '--brand-radius': borderRadius,
            '--brand-bg-light': '#f8fafc',
        };

        const parsedRadius = Math.max(0, Number.parseInt(borderRadius, 10) || 12);
        legacyVars['--r-xs'] = `${Math.max(2, Math.round(parsedRadius * 0.5))}px`;
        legacyVars['--r-sm'] = `${Math.max(4, Math.round(parsedRadius * 0.75))}px`;
        legacyVars['--r-md'] = `${parsedRadius}px`;
        legacyVars['--r-lg'] = `${Math.max(parsedRadius + 2, Math.round(parsedRadius * 1.25))}px`;

        try {
            const hex = primaryHex.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            legacyVars['--brand-primary-rgb'] = `${r}, ${g}, ${b}`;
            legacyVars['--brand-primary-muted'] = `rgba(${r}, ${g}, ${b}, 0.1)`;
            legacyVars['--brand-primary-border'] = `rgba(${r}, ${g}, ${b}, 0.3)`;
        } catch (e) {
            console.error("Failed to parse rgb primary color", e);
        }

        // Set accent tokens
        tokens['--accent'] = primaryHex;
        tokens['--accent-dim'] = `color-mix(in srgb, ${primaryHex} 12%, transparent)`;
        tokens['--accent-ring'] = `color-mix(in srgb, ${primaryHex} 40%, transparent)`;

        if (isLight) {
            tokens['--bg-base'] = bgHex;
            tokens['--surface'] = '#ffffff';
            tokens['--surface-2'] = '#f1f5f9';
            tokens['--surface-3'] = '#e2e8f0';
            tokens['--border'] = '#cbd5e1';
            tokens['--fg-primary'] = '#0f172a';
            tokens['--fg-muted'] = '#475569';
            tokens['--fg-disabled'] = '#94a3b8';
            tokens['--border-focus'] = primaryHex;

            // Overrides for Shadcn cards/popovers in light mode
            tokens['--background'] = hexToHSL(bgHex);
            tokens['--foreground'] = '222 47% 11%'; // Slate 900
            tokens['--card'] = '0 0% 100%';
            tokens['--card-foreground'] = '222 47% 11%';
            tokens['--popover'] = '0 0% 100%';
            tokens['--popover-foreground'] = '222 47% 11%';
            tokens['--muted'] = '210 40% 96.1%';
            tokens['--muted-foreground'] = '215.4 16.3% 46.9%';
            tokens['--border'] = '214.3 31.8% 91.4%';
            tokens['--input'] = '214.3 31.8% 91.4%';
            tokens['--secondary'] = '210 40% 96.1%';
            tokens['--secondary-foreground'] = '222.2 47.4% 11.2%';
            tokens['--accent-foreground'] = '222.2 47.4% 11.2%';

            // Legacy
            legacyVars['--brand-bg'] = bgHex;
            legacyVars['--brand-surface'] = '#ffffff';
            legacyVars['--brand-border'] = '#cbd5e1';

            // Document root updates
            document.documentElement.classList.remove('dark');
            document.documentElement.style.colorScheme = 'light';
        } else {
            tokens['--bg-base'] = bgHex;
            const surfaceHex = lightenHex(bgHex, 15);
            tokens['--surface'] = surfaceHex;
            tokens['--surface-2'] = lightenHex(bgHex, 25);
            tokens['--surface-3'] = lightenHex(bgHex, 35);
            tokens['--border'] = 'rgba(255, 255, 255, 0.1)';
            tokens['--fg-primary'] = '#ededf2';
            tokens['--fg-muted'] = '#8a8d9d';
            tokens['--fg-disabled'] = '#555665';
            tokens['--border-focus'] = primaryHex;

            // Overrides for Shadcn cards/popovers in dark mode
            tokens['--background'] = hexToHSL(bgHex);
            tokens['--foreground'] = '210 20% 95%';
            tokens['--card'] = hexToHSL(surfaceHex);
            tokens['--card-foreground'] = '210 20% 95%';
            tokens['--popover'] = hexToHSL(surfaceHex);
            tokens['--popover-foreground'] = '210 20% 95%';
            tokens['--muted'] = '222 12% 14%';
            tokens['--muted-foreground'] = '215 12% 55%';
            tokens['--border'] = '222 12% 16%';
            tokens['--input'] = '222 12% 16%';
            tokens['--secondary'] = '222 12% 14%';
            tokens['--secondary-foreground'] = '210 20% 90%';
            tokens['--accent-foreground'] = '210 20% 95%';

            // Legacy
            legacyVars['--brand-bg'] = bgHex;
            legacyVars['--brand-surface'] = surfaceHex;
            legacyVars['--brand-border'] = 'rgba(255, 255, 255, 0.1)';

            // Document root updates
            document.documentElement.classList.add('dark');
            document.documentElement.style.colorScheme = 'dark';
        }

        // ── Build CSS string ──
        const shadcnTokens = Object.entries(tokens).map(([k, v]) => `${k}: ${v};`).join('\n    ');
        const legacyTokens = Object.entries(legacyVars).map(([k, v]) => `${k}: ${v};`).join('\n    ');

        styleTag.innerHTML = `:root {\n    ${shadcnTokens}\n    ${legacyTokens}\n}`;

        // ── Document Title ──
        if (data.business_name) {
            document.title = `${data.business_name} | Support Console`;
        } else {
            document.title = "CarBlock AI Console";
        }

        // ── Favicon ──
        const link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
        const iconUrl = data.logo_url || "/favicon.ico";
        if (link) {
            link.href = iconUrl;
        } else {
            const newLink = document.createElement('link');
            newLink.rel = 'icon';
            newLink.href = iconUrl;
            document.head.appendChild(newLink);
        }

        // ── UI Density ──
        const root = document.documentElement;
        if (data.ui_density === 'compact') {
            root.classList.add('ui-density-compact');
            root.classList.remove('ui-density-comfortable');
            legacyVars['--sp-4'] = '12px';
            legacyVars['--sp-6'] = '20px';
            legacyVars['--sp-8'] = '28px';
            legacyVars['--sp-12'] = '40px';
            legacyVars['--sp-16'] = '56px';
        } else {
            root.classList.add('ui-density-comfortable');
            root.classList.remove('ui-density-compact');
            legacyVars['--sp-4'] = '16px';
            legacyVars['--sp-6'] = '24px';
            legacyVars['--sp-8'] = '32px';
            legacyVars['--sp-12'] = '48px';
            legacyVars['--sp-16'] = '64px';
        }
    };

    const refreshBranding = useCallback(async () => {
        if (!token) return;

        try {
            const res = await fetch(API_ENDPOINTS.admin.config, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setConfig(data);
                applyBranding(data);
            }
        } catch (error) {
            console.error("Failed to fetch branding", error);
        }
    }, [token]);

    const toggleDarkMode = () => setIsDarkMode(prev => !prev);

    useEffect(() => {
        refreshBranding();
    }, [refreshBranding]);

    return (
        <BrandingContext.Provider value={{ config, isDarkMode, toggleDarkMode, refreshBranding, applyBranding }}>
            {children}
        </BrandingContext.Provider>
    );
}

export function useBrandingContext() {
    const context = useContext(BrandingContext);
    if (context === undefined) {
        throw new Error("useBrandingContext must be used within a BrandingProvider");
    }
    return context;
}
