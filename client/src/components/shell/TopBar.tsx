import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Search, Menu, ShoppingCart, User as UserIcon, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import NotificationCenter from '../dashboard/NotificationCenter';
import { API_ENDPOINTS } from '../../lib/api';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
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

    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<{ clients: any[]; orders: any[]; products: any[] } | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    /* Debounced search */
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.length >= 2) performSearch();
            else setResults(null);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const performSearch = async () => {
        setIsSearching(true);
        try {
            const endpoint = API_ENDPOINTS.admin.config.replace('/admin/config', '/search');
            const res = await fetch(`${endpoint}?q=${encodeURIComponent(searchQuery)}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) setResults(await res.json());
        } catch (err) {
            console.error('Search error', err);
        } finally {
            setIsSearching(false);
        }
    };

    /* Close on outside click */
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setResults(null);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const hasResults =
        results && (results.clients.length > 0 || results.orders.length > 0 || results.products.length > 0);

    return (
        <header
            className="flex items-center gap-4 px-5 shrink-0 z-[var(--z-topbar)]"
            style={{
                height: 'var(--topbar-h)',
                borderBottom: '1px solid var(--border)',
                backgroundColor: 'color-mix(in oklch, var(--bg-base) 95%, transparent)',
                backdropFilter: 'blur(12px)',
            }}
        >
            {/* Sidebar toggle */}
            <button
                onClick={onToggleSidebar}
                aria-label={t('common.toggle_sidebar')}
                className={cn(
                    'rounded-lg p-2 transition-colors shrink-0',
                    'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-[var(--surface-2)]',
                )}
            >
                <Menu size={18} strokeWidth={1.75} />
            </button>

            {/* Search */}
            <div className="flex-1 relative max-w-sm" ref={searchRef}>
                <div className="relative">
                    <Search
                        size={14}
                        className={cn(
                            'absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors',
                            isSearching ? 'animate-pulse text-[var(--accent)]' : 'text-[var(--fg-disabled)]',
                        )}
                    />
                    <input
                        type="search"
                        placeholder={t('common.search_placeholder')}
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-4 text-[13px] font-medium rounded-lg transition-colors"
                        style={{
                            height: 36,
                            backgroundColor: 'var(--surface)',
                            border: '1px solid var(--border)',
                            color: 'var(--fg-primary)',
                            outline: 'none',
                        }}
                        onFocus={e => {
                            (e.target as HTMLInputElement).style.borderColor = 'var(--accent)';
                            (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px var(--accent-ring)';
                        }}
                        onBlur={e => {
                            (e.target as HTMLInputElement).style.borderColor = 'var(--border)';
                            (e.target as HTMLInputElement).style.boxShadow = 'none';
                        }}
                    />
                </div>

                {/* Search results dropdown */}
                {hasResults && (
                    <div
                        className="absolute top-full left-0 right-0 mt-2 overflow-hidden z-[var(--z-dropdown)] rounded-xl"
                        style={{
                            backgroundColor: 'var(--surface-3)',
                            border: '1px solid var(--border)',
                            boxShadow: '0 16px 48px -8px rgba(0,0,0,0.5)',
                        }}
                    >
                        <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y"
                             style={{ borderColor: 'var(--border)' }}>
                            {results!.clients.length > 0 && (
                                <div className="p-2">
                                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em]"
                                       style={{ color: 'var(--fg-muted)' }}>
                                        {t('sidebar.clients')}
                                    </p>
                                    {results!.clients.map(c => (
                                        <button
                                            key={c.id}
                                            onClick={() => { navigate('/dashboard/clients'); setResults(null); }}
                                            className="w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors"
                                            style={{ color: 'var(--fg-primary)' }}
                                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--surface-2)')}
                                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                        >
                                            <div className="flex items-center gap-2">
                                                <UserIcon size={13} style={{ color: 'var(--fg-muted)' }} />
                                                <span className="text-[13px] font-medium">{c.name}</span>
                                            </div>
                                            <span className="font-mono text-[11px]"
                                                  style={{ color: 'var(--fg-muted)' }}>{c.phone}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {results!.orders.length > 0 && (
                                <div className="p-2">
                                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em]"
                                       style={{ color: 'var(--fg-muted)' }}>
                                        Orders
                                    </p>
                                    {results!.orders.map(o => (
                                        <button
                                            key={o.id}
                                            onClick={() => { navigate('/dashboard/orders'); setResults(null); }}
                                            className="w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors"
                                            style={{ color: 'var(--fg-primary)' }}
                                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--surface-2)')}
                                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                        >
                                            <div className="flex items-center gap-2">
                                                <ShoppingCart size={13} style={{ color: 'var(--fg-muted)' }} />
                                                <span className="text-[13px] font-medium">#{o.external_id || o.id}</span>
                                            </div>
                                            <span
                                                className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                                                style={{
                                                    backgroundColor: o.status === 'paid'
                                                        ? 'color-mix(in oklch, var(--status-ok) 12%, transparent)'
                                                        : 'var(--surface-2)',
                                                    color: o.status === 'paid'
                                                        ? 'var(--status-ok)'
                                                        : 'var(--fg-muted)',
                                                }}
                                            >
                                                {o.status}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Right cluster */}
            <div className="flex items-center gap-2 ml-auto">
                <NotificationCenter />

                <div className="w-px h-6 mx-1" style={{ backgroundColor: 'var(--border)' }} />

                <DropdownMenu>
                    <DropdownMenuTrigger className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors outline-none',
                        'hover:bg-[var(--surface-2)] data-[state=open]:bg-[var(--surface-2)]',
                    )}>
                        {/* Avatar */}
                        <div
                            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-black uppercase"
                            style={{
                                backgroundColor: 'var(--accent-dim)',
                                color: 'var(--accent)',
                                border: '1px solid color-mix(in oklch, var(--accent) 25%, transparent)',
                            }}
                        >
                            {user?.username?.charAt(0) || 'U'}
                        </div>
                        <div className="hidden sm:flex flex-col items-start">
                            <span className="text-[12px] font-semibold leading-none"
                                  style={{ color: 'var(--fg-primary)' }}>
                                {user?.username}
                            </span>
                            <span className="text-[10px] uppercase tracking-wide font-bold leading-none mt-0.5"
                                  style={{ color: 'var(--fg-muted)' }}>
                                {user?.role || 'Admin'}
                            </span>
                        </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-52">
                        <div className="px-2 py-1.5 font-normal">
                            <p className="text-sm font-semibold">{user?.username}</p>
                            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                                {user?.role || 'Administrator'}
                            </p>
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                            <Settings size={14} className="mr-2" />
                            {t('common.settings')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={handleLogout}
                            className="text-destructive focus:text-destructive"
                        >
                            <LogOut size={14} className="mr-2" />
                            {t('common.logout')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
