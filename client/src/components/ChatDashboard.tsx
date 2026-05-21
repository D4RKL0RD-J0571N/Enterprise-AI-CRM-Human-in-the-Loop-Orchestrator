import { useState, useEffect, useRef, useMemo } from "react";
import { Grid2X2, LayoutGrid, Monitor, MessageSquare, Mail, Instagram, MessageCircle, Maximize2, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { useBrandingContext } from "../context/BrandingContext";
import ConversationList from "./ConversationList";
import InfoPanel from "./InfoPanel";
import ChatWindow from "./ChatWindow";
import { API_ENDPOINTS, WS_BASE_URL } from "../lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, } from "framer-motion";

interface ChatSession {
    conversationId: number;
    clientName: string;
    clientPhone: string;
    messages: any[];
    isThinking: boolean;
    isLoading?: boolean;
    layout?: {
        x: number;
        y: number;
        width: number;
        height: number;
        zIndex: number;
    };
    autoAIEnabled?: boolean;
    phone?: string;
}

export default function ChatDashboard() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const { apiFetch } = useApi();
    const { config } = useBrandingContext();
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [conversations, setConversations] = useState<any[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<number | null>(null);

    const activeSession = useMemo(() => sessions.find(s => s.conversationId === activeConversationId) || null, [sessions, activeConversationId]);
    const activeClientName = activeSession?.clientName || t('chat.select_client');
    const activeClientPhone = activeSession?.clientPhone || "";

    const [layoutMode, setLayoutMode] = useState<"focus" | "canvas">("canvas");
    const maxZIndex = useRef(100);
    const canvasRef = useRef<HTMLDivElement>(null);
    const canvasInnerRef = useRef<HTMLDivElement>(null);
    const [retryCount, setRetryCount] = useState(0);
    const [isPollingMode, setIsPollingMode] = useState(false);

    // New Chat Modal State
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [newChatPhone, setNewChatPhone] = useState("");
    const [newChatName, setNewChatName] = useState("");
    const [newChatChannel, setNewChatChannel] = useState<'whatsapp' | 'email' | 'instagram' | 'messenger'>('whatsapp');

    // WS & Persistence logic
    useEffect(() => {
        // Initial center scroll
        if (canvasRef.current && layoutMode === 'canvas') {
            const container = canvasRef.current;
            container.scrollLeft = 4000 - container.clientWidth / 2;
            container.scrollTop = 4000 - container.clientHeight / 2;
        }

        const savedLayout = localStorage.getItem("workspace_layout");
        if (savedLayout) {
            try {
                const parsed = JSON.parse(savedLayout);
                if (parsed.sessions && Array.isArray(parsed.sessions)) setSessions(parsed.sessions);
                if (parsed.layoutMode) setLayoutMode(parsed.layoutMode);
                if (parsed.activeConversationId) setActiveConversationId(parsed.activeConversationId);
            } catch (_e) { console.error("Failed to restore layout", _e); }
        }

            let socket: WebSocket;
            const connectWS = () => {
                if (isPollingMode) {
                    const interval = setInterval(async () => {
                        try {
                            const res = await apiFetch(API_ENDPOINTS.conversations.base);
                            if (res.ok) {
                                const data = await res.json();
                                setConversations(data);
                            }
                        } catch (_e) {}
                    }, 5000);
                    return () => clearInterval(interval);
                }
                socket = new WebSocket(`${WS_BASE_URL}/ws/chat`);
                socket.onmessage = (event) => {
                    try {
                        const data = JSON.parse(event.data);
                        if (data.type === "new_message") {
                            if (data.sender === "user") {
                                new Audio('/assets/sounds/notification.mp3').play().catch(() => {});
                            }
                            setSessions(prev => prev.map(s => {
                                if (s.conversationId === data.conversation_id || s.phone === data.phone) {
                                    if (!s.messages.some(m => m.id === data.id)) {
                                        return { ...s, messages: [...s.messages, data] };
                                    }
                                }
                                return s;
                            }));
                        } else if (data.type === "message_update") {
                            setSessions(prev => prev.map(s => {
                                if (s.conversationId === data.conversation_id || s.phone === data.phone) {
                                    return {
                                        ...s,
                                        messages: s.messages.map(m => m.id === data.id ? { ...m, ...data } : m)
                                    };
                                }
                                return s;
                            }));
                        }
                    } catch (e) { console.error("WS Error", e); }
                };
                socket.onclose = () => setTimeout(() => { setRetryCount(prev => prev + 1); }, Math.min(1000 * Math.pow(2, retryCount), 10000));
                socket.onopen = () => { setRetryCount(0); setIsPollingMode(false); };
                
                return () => socket.close();
            };
            const cleanup = connectWS();
            return () => {
                if (cleanup) cleanup();
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.close();
                }
            };
        }, [retryCount]);

    useEffect(() => {
        const workspaceData = { sessions, layoutMode, activeConversationId };
        const saveTimer = setTimeout(async () => {
            localStorage.setItem("workspace_layout", JSON.stringify(workspaceData));
            try {
                await apiFetch(API_ENDPOINTS.admin.workspace, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                    body: JSON.stringify({ config: JSON.stringify({ open_conversations: sessions.map(s => s.conversationId), layout_mode: layoutMode, active_conversation_id: activeConversationId }) })
                });
            } catch (e) {}
        }, 1500);
        return () => clearTimeout(saveTimer);
    }, [sessions, layoutMode, activeConversationId, token]);

    useEffect(() => {
        const syncList = async () => {
            try {
                const res = await apiFetch(API_ENDPOINTS.conversations.base, { headers: { "Authorization": `Bearer ${token}` } });
                if (res.ok) setConversations(await res.json());
            } catch (err) {}
        };
        syncList();
        const interval = setInterval(syncList, 8000);
        return () => clearInterval(interval);
    }, [token]);

    const fetchMessages = async (convId: number) => {
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.messages(convId), { headers: { "Authorization": `Bearer ${token}` } });
            if (res.ok) {
                const msgs = await res.json();
                setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, messages: msgs, isLoading: false } : s));
            }
        } catch (_e) {}
    };

    const bringToFront = (id: number) => {
        setSessions(prev => prev.map(s => s.conversationId === id ? {
            ...s,
            layout: { ...(s.layout || { x: 50, y: 50, width: 450, height: 650 }), zIndex: ++maxZIndex.current }
        } : s));
    };

    const handleSelectConversation = (id: number, name: string, phone: string) => {
        const exists = sessions.find(s => s.conversationId === id);
        if (!exists) {
            const newSession: ChatSession = {
                conversationId: id,
                clientName: name,
                clientPhone: phone,
                messages: [],
                isThinking: false,
                isLoading: true,
                autoAIEnabled: conversations.find(c => c.id === id)?.auto_ai_enabled ?? true,
                phone: phone,
                layout: {
                    x: 150 + (sessions.length * 40),
                    y: 150 + (sessions.length * 40),
                    width: 450,
                    height: 650,
                    zIndex: ++maxZIndex.current
                }
            };
            setSessions(prev => [...prev, newSession]);
            fetchMessages(id);
        } else {
            bringToFront(id);
        }
        setActiveConversationId(id);
    };

    const submitNewChat = async () => {
        if (!newChatPhone.trim()) return;
        try {
            const res = await apiFetch(`${API_ENDPOINTS.conversations.base}initiate`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ phone_number: newChatPhone, name: newChatName || undefined, channel: newChatChannel })
            });
            if (res.ok) {
                const data = await res.json();
                handleSelectConversation(data.id, data.client_name, data.client_phone);
                setIsNewChatOpen(false);
            }
        } catch (_e) {}
    };

    const handleToggleAI = async (convId: number) => {
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.action(convId, "toggle-auto-ai"), {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, autoAIEnabled: data.auto_ai_enabled } : s));
            }
        } catch (_e) {}
    };

    const handleSendMessage = async (convId: number, text: string) => {
        try {
            await apiFetch(API_ENDPOINTS.conversations.messages(convId), {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ content: text })
            });
            fetchMessages(convId);
        } catch (e) { console.error(e); }
    };

    const handleApproveMessage = async (convId: number, msgId: number) => {
        const originalSessions = [...sessions];
        setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, messages: s.messages.map(m => m.id === msgId ? { ...m, status: "approved" } : m) } : s));
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.messageAction(msgId, "approve"), { method: "POST" });
            if (!res.ok) throw new Error("API Failed");
        } catch (e) { console.error(e); setSessions(originalSessions); }
    };

    const handleEditMessage = async (convId: number, msgId: number, text: string) => {
        const originalSessions = [...sessions];
        setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, messages: s.messages.map(m => m.id === msgId ? { ...m, content: text, status: "approved" } : m) } : s));
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.messageUpdate(msgId), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: text })
            });
            if (!res.ok) throw new Error("API Failed");
        } catch (e) { console.error(e); setSessions(originalSessions); }
    };

    const handleDeleteMessage = async (convId: number, msgId: number) => {
        const originalSessions = [...sessions];
        setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, messages: s.messages.filter(m => m.id !== msgId) } : s));
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.messageAction(msgId, "reject"), { method: "POST" });
            if (!res.ok) throw new Error("API Failed");
        } catch (e) { console.error(e); setSessions(originalSessions); }
    };

    const handleBulkDelete = async (convId: number, ids: number[]) => {
        const originalSessions = [...sessions];
        setSessions(prev => prev.map(s => s.conversationId === convId ? { ...s, messages: s.messages.filter(m => !ids.includes(m.id)) } : s));
        try {
            const res = await apiFetch(API_ENDPOINTS.conversations.bulk, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message_ids: ids, action: "delete" })
            });
            if (!res.ok) throw new Error("API Failed");
        } catch (e) { console.error(e); setSessions(originalSessions); }
    };

    const handleDragEnd = (convId: number, info: any) => {
        const GRID = 40;
        setSessions(prev => prev.map(s => {
            if (s.conversationId === convId) {
                const newX = (s.layout?.x || 0) + info.offset.x;
                const newY = (s.layout?.y || 0) + info.offset.y;
                return {
                    ...s,
                    layout: {
                        ...s.layout,
                        x: Math.round(newX / GRID) * GRID,
                        y: Math.round(newY / GRID) * GRID,
                        width: s.layout?.width || 450,
                        height: s.layout?.height || 650,
                        zIndex: s.layout?.zIndex || 10
                    }
                };
            }
            return s;
        }));
    };

    const organizeGrid = () => {
        if (!canvasRef.current) return;
        const startX = canvasRef.current.scrollLeft;
        const startY = canvasRef.current.scrollTop;
        const width = canvasRef.current.clientWidth;
        
        const cardW = 450;
        const cardH = 650;
        const gap = 40; // Our grid size
        const cols = Math.max(1, Math.floor((width - gap) / (cardW + gap)));

        const totalGridWidth = cols * cardW + (cols - 1) * gap;
        const offsetX = Math.max(gap, (width - totalGridWidth) / 2);

        setSessions(prev => prev.map((s, idx) => {
            const row = Math.floor(idx / cols);
            const col = idx % cols;
            return {
                ...s,
                layout: {
                    ...s.layout,
                    x: startX + offsetX + (col * (cardW + gap)),
                    y: startY + gap + (row * (cardH + gap)),
                    width: cardW,
                    height: cardH,
                    zIndex: ++maxZIndex.current
                }
            };
        }));
    };

    return (
        <div className="flex h-full w-full overflow-hidden relative" style={{ backgroundColor: 'var(--bg-base)' }}>
            <ConversationList
                onSelect={handleSelectConversation}
                activeConversationId={activeConversationId}
                onNewMessage={() => setIsNewChatOpen(true)}
                conversations={conversations}
            />

            <div className="flex-1 flex flex-col relative z-0 min-w-0 overflow-hidden" style={{ backgroundColor: layoutMode === 'canvas' ? 'color-mix(in oklch, var(--bg-base) 90%, black)' : 'var(--bg-base)' }}>
                {/* ── Floating Workspace Controller ── */}
                <div 
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 p-1.5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] ring-1 animate-in slide-in-from-bottom-4 duration-500"
                    style={{ backgroundColor: 'color-mix(in oklch, var(--surface) 60%, transparent)', backdropFilter: 'blur(16px)', border: '1px solid var(--border)' }}
                >
                    <div className="flex items-center gap-3 px-3 py-1 border-r mr-1" style={{ borderColor: 'var(--border)' }}>
                        <div className={cn(
                            "w-2 h-2 rounded-full transition-all duration-500",
                            isPollingMode ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]" : 
                            token ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-pulse" : "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                        )} />
                        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                            {isPollingMode ? "POLL" : "LIVE"}
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 rounded-xl hover:bg-[var(--surface-2)]"
                            style={{ color: 'var(--fg-muted)' }}
                            onClick={() => {
                                if (canvasRef.current) {
                                    const container = canvasRef.current;
                                    container.scrollTo({
                                        left: 4000 - container.clientWidth / 2,
                                        top: 4000 - container.clientHeight / 2,
                                        behavior: 'smooth'
                                    });
                                }
                            }}
                            title="Recenter View"
                        >
                            <Maximize2 size={16} />
                        </Button>
                        <div className="w-px h-4 mx-1" style={{ backgroundColor: 'var(--border)' }} />
                        <Button
                            variant={layoutMode === "focus" ? "secondary" : "ghost"}
                            size="sm"
                            className="h-9 gap-2 px-4 rounded-xl transition-all duration-300 outline-none"
                            style={{
                                backgroundColor: layoutMode === "focus" ? 'var(--accent)' : 'transparent',
                                color: layoutMode === "focus" ? 'var(--bg-base)' : 'var(--fg-muted)',
                            }}
                            onClick={() => setLayoutMode("focus")}
                        >
                            <Monitor size={16} />
                            <span className="text-[11px] font-bold uppercase tracking-widest">Focus</span>
                        </Button>
                        <Button
                            variant={layoutMode === "canvas" ? "secondary" : "ghost"}
                            size="sm"
                            className="h-9 gap-2 px-4 rounded-xl transition-all duration-300 outline-none"
                            style={{
                                backgroundColor: layoutMode === "canvas" ? 'var(--accent)' : 'transparent',
                                color: layoutMode === "canvas" ? 'var(--bg-base)' : 'var(--fg-muted)',
                            }}
                            onClick={() => setLayoutMode("canvas")}
                        >
                            <LayoutGrid size={16} />
                            <span className="text-[11px] font-bold uppercase tracking-widest">Canvas</span>
                        </Button>
                        {layoutMode === 'canvas' && (
                            <>
                                <div className="w-px h-4 mx-1" style={{ backgroundColor: 'var(--border)' }} />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9 w-9 p-0 rounded-xl hover:bg-[var(--surface-2)]"
                                    style={{ color: 'var(--fg-muted)' }}
                                    onClick={organizeGrid}
                                    title="Auto-Grid Snap"
                                >
                                    <Grid2X2 size={16} />
                                </Button>
                                <div className="w-px h-4 mx-1" style={{ backgroundColor: 'var(--border)' }} />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9 w-9 p-0 rounded-xl hover:bg-destructive/10 hover:text-destructive transition-colors duration-300"
                                    style={{ color: 'var(--fg-muted)' }}
                                    onClick={() => {
                                        localStorage.removeItem("workspace_layout");
                                        setSessions([]);
                                        setActiveConversationId(null);
                                    }}
                                    title="Clear Layout"
                                >
                                    <Trash2 size={16} />
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* ── Chat Space ── */}
                <div
                    className={cn(
                        "flex-1 overflow-auto relative transition-colors duration-700 custom-scrollbar",
                        layoutMode === 'canvas' ? "cursor-grab active:cursor-grabbing" : ""
                    )}
                    ref={canvasRef}
                >
                    {layoutMode === "focus" ? (
                        <div className="h-full w-full flex items-center justify-center p-6 xl:p-12">
                            {activeSession ? (
                                <div className="w-full h-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-500" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
                                    <ChatWindow
                                        {...activeSession}
                                        onSendMessage={(txt: string) => handleSendMessage(activeSession.conversationId, txt)} 
                                        onApprove={(msgId: number) => handleApproveMessage(activeSession.conversationId, msgId)}
                                        onEdit={(msgId: number, txt: string) => handleEditMessage(activeSession.conversationId, msgId, txt)}
                                        onDelete={(msgId: number) => handleDeleteMessage(activeSession.conversationId, msgId)}
                                        onBulkDelete={(ids: number[]) => handleBulkDelete(activeSession.conversationId, ids)}
                                        onMaximize={() => {}}
                                        onClose={() => {
                                            setSessions(prev => prev.filter(s => s.conversationId !== activeSession.conversationId));
                                            setActiveConversationId(null);
                                        }}
                                        autoAIEnabled={activeSession.autoAIEnabled}
                                        onToggleAI={() => handleToggleAI(activeSession.conversationId)}
                                        isMaximized={true}
                                        isLoading={activeSession.isLoading}
                                        timezone={config.timezone}
                                    />
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center space-y-6">
                                    <div className="p-8 rounded-[2rem] border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                                        <Monitor size={48} style={{ color: 'var(--fg-muted)', opacity: 0.5 }} />
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-bold" style={{ color: 'var(--fg-primary)' }}>No active focus</h2>
                                        <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Select a conversation to begin</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div 
                            className="min-w-[8000px] min-h-[8000px] relative p-[4000px]"
                            ref={canvasInnerRef}
                        >
                            {/* Grid Dots */}
                            <div className="absolute inset-0 opacity-[0.1] pointer-events-none"
                                style={{ backgroundImage: 'radial-gradient(circle, var(--fg-muted) 1px, transparent 1px)', backgroundSize: '80px 80px' }}></div>

                            {sessions.length === 0 && (
                                <div className="absolute top-[4000px] left-[4000px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center space-y-10">
                                    <LayoutGrid size={120} style={{ color: 'var(--fg-muted)', opacity: 0.1 }} />
                                    <div className="space-y-4">
                                        <h2 className="text-4xl font-bold tracking-tight" style={{ color: 'var(--fg-muted)' }}>Workspace</h2>
                                        <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>Infinite Orchestration Canvas</p>
                                    </div>
                                </div>
                            )}

                            {sessions.map((session) => (
                                <motion.div
                                    key={session.conversationId}
                                    drag
                                    dragMomentum={false}
                                    dragConstraints={canvasInnerRef}
                                    onDragStart={() => bringToFront(session.conversationId)}
                                    onDragEnd={(_, info) => handleDragEnd(session.conversationId, info)}
                                    initial={false}
                                    animate={{ 
                                        x: session.layout?.x || 0,
                                        y: session.layout?.y || 0,
                                        width: session.layout?.width || 450,
                                        height: session.layout?.height || 650,
                                    }}
                                    transition={{ type: "spring", stiffness: 400, damping: 40 }}
                                    className={cn(
                                        "absolute rounded-[2rem] overflow-hidden transition-shadow",
                                        activeConversationId === session.conversationId ? "shadow-[0_0_0_2px_var(--accent),0_20px_40px_rgba(0,0,0,0.4)]" : "shadow-xl"
                                    )}
                                    style={{
                                        zIndex: session.layout?.zIndex || 10,
                                        backgroundColor: 'var(--surface)',
                                        border: '1px solid var(--border)',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0
                                    }}
                                    onMouseDownCapture={() => {
                                        if (activeConversationId !== session.conversationId) {
                                            setActiveConversationId(session.conversationId);
                                            bringToFront(session.conversationId);
                                        }
                                    }}
                                >
                                    {/* ── Drag Handle Overlay ── */}
                                    <div 
                                        className="absolute top-0 left-0 right-0 h-16 z-50 cursor-grab active:cursor-grabbing"
                                    />
                                    
                                    <div className="w-full h-full pointer-events-auto">
                                        <ChatWindow
                                            {...session}
                                            onSendMessage={(txt: string) => handleSendMessage(session.conversationId, txt)} 
                                            onApprove={(msgId: number) => handleApproveMessage(session.conversationId, msgId)}
                                            onEdit={(msgId: number, txt: string) => handleEditMessage(session.conversationId, msgId, txt)}
                                            onDelete={(msgId: number) => handleDeleteMessage(session.conversationId, msgId)}
                                            onBulkDelete={(ids: number[]) => handleBulkDelete(session.conversationId, ids)}
                                            onMaximize={() => {
                                                setActiveConversationId(session.conversationId);
                                                setLayoutMode("focus");
                                            }}
                                            onClose={() => {
                                                setSessions(prev => prev.filter(s => s.conversationId !== session.conversationId));
                                                if (activeConversationId === session.conversationId) setActiveConversationId(null);
                                            }}
                                            autoAIEnabled={session.autoAIEnabled}
                                            onToggleAI={() => handleToggleAI(session.conversationId)}
                                            isMaximized={false}
                                            isLoading={session.isLoading}
                                            timezone={config.timezone}
                                        />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Info Panel ── */}
            <InfoPanel
                clientName={activeClientName}
                clientPhone={activeClientPhone}
                currentAction={activeSession ? (() => {
                    const pendingMsg = activeSession.messages.find(m => m.status === 'pending');
                    return pendingMsg ? {
                        intent: pendingMsg.metadata?.intent || "Unknown",
                        reasoning: pendingMsg.metadata?.reasoning || "No reasoning provided.",
                        confidence: pendingMsg.confidence || 0
                    } : null;
                })() : null}
            />

            {/* ── New Chat Dialog ── */}
            <Dialog open={isNewChatOpen} onOpenChange={setIsNewChatOpen}>
                <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden rounded-2xl" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <div className="p-8 space-y-6">
                        <DialogHeader className="space-y-2">
                            <DialogTitle className="text-xl font-bold" style={{ color: 'var(--fg-primary)' }}>{t('chat.new_chat_modal.title', 'New Conversion')}</DialogTitle>
                            <DialogDescription className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>
                                {t('chat.new_chat_modal.description', 'Start a new conversation with a client.')}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <Label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                    {t('chat.new_chat_modal.target_channel', 'Channel')}
                                </Label>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        { id: 'whatsapp', icon: MessageSquare, label: 'WA' },
                                        { id: 'email', icon: Mail, label: 'Mail' },
                                        { id: 'instagram', icon: Instagram, label: 'IG' },
                                        { id: 'messenger', icon: MessageCircle, label: 'FB' }
                                    ].map((ch) => (
                                        <button
                                            key={ch.id}
                                            onClick={() => setNewChatChannel(ch.id as any)}
                                            className={cn(
                                                "flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-1 outline-none",
                                                newChatChannel === ch.id
                                                    ? "bg-[var(--accent)] text-[var(--bg-base)] border-transparent"
                                                    : "bg-[var(--surface-2)] text-[var(--fg-muted)] border-[var(--border)] hover:brightness-110"
                                            )}
                                        >
                                            <ch.icon size={18} />
                                            <span className="text-[9px] font-bold uppercase tracking-wider">{ch.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                    {newChatChannel === 'email' ? t('chat.new_chat_modal.email_label', 'Email Address') : t('chat.new_chat_modal.phone_label', 'Phone Number')}
                                </Label>
                                <Input
                                    value={newChatPhone}
                                    onChange={(e) => setNewChatPhone(e.target.value)}
                                    placeholder={newChatChannel === 'email' ? "user@example.com" : "+1234567890"}
                                    className="h-12 border-none rounded-xl font-mono text-[14px]"
                                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fg-primary)' }}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                    {t('chat.new_chat_modal.name_label', 'Client Name')}
                                </Label>
                                <Input
                                    value={newChatName}
                                    onChange={(e) => setNewChatName(e.target.value)}
                                    placeholder="John Doe"
                                    className="h-12 border-none rounded-xl text-[14px]"
                                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--fg-primary)' }}
                                />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="p-6 flex gap-3 sm:justify-end" style={{ backgroundColor: 'var(--surface-2)', borderTop: '1px solid var(--border)' }}>
                        <Button variant="ghost" onClick={() => setIsNewChatOpen(false)} className="rounded-lg px-6 hover:bg-black/5" style={{ color: 'var(--fg-muted)' }}>
                            {t('chat.new_chat_modal.cancel', 'Cancel')}
                        </Button>
                        <Button 
                            disabled={!newChatPhone.trim()}
                            onClick={submitNewChat}
                            className="rounded-lg px-8 transition-all active:scale-95 outline-none border-none"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                        >
                            {t('chat.new_chat_modal.start', 'Start Chat')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
