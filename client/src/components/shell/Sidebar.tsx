import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    BarChart3,
    Settings,
} from 'lucide-react';
import { useBrandingContext } from '../../context/BrandingContext';
import { cn } from '@/lib/utils';

interface SidebarProps {
    isCollapsed: boolean;
    onCollapse: () => void;
}

import type { LucideIcon } from 'lucide-react';

interface NavItem {
    key: string;
    href: string;
    icon: LucideIcon;
    end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { key: 'dashboard', href: '/dashboard',           icon: LayoutDashboard, end: true },
    { key: 'messages',  href: '/dashboard/chat',       icon: MessageSquare },
    { key: 'clients',   href: '/dashboard/clients',    icon: Users },
    { key: 'analytics', href: '/dashboard/analytics',  icon: BarChart3 },
    { key: 'settings',  href: '/dashboard/settings',   icon: Settings },
];

export default function Sidebar({ isCollapsed }: SidebarProps) {
    const { t } = useTranslation();
    const { config } = useBrandingContext();
    const location = useLocation();

    const w = isCollapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)';

    return (
        <aside
            style={{
                width: w,
                minWidth: w,
                backgroundColor: 'var(--surface)',
                borderRight: '1px solid var(--border)',
                transition: `width var(--dur-base) var(--ease-out),
                             min-width var(--dur-base) var(--ease-out)`,
                willChange: 'width',
                zIndex: 'var(--z-sidebar)',
            }}
            className="flex flex-col h-full shrink-0 overflow-hidden"
        >
            {/* ── Brand header ─────────────────────────────────── */}
            <div
                style={{
                    height: 'var(--topbar-h)',
                    borderBottom: '1px solid var(--border)',
                    padding: isCollapsed ? '0' : '0 var(--sp-4)',
                }}
                className="flex items-center shrink-0"
            >
                {isCollapsed ? (
                    /* Collapsed: initials badge, centered */
                    <div
                        className="mx-auto flex items-center justify-center rounded-lg font-black text-xs"
                        style={{
                            width: 32, height: 32,
                            backgroundColor: 'var(--accent-dim)',
                            color: 'var(--accent)',
                            border: '1px solid color-mix(in oklch, var(--accent) 25%, transparent)',
                        }}
                    >
                        {(config.business_name || 'CB').substring(0, 2).toUpperCase()}
                    </div>
                ) : (
                    <span
                        className="font-semibold tracking-tight truncate text-sm"
                        style={{ color: 'var(--fg-primary)' }}
                    >
                        {config.business_name || 'CarBlock CR'}
                    </span>
                )}
            </div>

            {/* ── Navigation ───────────────────────────────────── */}
            <nav
                className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar"
                style={{ padding: 'var(--sp-4) var(--sp-2)' }}
                aria-label="Main navigation"
            >
                <ul className="space-y-0.5" role="list">
                    {NAV_ITEMS.map(item => {
                        const label = t(`sidebar.${item.key}`);
                        /* Settings is "active" for all /settings/* routes */
                        const isActive = item.key === 'settings'
                            ? location.pathname.startsWith('/dashboard/settings')
                            : undefined;

                        return (
                            <li key={item.key}>
                                <NavLink
                                    to={item.href}
                                    end={item.end}
                                    aria-label={isCollapsed ? label : undefined}
                                    title={isCollapsed ? label : undefined}
                                    className={({ isActive: routerActive }) =>
                                        cn(
                                            'flex items-center gap-3 rounded-lg transition-colors w-full',
                                            'focus-visible:outline-2 focus-visible:outline-offset-2',
                                            isCollapsed ? 'justify-center' : 'justify-start',
                                            (isActive ?? routerActive)
                                                ? 'bg-[var(--accent-dim)] text-[var(--accent)]'
                                                : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:bg-[var(--surface-2)]'
                                        )
                                    }
                                    style={{
                                        padding: isCollapsed ? '10px' : '10px var(--sp-3)',
                                    }}
                                >
                                    {({ isActive: routerActive }) => (
                                        <>
                                            <item.icon
                                                size={17}
                                                strokeWidth={1.75}
                                                style={{
                                                    color: (isActive ?? routerActive)
                                                        ? 'var(--accent)'
                                                        : 'inherit',
                                                    flexShrink: 0,
                                                }}
                                            />
                                            {!isCollapsed && (
                                                <span
                                                    className="text-[11px] font-bold uppercase tracking-[0.1em] truncate"
                                                    style={{ color: 'inherit' }}
                                                >
                                                    {label}
                                                </span>
                                            )}
                                            {/* Active indicator dot */}
                                            {!isCollapsed && (isActive ?? routerActive) && (
                                                <span
                                                    className="ml-auto w-1.5 h-1.5 rounded-full shrink-0"
                                                    style={{ backgroundColor: 'var(--accent)' }}
                                                />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* ── Footer — version + status, pinned to bottom ─── */}
            <div
                style={{
                    borderTop: '1px solid var(--border)',
                    padding: isCollapsed ? 'var(--sp-4) 0' : 'var(--sp-4)',
                }}
                className={cn(
                    'shrink-0',
                    isCollapsed ? 'flex justify-center' : ''
                )}
            >
                {isCollapsed ? (
                    /* Collapsed: just the status dot */
                    <span
                        className="block w-2 h-2 rounded-full"
                        style={{ backgroundColor: 'var(--status-ok)' }}
                        title="System nominal"
                    />
                ) : (
                    <div className="space-y-2">
                        {/* Brand line */}
                        <div className="flex items-center gap-2">
                            <span
                                className="text-[10px] font-black uppercase tracking-[0.12em] truncate"
                                style={{ color: 'var(--fg-primary)' }}
                            >
                                CarBlock OS
                            </span>
                            <span
                                className="font-mono text-[9px] truncate"
                                style={{ color: 'var(--fg-disabled)' }}
                            >
                                v1.0
                            </span>
                        </div>

                        {/* Status row */}
                        <div
                            className="flex items-center gap-2 rounded-md px-2 py-1.5"
                            style={{
                                backgroundColor: 'color-mix(in oklch, var(--status-ok) 8%, transparent)',
                                border: '1px solid color-mix(in oklch, var(--status-ok) 18%, transparent)',
                            }}
                        >
                            <span
                                className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse"
                                style={{ backgroundColor: 'var(--status-ok)' }}
                            />
                            <span
                                className="text-[9px] font-bold uppercase tracking-widest"
                                style={{ color: 'color-mix(in oklch, var(--status-ok) 70%, var(--fg-primary))' }}
                            >
                                Nominal
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
