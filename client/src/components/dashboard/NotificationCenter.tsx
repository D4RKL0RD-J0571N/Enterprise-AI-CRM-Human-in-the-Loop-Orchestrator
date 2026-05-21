import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
    Bell,
    X,
    ShieldAlert,
    ShoppingCart,
    MessageSquare,
    Package,
    ChevronRight,
    CheckCircle2,
    Info,
    Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { API_ENDPOINTS } from '../../lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface Notification {
    id: string;
    type: 'ai' | 'sales' | 'system' | 'inventory';
    severity: 'info' | 'warning' | 'critical';
    title: string;
    description: string;
    timestamp: string;
    isRead: boolean;
}

export default function NotificationCenter() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const location = useLocation();
    const navigate = useNavigate();
    const [retryCount, setRetryCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.notifications.base, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.map((n: any) => ({
                    ...n,
                    isRead: n.is_read,
                    timestamp: formatTimestamp(n.timestamp)
                })));
            }
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTimestamp = (ts: string) => {
        const date = new Date(ts);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return t('common.just_now');
        if (diffInSeconds < 3600) return t('common.time_ago', { time: Math.floor(diffInSeconds / 60) + 'm' });
        if (diffInSeconds < 86400) return t('common.time_ago', { time: Math.floor(diffInSeconds / 3600) + 'h' });
        return date.toLocaleDateString();
    };

    useEffect(() => {
        if (token) fetchNotifications();
    }, [token]);

    // WebSocket Integration
    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const socket = new WebSocket(`${protocol}//${window.location.hostname}:8000/ws/chat`);

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'notification') {
                    const newNotif: Notification = {
                        id: Math.random().toString(36).substring(2, 9),
                        type: data.data.type || 'ai',
                        severity: data.data.severity || 'info',
                        title: data.data.title,
                        description: data.data.description,
                        timestamp: t('common.just_now'),
                        isRead: false
                    };
                    setNotifications(prev => [newNotif, ...prev]);

                    if (newNotif.severity === 'critical') {
                        new Audio('/assets/sounds/alert.mp3').play().catch(() => {});
                    }
                }
            } catch (e) {
                console.error('WS Notification Error', e);
            }
        };

        socket.onclose = () => {
            const timeout = Math.min(1000 * Math.pow(2, retryCount), 10000);
            setTimeout(() => setRetryCount(prev => prev + 1), timeout);
        };

        return () => socket.close();
    }, [retryCount]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    useEffect(() => { setIsOpen(false); }, [location.pathname]);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const markAllRead = async () => {
        try {
            await fetch(API_ENDPOINTS.notifications.readAll, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        } catch (err) {}
    };

    const handleAction = (n: Notification) => {
        setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, isRead: true } : notif));
        switch (n.type) {
            case 'ai': navigate('/dashboard/settings/intelligence'); break;
            case 'sales': navigate('/dashboard/orders'); break;
            case 'inventory': navigate('/dashboard/products'); break;
            case 'system': navigate('/dashboard/settings/developers'); break;
            default: navigate('/dashboard');
        }
        setIsOpen(false);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'ai': return <ShieldAlert className="h-4 w-4" />;
            case 'sales': return <ShoppingCart className="h-4 w-4" />;
            case 'inventory': return <Package className="h-4 w-4" />;
            default: return <MessageSquare className="h-4 w-4" />;
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'text-destructive bg-destructive/10';
            case 'warning': return 'text-amber-500 bg-amber-500/10';
            default: return 'text-primary bg-primary/10';
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "relative p-2 rounded-xl transition-all duration-200",
                    isOpen ? "bg-accent text-accent-foreground" : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
                )}
                title="Notifications"
                aria-label="Notifications"
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground shadow-lg shadow-primary/20">
                        {unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="absolute right-0 mt-3 w-80 md:w-96 bg-card border border-border rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-sm tracking-tight">{t('common.notifications')}</h3>
                                {unreadCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                                        {unreadCount} {t('common.new')}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={markAllRead}
                                    className="text-[11px] font-bold text-primary hover:underline uppercase tracking-tighter"
                                >
                                    {t('common.mark_all_read')}
                                </button>
                                <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <div className="max-h-[420px] overflow-y-auto custom-scrollbar">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                                    <Activity className="w-8 h-8 text-primary/40 animate-pulse" />
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 animate-pulse">{t('common.synchronizing')}</p>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="py-20 flex flex-col items-center justify-center text-center px-8 space-y-3">
                                    <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                                        <CheckCircle2 className="h-6 w-6 text-muted-foreground/30" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold text-foreground">{t('common.all_caught_up')}</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{t('common.no_notifications_desc') || "Your workspace is quiet and optimal."}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="divide-y divide-border/50">
                                    {notifications.map((n) => (
                                        <div
                                            key={n.id}
                                            onClick={() => handleAction(n)}
                                            className={cn(
                                                "p-4 flex gap-4 hover:bg-muted/30 transition-all cursor-pointer group relative",
                                                !n.isRead && "bg-primary/[0.02]"
                                            )}
                                        >
                                            <div className={cn("mt-0.5 p-2 rounded-xl h-fit shrink-0", getSeverityColor(n.severity))}>
                                                {getIcon(n.type)}
                                            </div>
                                            <div className="flex-1 min-w-0 space-y-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className={cn(
                                                        "text-xs font-bold leading-tight truncate",
                                                        !n.isRead ? 'text-foreground' : 'text-muted-foreground'
                                                    )}>
                                                        {n.title}
                                                    </p>
                                                    <span className="text-[10px] font-medium text-muted-foreground/60 font-mono tabular-nums shrink-0">{n.timestamp}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                                                    {n.description}
                                                </p>
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-4px] group-hover:translate-x-0 uppercase tracking-widest pt-1.5">
                                                    {t('common.take_action')} <ChevronRight className="h-3 w-3" />
                                                </div>
                                            </div>
                                            {!n.isRead && (
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-border bg-muted/20">
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="w-full rounded-xl text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                    navigate('/dashboard/settings/developers');
                                    setIsOpen(false);
                                }}
                            >
                                <Info className="w-3.5 h-3.5 mr-2" />
                                View All Activity Log
                            </Button>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
