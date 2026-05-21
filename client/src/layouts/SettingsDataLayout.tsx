import { useState, useEffect } from "react";
import { Outlet, useBlocker, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { API_ENDPOINTS } from "../lib/api";
import type { AIConfig } from "../types/admin";
import SettingsNav from "../components/settings/SettingsNav";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldAlert, Loader2 } from "lucide-react";

export default function SettingsDataLayout() {
    const { i18n } = useTranslation();
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [config, setConfig] = useState<AIConfig>({
        business_name: "",
        business_description: "",
        logo_url: "",
        primary_color: "#1e40af",
        secondary_color: "#3b82f6",
        welcome_message: "",
        ai_personality: "",
        language_code: "en",
        timezone: "UTC",
        features_enabled: []
    } as any);

    const [isLoading, setIsLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [showWarning, setShowWarning] = useState(false);
    const [dontShowAgain, setDontShowAgain] = useState(false);

    useEffect(() => {
        const pref = localStorage.getItem("settings_unsaved_warning_disabled");
        if (pref === "true") setDontShowAgain(true);
    }, []);

    const fetchConfig = async () => {
        if (!token) {
            setIsLoading(false);
            return;
        }
        
        try {
            setFetchError(null);
            const res = await fetch(API_ENDPOINTS.admin.config, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setConfig(data);
                if (data.language_code?.startsWith("en") && i18n.language !== "en") {
                    i18n.changeLanguage("en");
                } else if (!data.language_code?.startsWith("en") && i18n.language !== "es") {
                    i18n.changeLanguage("es");
                }
            } else if (res.status === 401) {
                setFetchError("Unauthorized. Please login again.");
                logout();
                navigate("/login");
            } else {
                setFetchError("Failed to load settings.");
            }
        } catch (err) {
            console.error("Failed to load settings config", err);
            setFetchError("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchConfig();
    }, []);

    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
            isDirty && !dontShowAgain && currentLocation.pathname !== nextLocation.pathname
    );

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowWarning(true);
        }
    }, [blocker.state]);

    const handleConfirmLeave = () => {
        if (dontShowAgain) {
            localStorage.setItem("settings_unsaved_warning_disabled", "true");
        }
        setShowWarning(false);
        blocker.proceed?.();
        setIsDirty(false);
    };

    const handleCancelLeave = () => {
        setShowWarning(false);
        blocker.reset?.();
    };

    if (fetchError) {
        return (
            <div className="flex w-full h-full items-center justify-center p-8 bg-[var(--bg-base)]">
                <div className="max-w-md space-y-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 mx-auto">
                        <ShieldAlert size={32} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>Access Restricted</h3>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>{fetchError}</p>
                    </div>
                    <button 
                        onClick={() => fetchConfig()} 
                        className="px-6 py-2 rounded-lg text-[12px] font-bold uppercase tracking-widest outline-none transition-colors"
                        style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fg-primary)', border: '1px solid var(--border)' }}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex w-full h-full items-center justify-center bg-[var(--bg-base)]">
                <Loader2 size={24} className="animate-spin" style={{ color: 'var(--accent)' }} />
            </div>
        );
    }

    return (
        <div className="flex w-full h-full overflow-hidden" style={{ backgroundColor: 'var(--bg-base)' }}>
            <SettingsNav />
            
            <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                <div className="max-w-[1400px] mx-auto p-8 lg:p-12 w-full min-h-full flex flex-col">
                    <Outlet context={{ config, setConfig, isDirty, setIsDirty, fetchConfig }} />
                </div>
            </div>

            {/* ── Exit Guard Modal ── */}
            <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
                <AlertDialogContent className="rounded-2xl" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold flex items-center gap-3" style={{ color: 'var(--fg-primary)' }}>
                            <ShieldAlert size={20} className="text-red-500" />
                            Unsaved Changes
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                            Your configurations are pending. Leaving now will discard all unsaved changes and revert to the previous state.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    
                    <div className="flex items-center space-x-3 py-4">
                        <Checkbox
                            id="dont-show"
                            checked={dontShowAgain}
                            onCheckedChange={(checked) => setDontShowAgain(!!checked)}
                            className="w-4 h-4 rounded"
                        />
                        <label
                            htmlFor="dont-show"
                            className="text-[11px] font-bold uppercase tracking-widest cursor-pointer select-none"
                            style={{ color: 'var(--fg-muted)' }}
                        >
                            Don't show this warning again
                        </label>
                    </div>

                    <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel 
                            onClick={handleCancelLeave} 
                            className="rounded-lg text-[12px] font-bold uppercase tracking-widest outline-none border-none hover:bg-[var(--surface-2)]"
                            style={{ backgroundColor: 'transparent', color: 'var(--fg-primary)' }}
                        >
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={handleConfirmLeave} 
                            className="rounded-lg text-[12px] font-bold uppercase tracking-widest border-none outline-none"
                            style={{ backgroundColor: 'var(--status-err)', color: 'var(--bg-base)' }}
                        >
                            Discard Changes
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
