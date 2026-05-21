import { useState, useEffect, useMemo } from "react";
import { 
    PlusCircle, 
    Archive, 
    Pin, 
    Search, 
    Trash2,
    X, 
    Mail, 
    Instagram, 
    MessageCircle, 
    MessageSquare,
    CheckSquare,
    LayoutGrid, 
    MoreVertical,
    CheckCircle2,
    Clock,
    SearchX
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useBrandingContext } from "../context/BrandingContext";
import { API_ENDPOINTS } from "../lib/api";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ConversationSummary {
    id: number;
    client_id: number;
    client_name: string;
    client_phone: string;
    last_message: string;
    last_message_time: string;
    is_active: boolean;
    is_archived: boolean;
    is_pinned: boolean;
    has_pending: boolean;
    channel: 'whatsapp' | 'email' | 'instagram' | 'messenger';
}

interface ConversationListProps {
    onSelect: (conversationId: number, clientName: string, clientPhone: string) => void;
    activeConversationId: number | null;
    onNewMessage: () => void;
    onPrefetch?: (id: number) => void;
    conversations?: ConversationSummary[];
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

export default function ConversationList({ 
    onSelect, 
    activeConversationId, 
    onNewMessage, 
    onPrefetch, 
    conversations: externalConvs 
}: ConversationListProps) {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const { config } = useBrandingContext();
    const [conversations, setConversations] = useState<ConversationSummary[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [showArchived, setShowArchived] = useState(false);
    const [selectedChannel, setSelectedChannel] = useState<'all' | 'whatsapp' | 'email' | 'instagram' | 'messenger'>('all');

    // Mass Selection State
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isBulkProcessing, setIsBulkProcessing] = useState(false);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [bulkArchiving, setBulkArchiving] = useState(false);

    useEffect(() => {
        if (!externalConvs) {
            fetchConversations();
            const interval = setInterval(fetchConversations, 5000);
            return () => clearInterval(interval);
        }
    }, [externalConvs, token]);

    useEffect(() => {
        if (externalConvs) {
            setConversations(externalConvs);
        }
    }, [externalConvs]);

    async function fetchConversations() {
        try {
            const res = await fetch(API_ENDPOINTS.conversations.base, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setConversations(data);
            }
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        }
    }

    async function toggleArchive(id: number, currentStatus: boolean) {
        setConversations(prev => prev.map(c => c.id === id ? { ...c, is_archived: !currentStatus } : c));
        try {
            await fetch(API_ENDPOINTS.conversations.action(id, currentStatus ? "unarchive" : "archive"), {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
        } catch (e) {
            console.error(e);
            fetchConversations(); // Rollback
        }
    }

    async function togglePin(id: number, currentStatus: boolean) {
        setConversations(prev => prev.map(c => c.id === id ? { ...c, is_pinned: !currentStatus } : c));
        try {
            await fetch(API_ENDPOINTS.conversations.action(id, currentStatus ? "unpin" : "pin"), {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
        } catch (e) {
            console.error(e);
            fetchConversations(); // Rollback
        }
    }

    async function deleteConversation(id: number) {
        setConversations(prev => prev.filter(c => c.id !== id));
        try {
            const res = await fetch(`${API_ENDPOINTS.conversations.base}${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Delete failed");
        } catch (e) {
            console.error(e);
            fetchConversations(); // Rollback
        }
    }

    const toggleSelection = (id: number) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === displayedConversations.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(displayedConversations.map(c => c.id));
        }
    };

    const executeBulkAction = async (action: "archive" | "delete") => {
        setIsBulkProcessing(true);
        try {
            // Optimistic update
            if (action === "delete") {
                setConversations(prev => prev.filter(c => !selectedIds.includes(c.id)));
            } else if (action === "archive") {
                setConversations(prev => prev.map(c => selectedIds.includes(c.id) ? { ...c, is_archived: true } : c));
            }
            
            const idsToProcess = [...selectedIds];
            setSelectedIds([]);
            setIsSelectionMode(false);

            const res = await fetch(API_ENDPOINTS.conversations.bulk, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ conversation_ids: idsToProcess, action })
            });

            if (!res.ok) throw new Error("Bulk action failed");
            fetchConversations();
        } catch (e) {
            console.error("Bulk action error", e);
            fetchConversations(); // Revert on error
        }
        setIsBulkProcessing(false);
    };

    /* const timeAgo = (date: string) => {
        if (!date) return "";
        const now = new Date();
        const past = new Date(date);
        const diffMs = now.getTime() - past.getTime();
        const diffMin = Math.round(diffMs / 60000);
        if (diffMin < 1) return t('common.just_now');
        if (diffMin < 60) return `${diffMin}m`;
        const diffHrs = Math.round(diffMin / 60);
        if (diffHrs < 24) return `${diffHrs}h`;
        return `${Math.round(diffHrs / 24)}d`;
    }; */

    const displayedConversations = useMemo(() => {
        return conversations
            .filter(c => c.is_archived === showArchived)
            .filter(c => selectedChannel === 'all' || c.channel === selectedChannel)
            .filter(c => c.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.client_phone.includes(searchQuery))
            .sort((a, b) => {
                if (a.is_pinned && !b.is_pinned) return -1;
                if (!a.is_pinned && b.is_pinned) return 1;
                return new Date(b.last_message_time).getTime() - new Date(a.last_message_time).getTime();
            });
    }, [conversations, showArchived, selectedChannel, searchQuery]);

    const formatTime = (ts: string) => {
        if (!ts) return "";
        const isoTs = ts.includes('Z') || ts.includes('+') ? ts : ts.replace(' ', 'T') + 'Z';
        try {
            return new Date(isoTs).toLocaleTimeString(i18n.language, {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: config.timezone || 'UTC'
            });
        } catch (e) {
            return new Date(isoTs).toLocaleTimeString(i18n.language, {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    };

    const CHANNELS = [
        { id: 'all', icon: LayoutGrid, label: t('sidebar.channels.all') },
        { id: 'whatsapp', icon: MessageSquare, label: t('sidebar.channels.whatsapp') },
        { id: 'email', icon: Mail, label: t('sidebar.channels.email') },
        { id: 'instagram', icon: Instagram, label: t('sidebar.channels.instagram') },
        { id: 'messenger', icon: MessageCircle, label: t('sidebar.channels.messenger') }
    ];

    return (
        <div className="w-80 h-full border-r border-white/5 flex flex-col bg-background/30 backdrop-blur-3xl transition-all">
            {/* ── Header Area ── */}
            <div className="p-4 border-b border-border space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em]">{t('sidebar.inbox')}</h2>
                    <Button 
                        variant="default" 
                        size="icon" 
                        className="h-8 w-8 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all"
                        onClick={onNewMessage}
                        title={t('sidebar.new_message')}
                    >
                        <PlusCircle className="w-4 h-4" />
                    </Button>
                </div>

                {/* Bulk Action Mode or Search Toggle */}
                {isSelectionMode ? (
                    <div className="bg-primary/5 p-2 rounded-xl border border-primary/20 space-y-2 animate-in slide-in-from-top-1 duration-200">
                        <div className="flex justify-between items-center px-1">
                            <span className="text-[11px] font-bold text-primary tabular-nums">
                                {selectedIds.length} {t('common.selected')}
                            </span>
                            <div className="flex gap-3">
                                <button onClick={toggleSelectAll} className="text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors">
                                    {selectedIds.length === displayedConversations.length ? t('common.none') : t('common.all')}
                                </button>
                                <button onClick={() => { setIsSelectionMode(false); setSelectedIds([]); }} className="text-muted-foreground hover:text-foreground transition-colors">
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {(bulkDeleting || bulkArchiving) ? (
                                <div className="flex-1 bg-card p-1.5 rounded-lg border border-border flex items-center justify-between gap-2 shadow-sm animate-in zoom-in-95 duration-200">
                                    <span className="text-[10px] font-bold uppercase text-destructive pl-1">
                                        {bulkDeleting 
                                            ? t('chat.alerts.confirm_bulk_delete', { count: selectedIds.length }) 
                                            : t('common.archive') + '?' }
                                    </span>
                                    <div className="flex gap-1.5">
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="h-7 text-[9px] font-bold uppercase"
                                            onClick={() => { setBulkDeleting(false); setBulkArchiving(false); }}
                                        >
                                            {t('common.no')}
                                        </Button>
                                        <Button 
                                            variant={bulkDeleting ? "destructive" : "default"} 
                                            size="sm" 
                                            className="h-7 text-[9px] font-bold uppercase px-3"
                                            onClick={() => { 
                                                executeBulkAction(bulkDeleting ? 'delete' : 'archive'); 
                                                setBulkDeleting(false); 
                                                setBulkArchiving(false); 
                                            }}
                                        >
                                            {t('common.yes')}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="flex-1 h-8 text-[11px] font-bold gap-1.5 hover:bg-amber-500/10 hover:text-amber-500 hover:border-amber-500/20"
                                        disabled={selectedIds.length === 0 || isBulkProcessing}
                                        onClick={() => setBulkArchiving(true)}
                                    >
                                        <Archive className="w-3.5 h-3.5" /> {t('common.archive')}
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="flex-1 h-8 text-[11px] font-bold gap-1.5 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
                                        disabled={selectedIds.length === 0 || isBulkProcessing}
                                        onClick={() => setBulkDeleting(true)}
                                    >
                                        <Trash2 className="w-3.5 h-3.5" /> {t('common.delete')}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {/* Channel Filters */}
                        <div className="flex p-1 bg-muted/50 rounded-xl border border-border/50">
                            {CHANNELS.map((ch) => (
                                <button
                                    key={ch.id}
                                    onClick={() => setSelectedChannel(ch.id as any)}
                                    title={ch.label}
                                    className={cn(
                                        "flex-1 flex flex-col items-center justify-center py-2 rounded-lg transition-all duration-300 relative group",
                                        selectedChannel === ch.id 
                                            ? "bg-card shadow-sm text-primary" 
                                            : "text-muted-foreground hover:text-foreground hover:bg-card/50"
                                    )}
                                >
                                    <ch.icon className={cn("w-4 h-4 transition-transform", selectedChannel === ch.id ? "scale-110" : "group-hover:scale-110")} />
                                    <span className="text-[9px] font-bold uppercase tracking-tight mt-1">{ch.label}</span>
                                    {selectedChannel === ch.id && (
                                        <div className="absolute -bottom-1 w-2 h-0.5 bg-primary rounded-full" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Search + Action Toggles */}
                        <div className="flex gap-2">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <input
                                    type="text"
                                    placeholder={t('sidebar.search_placeholder')}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-muted/30 border border-border/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm rounded-lg outline-none transition-all placeholder:text-muted-foreground/60"
                                />
                            </div>
                            <Button 
                                variant={showArchived ? "primary" : "outline"} 
                                size="icon" 
                                className="h-9 w-9 shrink-0" 
                                onClick={() => setShowArchived(!showArchived)}
                                title={showArchived ? t('sidebar.inbox') : t('common.archive')}
                            >
                                <Archive className="w-4 h-4" />
                            </Button>
                            <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-9 w-9 shrink-0" 
                                onClick={() => setIsSelectionMode(true)}
                                title={t('common.select_multiple')}
                            >
                                <CheckSquare className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Conversation List ── */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {showArchived && (
                    <div className="px-4 py-2 bg-amber-500/5 border-b border-amber-500/10 flex items-center justify-center gap-2">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">{t('sidebar.archived_view')}</span>
                    </div>
                )}

                {displayedConversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-3 opacity-50">
                        <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center">
                            <SearchX className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <p className="text-xs font-medium text-muted-foreground">
                            {t('sidebar.no_conversations', { status: showArchived ? 'archived' : 'active' })}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-border/30">
                        {displayedConversations.map((conv) => (
                            <div
                                key={conv.id}
                                onClick={() => isSelectionMode ? toggleSelection(conv.id) : onSelect(conv.id, conv.client_name, conv.client_phone)}
                                onMouseEnter={() => !isSelectionMode && onPrefetch?.(conv.id)}
                                className={cn(
                                    "group relative p-4 cursor-pointer transition-all duration-200 flex gap-4",
                                    activeConversationId === conv.id && !isSelectionMode 
                                        ? "bg-primary/5" 
                                        : "hover:bg-muted/30",
                                    isSelectionMode && selectedIds.includes(conv.id) && "bg-primary/10 opacity-80"
                                )}
                            >
                                {/* Active Selection Indicator */}
                                {activeConversationId === conv.id && !isSelectionMode && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
                                )}

                                {/* Avatar / Selection Checkbox */}
                                <div className="shrink-0 pt-0.5" onClick={(e) => isSelectionMode && (e.stopPropagation(), toggleSelection(conv.id))}>
                                    {isSelectionMode ? (
                                        <div className={cn(
                                            "w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all",
                                            selectedIds.includes(conv.id) ? "bg-primary border-primary" : "border-border bg-muted/50"
                                        )}>
                                            {selectedIds.includes(conv.id) && <CheckCircle2 className="w-5 h-5 text-primary-foreground" />}
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs ring-1 ring-primary/20">
                                            {getInitials(conv.client_name)}
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex justify-between items-baseline gap-2">
                                        <h3 className={cn(
                                            "text-sm font-bold truncate transition-colors",
                                            activeConversationId === conv.id ? "text-primary" : "text-foreground"
                                        )}>
                                            {conv.client_name}
                                        </h3>
                                        <span className="text-[10px] font-medium text-muted-foreground font-mono tabular-nums">
                                            {formatTime(conv.last_message_time)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1">
                                            {conv.channel === 'whatsapp' && <MessageSquare className="w-3 h-3 text-emerald-500" />}
                                            {conv.channel === 'email' && <Mail className="w-3 h-3 text-blue-400" />}
                                            {conv.channel === 'instagram' && <Instagram className="w-3 h-3 text-pink-500" />}
                                            {conv.channel === 'messenger' && <MessageCircle className="w-3 h-3 text-blue-600" />}
                                            <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-tight">{conv.channel}</span>
                                        </div>
                                        {conv.is_pinned && <Pin className="w-2.5 h-2.5 text-primary fill-primary" />}
                                        {conv.has_pending && (
                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse" />
                                        )}
                                    </div>

                                    <p className="text-xs text-muted-foreground truncate font-medium">
                                        {conv.last_message}
                                    </p>
                                </div>

                                {/* Action Dropdown (Hover only) */}
                                {!isSelectionMode && (
                                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger 
                                                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-accent transition-colors outline-none"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-40">
                                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); togglePin(conv.id, conv.is_pinned); }}>
                                                    <Pin className="w-4 h-4 mr-2" />
                                                    {conv.is_pinned ? t('common.unpin') : t('common.pin')}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toggleArchive(conv.id, conv.is_archived); }}>
                                                    <Archive className="w-4 h-4 mr-2" />
                                                    {conv.is_archived ? t('common.unarchive') : t('common.archive')}
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem 
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id); }}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    {t('common.delete')}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
