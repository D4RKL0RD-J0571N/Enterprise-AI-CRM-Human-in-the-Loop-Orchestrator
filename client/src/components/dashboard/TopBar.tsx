import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Search, Menu, ShoppingCart, User as UserIcon, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import NotificationCenter from './NotificationCenter';
import { API_ENDPOINTS } from '../../lib/api';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuGroup,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopBarProps {
    onToggleSidebar: () => void;
}

export default function TopBar({ onToggleSidebar }: TopBarProps) {
    const { t } = useTranslation();
    const { user, logout, token } = useAuth();
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState("");
    const [results, setResults] = useState<{ clients: any[], orders: any[], products: any[] } | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.length >= 2) {
                performSearch();
            } else {
                setResults(null);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const performSearch = async () => {
        setIsSearching(true);
        try {
            const res = await fetch(`${API_ENDPOINTS.admin.config.replace('/admin/config', '/search')}?q=${encodeURIComponent(searchQuery)}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) setResults(await res.json());
        } catch (err) {
            console.error("Search error", err);
        } finally {
            setIsSearching(false);
        }
    };

    // Close on click outside
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) setResults(null);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 flex items-center justify-between gap-4 z-50 shrink-0">
            <div className="flex items-center gap-4 flex-1">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-md hover:bg-accent transition-colors shrink-0"
                    title={t('common.toggle_sidebar')}
                >
                    <Menu className="h-5 w-5" />
                </button>

                <div className="flex-1 flex max-w-md gap-2 items-center relative" ref={searchRef}>
                    <div className="relative w-full">
                        <Search className={`absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground ${isSearching ? 'animate-pulse text-primary' : ''}`} />
                        <input
                            type="search"
                            placeholder={t('common.search_placeholder')}
                            className="w-full bg-muted/50 pl-9 pr-4 h-9 rounded-lg border border-border text-sm outline-none focus:ring-2 focus:ring-primary/50 focus:bg-background transition-all font-medium placeholder:text-muted-foreground"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {results && (results.clients.length > 0 || results.orders.length > 0 || results.products.length > 0) && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-xl shadow-2xl overflow-hidden z-[100]">
                            <div className="max-h-[400px] overflow-y-auto divide-y divide-border">
                                {results.clients.length > 0 && (
                                    <div className="p-2">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground px-3 py-2">{t('sidebar.clients')}</p>
                                        <div className="space-y-0.5">
                                            {results.clients.map(c => (
                                                <button key={c.id} onClick={() => { navigate(`/dashboard/clients`); setResults(null); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors flex items-center justify-between group">
                                                    <div className="flex items-center gap-2">
                                                        <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />
                                                        <span className="text-sm font-medium">{c.name}</span>
                                                    </div>
                                                    <span className="text-[11px] text-muted-foreground font-mono tabular-nums">{c.phone}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {results.orders.length > 0 && (
                                    <div className="p-2">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground px-3 py-2">{t('sidebar.orders')}</p>
                                        <div className="space-y-0.5">
                                            {results.orders.map(o => (
                                                <button key={o.id} onClick={() => { navigate(`/dashboard/orders`); setResults(null); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <ShoppingCart className="w-3.5 h-3.5 text-muted-foreground" />
                                                        <span className="text-sm font-medium">#{o.external_id || o.id}</span>
                                                    </div>
                                                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${o.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>{o.status}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {(!results.clients.length && !results.orders.length && !results.products.length) && (
                                    <div className="p-6 text-center text-sm text-muted-foreground">{t('common.no_results')} "{searchQuery}"</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3">
                <NotificationCenter />

                <div className="w-px h-8 bg-border" />

                <DropdownMenu>
                    <DropdownMenuTrigger className={cn(
                        "flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors outline-none",
                        "data-[state=open]:bg-accent"
                    )}>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <span className="text-primary text-xs font-bold uppercase">
                                {user?.username?.charAt(0) || 'U'}
                            </span>
                        </div>
                        <div className="flex flex-col items-start hidden sm:flex text-left">
                            <span className="text-sm font-medium leading-none">{user?.username}</span>
                            <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-tight">
                                {user?.role || t('common.admin_role')}
                            </span>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium">{user?.username}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {t('common.authenticated_as')} {user?.role || t('common.admin_role')}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                            <Settings className="mr-2 h-4 w-4" />
                            {t('common.settings')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                            <LogOut className="mr-2 h-4 w-4" />
                            {t('common.logout')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
