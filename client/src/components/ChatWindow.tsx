import { useState, useRef, useEffect, memo, } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    SendHorizontal,
    X,
    Edit3,
    Trash2,
    Maximize2,
    Minimize2,
    Sparkles,
    MoreVertical,
    CheckCircle2,
    ShieldAlert,
    User,
    Check,
    AlertCircle,
    Info
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface Message {
    id: number;
    sender: string;
    text: string;
    content?: string;
    timestamp: string;
    status: string;
    is_ai_generated?: boolean;
    metadata?: any;
    media_url?: string;
    media_type?: string;
}

interface ChatWindowProps {
    conversationId: number;
    clientName: string;
    messages: Message[];
    isThinking: boolean;
    onSendMessage: (text: string) => void;
    onApprove: (id: number) => void;
    onEdit: (id: number, text: string) => void;
    onDelete: (id: number) => void;
    onMaximize: () => void;
    onClose: () => void;
    isMaximized: boolean;
    isLoading?: boolean;
    autoAIEnabled?: boolean;
    onToggleAI?: () => void;
    timezone?: string;
    onBulkDelete?: (ids: number[]) => void;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

const ChatWindow = memo(({
    conversationId,
    clientName,
    messages,
    isThinking,
    onSendMessage,
    onApprove,
    onEdit,
    onDelete,
    onMaximize,
    onClose,
    isMaximized,
    autoAIEnabled = true,
    onToggleAI,
    timezone,
    onBulkDelete
}: ChatWindowProps) => {
    const { t, i18n } = useTranslation();
    const [inputValue, setInputValue] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValue, setEditValue] = useState("");
    const scrollEndRef = useRef<HTMLDivElement>(null);

    const formatTime = (ts: string) => {
        if (!ts) return t('common.just_now');
        const isoTs = ts.includes('Z') || ts.includes('+') ? ts : ts.replace(' ', 'T') + 'Z';
        try {
            return new Date(isoTs).toLocaleTimeString(i18n.language, {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: timezone || 'UTC'
            });
        } catch (e) {
            return new Date(ts).toLocaleTimeString();
        }
    };

    useEffect(() => {
        if (scrollEndRef.current) {
            scrollEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isThinking]);

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;
        onSendMessage(inputValue);
        setInputValue("");
    };

    const toggleMessageSelection = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        onBulkDelete?.(selectedIds);
        setSelectedIds([]);
    };

    const startEditing = (id: number, text: string) => {
        setEditingId(id);
        setEditValue(text);
    };

    const saveEdit = () => {
        if (editingId !== null) {
            onEdit(editingId, editValue);
            setEditingId(null);
        }
    };

    return (
        <div 
            className={cn(
                "flex flex-col h-full bg-card transition-all relative select-none",
                isMaximized ? "rounded-none" : "rounded-[inherit]"
            )}
        >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50 backdrop-blur-md z-30 shrink-0">
                <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                        <User className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-sm font-bold text-foreground truncate flex items-center gap-2">
                            {clientName}
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest font-mono tabular-nums">
                                ID-{conversationId}
                            </span>
                            <div className="h-2.5 w-px bg-border/50" />
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                                {t('chat.operational_node')}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onToggleAI}
                        className={cn(
                            "h-9 px-3 rounded-xl gap-2 transition-all",
                            autoAIEnabled 
                                ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        )}
                    >
                        <Sparkles className={cn("w-3.5 h-3.5", autoAIEnabled && "animate-pulse")} />
                        <span className="text-[10px] font-bold uppercase tracking-tight hidden lg:inline">
                            {autoAIEnabled ? t('chat.ai_auto') : t('chat.manual')}
                        </span>
                    </Button>
                    
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onMaximize}
                            className="h-9 w-9 rounded-xl text-muted-foreground hover:bg-muted"
                        >
                            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-9 w-9 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* ── Messages Area ── */}
            <ScrollArea className="flex-1 bg-background/30 backdrop-blur-sm">
                <div className="flex flex-col gap-6 p-6 pb-12">
                    <AnimatePresence initial={false} mode="popLayout">
                        {messages.map((m, idx) => {
                            const isPending = m.status === 'pending' || m.status === 'pending_review';
                            const isAI = m.is_ai_generated;
                            const alignRight = m.sender === "agent" || m.sender === "system";
                            const isSelected = selectedIds.includes(m.id);

                            return (
                                <motion.div 
                                    key={`${m.id}-${idx}`}
                                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.35, ease: EASE_OUT }}
                                    className={cn(
                                        "flex gap-3 relative group",
                                        alignRight ? "flex-row-reverse" : "flex-row"
                                    )}
                                >
                                    {/* Selection Hitbox */}
                                    <div 
                                        className={cn(
                                            "mt-3 h-5 w-5 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer shrink-0",
                                            isSelected 
                                                ? "bg-primary border-primary" 
                                                : "border-border/50 bg-muted/20 opacity-0 group-hover:opacity-100"
                                        )}
                                        onClick={() => toggleMessageSelection(m.id)}
                                    >
                                        {isSelected && <Check className="w-3.5 h-3.5 text-primary-foreground stroke-[3px]" />}
                                    </div>

                                    <div className={cn(
                                        "flex flex-col min-w-0 max-w-[85%] sm:max-w-[70%]",
                                        alignRight ? "items-end text-right" : "items-start text-left"
                                    )}>
                                        <div className="flex items-center gap-2 mb-1.5 px-1">
                                            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/50">
                                                {m.sender === "system" ? t('chat.system') : 
                                                 isPending ? t('chat.ai_suggestion_label') : 
                                                 isAI ? t('chat.ai_label') : 
                                                 alignRight ? t('chat.you') : t('chat.client_label')}
                                                <span className="mx-1.5 opacity-30">•</span>
                                                {formatTime(m.timestamp)}
                                            </span>
                                            {isPending && <AlertCircle className="w-3 h-3 text-amber-500 animate-pulse" />}
                                        </div>

                                        <div className="relative group/bubble">
                                            <div 
                                                className={cn(
                                                    "px-5 py-3.5 rounded-[1.5rem] text-[14px] font-medium leading-relaxed shadow-sm transition-all relative overflow-hidden",
                                                    isPending 
                                                        ? "bg-amber-500/5 border border-amber-500/20 text-amber-200 ring-1 ring-inset ring-amber-500/10" 
                                                        : alignRight 
                                                            ? "bg-primary text-primary-foreground rounded-tr-none shadow-primary/20" 
                                                            : "bg-card text-foreground rounded-tl-none border border-border/60 ring-1 ring-inset ring-white/5"
                                                )}
                                            >
                                                {editingId === m.id ? (
                                                    <div className="space-y-4 min-w-[280px]">
                                                        <textarea
                                                            value={editValue}
                                                            onChange={(e) => setEditValue(e.target.value)}
                                                            className="w-full bg-background/50 border border-border/50 rounded-2xl p-4 text-sm focus:ring-1 focus:ring-primary outline-none min-h-[120px] resize-none leading-relaxed"
                                                            autoFocus
                                                        />
                                                        <div className="flex gap-2 justify-end">
                                                            <Button variant="ghost" size="sm" className="rounded-xl h-8 px-4" onClick={() => setEditingId(null)}>
                                                                {t('common.cancel')}
                                                            </Button>
                                                            <Button size="sm" className="rounded-xl h-8 px-5" onClick={saveEdit}>
                                                                {t('common.save')}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="whitespace-pre-wrap">{m.text || m.content}</p>
                                                )}
                                            </div>

                                            {/* Action Menu Toggle (Hover) */}
                                            {!editingId && (
                                                <div className={cn(
                                                    "absolute top-0 opacity-0 group-hover/bubble:opacity-100 transition-opacity",
                                                    alignRight ? "-left-11" : "-right-11"
                                                )}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align={alignRight ? "end" : "start"} className="w-36">
                                                            <DropdownMenuItem onClick={() => startEditing(m.id, m.text || m.content || "")}>
                                                                <Edit3 className="w-4 h-4 mr-2" /> {t('common.edit')}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem 
                                                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                onClick={() => onDelete(m.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4 mr-2" /> {t('common.delete')}
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            )}
                                        </div>

                                        {/* Suggestion Controls */}
                                        {isPending && !editingId && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex gap-2 mt-4 w-full sm:w-auto"
                                            >
                                                <Button 
                                                    size="sm" 
                                                    className="flex-1 sm:flex-none h-9 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl gap-2 shadow-lg shadow-emerald-500/20"
                                                    onClick={() => onApprove(m.id)}
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    {t('common.approve')}
                                                </Button>
                                                <Button 
                                                    variant="secondary" 
                                                    size="sm" 
                                                    className="flex-1 sm:flex-none h-9 px-6 font-bold text-[10px] uppercase tracking-wider rounded-xl"
                                                    onClick={() => startEditing(m.id, m.text || m.content || "")}
                                                >
                                                    {t('common.edit')}
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="flex-1 sm:flex-none h-9 px-6 font-bold text-[10px] uppercase tracking-wider rounded-xl text-destructive hover:bg-destructive/10"
                                                    onClick={() => onDelete(m.id)}
                                                >
                                                    {t('common.reject')}
                                                </Button>
                                            </motion.div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}

                        {/* Thinking State */}
                        {isThinking && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex justify-start"
                            >
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 mb-1 px-1">
                                        <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70 animate-pulse">
                                            {t('chat.ai_thinking')}
                                        </span>
                                    </div>
                                    <div className="px-5 py-4 bg-muted/40 rounded-[1.5rem] rounded-bl-none flex gap-2 border border-border/30 backdrop-blur-sm">
                                        <motion.div 
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }} 
                                            transition={{ repeat: Infinity, duration: 1.5, delay: 0 }} 
                                            className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)]" 
                                        />
                                        <motion.div 
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }} 
                                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} 
                                            className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)]" 
                                        />
                                        <motion.div 
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }} 
                                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} 
                                            className="w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(var(--primary),0.5)]" 
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        <div ref={scrollEndRef} className="h-4" />
                    </AnimatePresence>
                </div>
            </ScrollArea>

            {/* ── Bulk Actions Floating Bar ── */}
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: 32, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 32, x: '-50%' }}
                        transition={{ duration: 0.4, ease: EASE_OUT }}
                        className="absolute bottom-28 left-1/2 z-[100] bg-card/95 border border-border shadow-2xl rounded-3xl px-3 py-2 flex items-center gap-3 backdrop-blur-xl ring-1 ring-inset ring-white/10"
                    >
                        <div className="flex items-center gap-2 px-4 border-r border-border mr-1">
                            <Info className="w-4 h-4 text-primary" />
                            <span className="text-[11px] font-bold text-foreground uppercase tracking-widest tabular-nums">
                                {selectedIds.length} {t('common.selected')}
                            </span>
                        </div>
                        <Button 
                            variant="destructive" 
                            size="sm" 
                            className="rounded-[1.25rem] h-10 px-6 font-bold text-[10px] uppercase tracking-wider shadow-lg shadow-destructive/20"
                            onClick={handleBulkDelete}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t('common.delete')}
                        </Button>
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="rounded-full h-10 w-10 shrink-0" 
                            onClick={() => setSelectedIds([])}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Input Bar ── */}
            <div className="px-6 py-6 border-t border-border bg-card/50 backdrop-blur-md shrink-0">
                <form
                    onSubmit={handleSend}
                    className="flex gap-3 items-end max-w-5xl mx-auto"
                >
                    <div className="flex-1 relative group">
                        <textarea
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder={t('chat.input_placeholder')}
                            className="w-full min-h-[56px] max-h-[200px] rounded-[1.75rem] border border-border bg-muted/40 px-6 py-4 text-[14px] font-medium leading-relaxed focus:ring-2 focus:ring-primary/20 focus:border-primary/50 focus:bg-card outline-none transition-all resize-none shadow-inner custom-scrollbar"
                            rows={1}
                        />
                    </div>
                    <motion.div whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
                        <Button
                            type="submit"
                            size="icon"
                            disabled={!inputValue.trim()}
                            className="h-14 w-14 rounded-[1.75rem] shadow-xl shadow-primary/15 shrink-0"
                        >
                            <SendHorizontal className="w-6 h-6" />
                        </Button>
                    </motion.div>
                </form>
                <div className="mt-3 flex justify-center">
                    <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-[0.2em] flex items-center gap-2">
                        <ShieldAlert className="w-3 h-3" />
                        {t('chat.security_enforced')}
                    </p>
                </div>
            </div>
        </div>
    );
});

ChatWindow.displayName = "ChatWindow";
export default ChatWindow;
