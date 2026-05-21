import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Send, CheckCircle, MessageSquare, Bot } from "lucide-react";
import { API_BASE_URL } from "../../../lib/api";

interface Props {
    testQuery: string;
    setTestQuery: (q: string) => void;
    testResult: { content: string; confidence: number; metadata: any } | null;
    isTesting: boolean;
    runTest: () => void;
}

export const SandboxTab = ({ testQuery, setTestQuery, testResult, isTesting, runTest }: Props) => {
    const { t } = useTranslation();
    const [mode, setMode] = useState<"ai" | "whatsapp">("ai");

    // WhatsApp Simulation State
    const [simPhone, setSimPhone] = useState("");
    const [simMessage, setSimMessage] = useState("");
    const [simLoading, setSimLoading] = useState(false);
    const [simHistory, setSimHistory] = useState<Array<{ from: string; text: string; timestamp: number }>>([]);

    const handleWhatsAppSimulation = async () => {
        if (!simPhone.trim() || !simMessage.trim()) return;

        setSimLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/whatsapp/webhook`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    object: "whatsapp_business_account",
                    entry: [{
                        changes: [{
                            value: {
                                messages: [{
                                    from: simPhone,
                                    id: `sim_${Date.now()}`,
                                    text: { body: simMessage },
                                    type: "text",
                                    timestamp: Math.floor(Date.now() / 1000)
                                }],
                                contacts: [{ profile: { name: simPhone }, wa_id: simPhone }]
                            }
                        }]
                    }]
                })
            });

            setSimHistory(prev => [...prev, { from: "user", text: simMessage, timestamp: Date.now() }]);

            if (res.ok) {
                const data = await res.json();
                if (data.reply) {
                    setSimHistory(prev => [...prev, { from: "agent", text: data.reply, timestamp: Date.now() }]);
                } else if (data.status === "blocked") {
                    setSimHistory(prev => [...prev, { from: "system", text: `🚫 Blocked by Sentinel: ${data.reason}`, timestamp: Date.now() }]);
                }
            }
            setSimMessage("");
        } catch (err) {
            console.error(err);
        }
        setSimLoading(false);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 h-full flex flex-col">
            {/* Mode Selector */}
            <div className="flex gap-2 p-1 rounded-xl border w-fit" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                <button
                    onClick={() => setMode("ai")}
                    className="px-6 py-2 rounded-lg transition-all font-bold text-[13px] flex items-center gap-2 outline-none"
                    style={{ 
                        backgroundColor: mode === "ai" ? 'var(--surface)' : 'transparent',
                        color: mode === "ai" ? 'var(--accent)' : 'var(--fg-muted)',
                        boxShadow: mode === "ai" ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
                    }}
                >
                    <Bot size={16} />
                    {t('simulate.ai_mode', 'AI Agent Sandbox')}
                </button>
                <button
                    onClick={() => setMode("whatsapp")}
                    className="px-6 py-2 rounded-lg transition-all font-bold text-[13px] flex items-center gap-2 outline-none"
                    style={{ 
                        backgroundColor: mode === "whatsapp" ? 'var(--surface)' : 'transparent',
                        color: mode === "whatsapp" ? 'var(--emerald)' : 'var(--fg-muted)',
                        boxShadow: mode === "whatsapp" ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
                    }}
                >
                    <MessageSquare size={16} />
                    {t('simulate.whatsapp_mode', 'WhatsApp Simulator')}
                </button>
            </div>

            {mode === "ai" ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1">
                    {/* AI Sandbox Input */}
                    <div className="md:col-span-2 space-y-6 p-8 rounded-[2rem] border shadow-md flex flex-col" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                        <h2 className="text-lg font-bold border-b pb-3 flex items-center gap-2" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                            <Send size={20} style={{ color: 'var(--accent)' }} /> {t('admin.sections.sandbox_header', 'Test Interface')}
                        </h2>
                        <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.sandbox_help', 'Test AI responses internally before deploying.')}</p>

                        <div className="flex-1 flex flex-col gap-4">
                            <div className="flex-1 overflow-y-auto rounded-xl p-6 space-y-4 border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                {testResult ? (
                                    <>
                                        <div className="flex justify-start">
                                            <div className="p-4 rounded-xl rounded-bl-none shadow-sm text-[14px] border max-w-[80%]" style={{ backgroundColor: 'var(--surface)', color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                                                {testQuery}
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <div className="p-4 rounded-xl rounded-br-none shadow-lg text-[14px] max-w-[80%]" style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}>
                                                {testResult.content}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center opacity-50 space-y-4" style={{ color: 'var(--fg-muted)' }}>
                                        <Send size={48} />
                                        <p className="text-[13px] italic font-medium">{t('admin.fields.sandbox_empty', 'Send a message to see the AI response')}</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <input
                                    type="text"
                                    value={testQuery}
                                    onChange={(e) => setTestQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && runTest()}
                                    className="flex-1 p-4 rounded-xl border outline-none transition-all"
                                    style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                    onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                    onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                    placeholder={t('admin.fields.test_query_placeholder', 'Type message...')}
                                />
                                <button
                                    onClick={runTest}
                                    disabled={isTesting}
                                    className="px-8 rounded-xl font-black shadow-lg transition-all active:scale-95 disabled:opacity-50 outline-none border-none"
                                    style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                                >
                                    {isTesting ? "..." : t('admin.fields.run_test', 'Send')}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* AI Internal Logic */}
                    <div className="md:col-span-1 space-y-6">
                        <div className="p-8 rounded-[2rem] border shadow-md" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                            <h2 className="text-[11px] font-black uppercase tracking-tighter mb-6 flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                                <Brain size={16} style={{ color: 'var(--accent)' }} /> {t('admin.sections.ai_internal_logic', 'Internal Logic')}
                            </h2>

                            {testResult?.metadata ? (
                                <div className="space-y-6 animate-in fade-in duration-500">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.confidence_score', 'Confidence Score')}</label>
                                        <div className="flex items-center gap-3">
                                            <span className="text-3xl font-black" style={{ color: 'var(--accent)' }}>{testResult.confidence}%</span>
                                            {testResult.confidence >= 85 ? (
                                                <CheckCircle size={20} style={{ color: 'var(--emerald)' }} />
                                            ) : (
                                                <AlertTriangle size={20} style={{ color: 'var(--amber)' }} />
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.detected_intent', 'Detected Intent')}</label>
                                        <div className="p-3 rounded-xl border" style={{ backgroundColor: testResult.metadata.intent === 'Violation' ? 'color-mix(in oklch, var(--destructive) 10%, transparent)' : 'var(--surface-2)', borderColor: testResult.metadata.intent === 'Violation' ? 'color-mix(in oklch, var(--destructive) 20%, transparent)' : 'var(--border)' }}>
                                            <span className="text-[14px] font-bold" style={{ color: testResult.metadata.intent === 'Violation' ? 'var(--destructive)' : 'var(--accent)' }}>
                                                {testResult.metadata.intent}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.reasoning_path', 'Reasoning')}</label>
                                        <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                                            <p className="text-[12px] italic leading-relaxed" style={{ color: 'var(--fg-muted)' }}>"{testResult.metadata.reasoning}"</p>
                                        </div>
                                    </div>

                                    {testResult.metadata.triggered_keywords?.length > 0 && (
                                        <div className="space-y-2 animate-pulse">
                                            <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--destructive)' }}>{t('admin.fields.forbidden_words_detected', 'Forbidden Words')}</label>
                                            <div className="flex flex-wrap gap-1">
                                                {testResult.metadata.triggered_keywords.map((kw: string, i: number) => (
                                                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-lg font-bold border uppercase" style={{ backgroundColor: 'color-mix(in oklch, var(--destructive) 10%, transparent)', color: 'var(--destructive)', borderColor: 'color-mix(in oklch, var(--destructive) 20%, transparent)' }}>
                                                        {kw}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="h-[200px] flex items-center justify-center italic text-[13px] text-center" style={{ color: 'var(--fg-muted)' }}>
                                    {t('admin.fields.sandbox_metadata_empty', 'Run a test to see logic')}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="p-8 rounded-[2rem] border shadow-md flex-1 flex flex-col" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <h2 className="text-lg font-bold border-b pb-3 flex items-center gap-2 mb-6" style={{ color: 'var(--fg-primary)', borderColor: 'var(--border)' }}>
                        <MessageSquare size={20} style={{ color: 'var(--emerald)' }} /> {t('simulate.whatsapp_mode', 'WhatsApp Simulator')}
                    </h2>
                    <p className="text-[13px] mb-6" style={{ color: 'var(--fg-muted)' }}>{t('simulate.whatsapp_help', 'Test the end-to-end WhatsApp webhook logic.')}</p>

                    <div className="flex-1 overflow-y-auto rounded-xl p-6 space-y-4 border mb-6" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                        {simHistory.length > 0 ? (
                            simHistory.map((msg, i) => {
                                const isUser = msg.from === "user";
                                const isSystem = msg.from === "system";
                                return (
                                    <div key={i} className={`flex ${isUser ? "justify-start" : "justify-end"}`}>
                                        <div className={`p-4 rounded-xl shadow-sm text-[14px] max-w-[80%] border ${isUser
                                            ? "rounded-bl-none"
                                            : "rounded-br-none"
                                            }`}
                                            style={{ 
                                                backgroundColor: isUser ? 'var(--surface)' : isSystem ? 'color-mix(in oklch, var(--destructive) 10%, transparent)' : 'var(--emerald)',
                                                color: isUser ? 'var(--fg-primary)' : isSystem ? 'var(--destructive)' : '#fff',
                                                borderColor: isUser ? 'var(--border)' : isSystem ? 'color-mix(in oklch, var(--destructive) 20%, transparent)' : 'transparent'
                                            }}
                                            >
                                            {msg.text}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center opacity-50 space-y-4" style={{ color: 'var(--fg-muted)' }}>
                                <MessageSquare size={48} />
                                <p className="text-[13px] italic font-medium">{t('simulate.no_simulations', 'No messages yet')}</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <input
                            type="text"
                            value={simPhone}
                            onChange={(e) => setSimPhone(e.target.value)}
                            className="w-full p-4 rounded-xl border outline-none transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--emerald)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('simulate.client_phone_placeholder', '+1234567890')}
                        />
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={simMessage}
                                onChange={(e) => setSimMessage(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleWhatsAppSimulation()}
                                className="flex-1 p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--emerald)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder={t('simulate.message_placeholder', 'Type message...')}
                            />
                            <button
                                onClick={handleWhatsAppSimulation}
                                disabled={simLoading}
                                className="px-8 rounded-xl font-black shadow-lg transition-all active:scale-95 disabled:opacity-50 outline-none border-none text-white hover:brightness-110"
                                style={{ backgroundColor: 'var(--emerald)' }}
                            >
                                {simLoading ? "..." : t('simulate.send', 'Send')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const Brain = ({ className, size, style }: { className?: string, size?: number, style?: React.CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/></svg>
);

const AlertTriangle = ({ className, size, style }: { className?: string, size?: number, style?: React.CSSProperties }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
);
