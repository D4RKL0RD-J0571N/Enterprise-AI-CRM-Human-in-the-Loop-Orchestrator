import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    BarChart3,
    Settings,
    ChevronDown,
    ChevronRight,
    Fingerprint,
    Palette,
    Brain,
    Zap,
    Database,
    Terminal,
    Globe,
    ShieldCheck,
    Key,
    ShieldAlert,
    History
} from 'lucide-react';
import { useBrandingContext } from '../../context/BrandingContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SidebarProps {
    isCollapsed: boolean;
}

export default function Sidebar({ isCollapsed }: SidebarProps) {
    const { t } = useTranslation();
    const { config } = useBrandingContext();
    
    const [expandedItems, setExpandedItems] = useState<string[]>(['settings']);

    const toggleExpand = (title: string) => {
        setExpandedItems(prev =>
            prev.includes(title)
                ? prev.filter(i => i !== title)
                : [...prev, title]
        );
    };

    const navItems = [
        { title: t('sidebar.dashboard'), href: '/dashboard', icon: LayoutDashboard, end: true },
        { title: t('sidebar.messages'), href: '/dashboard/chat', icon: MessageSquare },
        { title: t('sidebar.clients'), href: '/dashboard/clients', icon: Users },
        { title: t('sidebar.analytics'), href: '/dashboard/analytics', icon: BarChart3 },
        {
            title: t('sidebar.settings'),
            href: '/dashboard/settings',
            icon: Settings,
            subItems: [
                {
                    title: t('admin.sections.general'),
                    icon: Globe,
                    children: [
                        { title: t('admin.tabs.context') || "Identity", href: '/dashboard/settings/identity', icon: Fingerprint },
                        { title: t('admin.tabs.branding') || "Branding", href: '/dashboard/settings/branding', icon: Palette },
                    ]
                },
                {
                    title: t('admin.sections.intelligence'),
                    icon: Brain,
                    children: [
                        { title: t('admin.tabs.behavior') || "Behavior", href: '/dashboard/settings/behavior', icon: Zap },
                        { title: t('admin.tabs.advanced') || "Advanced", href: '/dashboard/settings/advanced', icon: Terminal },
                        { title: t('admin.tabs.datasets') || "Datasets", href: '/dashboard/settings/datasets', icon: Database },
                        { title: t('admin.tabs.sandbox') || "Sandbox", href: '/dashboard/settings/sandbox', icon: Terminal },
                    ]
                },
                {
                    title: t('common.integrations'),
                    icon: ShieldCheck,
                    children: [
                        { title: t('admin.sections.data_integration') || "Channels", href: '/dashboard/settings/channels', icon: MessageSquare },
                    ]
                },
                {
                    title: t('admin.sections.system'),
                    icon: ShieldAlert,
                    children: [
                        { title: t('admin.tabs.audit') || "Audit Logs", href: '/dashboard/settings/audit', icon: History },
                        { title: t('admin.tabs.secrets') || "Secrets", href: '/dashboard/settings/secrets', icon: Key },
                        { title: t('admin.tabs.license') || "Licensing", href: '/dashboard/settings/license', icon: ShieldCheck },
                        { title: t('admin.tabs.snapshots') || "Snapshots", href: '/dashboard/settings/snapshots', icon: Database },
                    ]
                }
            ]
        },
    ];

    return (
        <aside
            className={cn(
                "border-r border-border bg-card flex flex-col h-full transition-[width] duration-300 z-50",
                isCollapsed ? "w-[72px]" : "w-72"
            )}
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
            {/* ── Brand Header ── */}
            <div className={cn(
                "h-16 flex items-center border-b border-border shrink-0",
                isCollapsed ? "justify-center px-0" : "px-6"
            )}>
                {config.logo_url ? (
                    <img
                        src={config.logo_url}
                        alt={config.business_name || 'Logo'}
                        className={cn(
                            "object-contain transition-all duration-200",
                            isCollapsed ? "h-6 w-6" : "h-8 max-w-[150px]"
                        )}
                    />
                ) : (
                    !isCollapsed && (
                        <span className="text-lg font-bold tracking-tight text-foreground truncate">
                            {config.business_name || 'CarBlock AI'}
                        </span>
                    )
                )}
            </div>

            {/* ── Navigation ── */}
            <nav className="flex-1 py-8 px-3 space-y-1 overflow-y-auto overflow-x-hidden custom-scrollbar relative">
                {/* Subtle section divider lines could go here if needed, but let's keep it clean */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent opacity-30" />
                
                {navItems.map((item) => (
                    <div key={item.title} className="space-y-1">
                        {item.href && !item.subItems ? (
                            <NavLink
                                to={item.href}
                                end={item.end}
                                className="block"
                            >
                                {({ isActive }) => (
                                    <Button
                                        variant="ghost"
                                        size={isCollapsed ? "icon" : "default"}
                                        className={cn(
                                            "w-full relative group transition-all duration-300",
                                            isCollapsed ? "h-12 w-12 mx-auto mb-2" : "justify-start px-4 h-12 rounded-xl mb-1",
                                            isActive
                                                ? "bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/5"
                                                : "text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.03]"
                                        )}
                                        title={isCollapsed ? item.title : undefined}
                                    >
                                        <item.icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform duration-300 group-hover:scale-110", !isCollapsed && "mr-3", isActive ? "text-primary" : "opacity-70")} />
                                        {!isCollapsed && (
                                            <span className="font-black tracking-tight truncate text-[10px] uppercase tracking-[0.1em]">
                                                {item.title}
                                            </span>
                                        )}
                                        {isActive && !isCollapsed && <div className="absolute right-3 w-1 h-1 rounded-full bg-primary animate-pulse" />}
                                    </Button>
                                )}
                            </NavLink>
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    size={isCollapsed ? "icon" : "default"}
                                    onClick={() => !isCollapsed && toggleExpand(item.title)}
                                    className={cn(
                                        "w-full relative group transition-all duration-300",
                                        isCollapsed ? "h-12 w-12 mx-auto mb-2" : "justify-start px-4 h-12 rounded-xl mb-1",
                                        "text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.03]",
                                        expandedItems.includes(item.title) && !isCollapsed && "text-foreground bg-white/[0.02]"
                                    )}
                                    title={isCollapsed ? item.title : undefined}
                                >
                                    <item.icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform duration-300 group-hover:scale-110", !isCollapsed && "mr-3", expandedItems.includes(item.title) ? "text-primary" : "opacity-70")} />
                                    {!isCollapsed && (
                                        <>
                                            <span className="font-black tracking-tight truncate text-[10px] uppercase tracking-[0.1em] flex-1 text-left">
                                                {item.title}
                                            </span>
                                            {expandedItems.includes(item.title) ? <ChevronDown className="w-3 h-3 ml-2 opacity-50" /> : <ChevronRight className="w-3 h-3 ml-2 opacity-30" />}
                                        </>
                                    )}
                                </Button>

                                {!isCollapsed && expandedItems.includes(item.title) && item.subItems && (
                                    <div className="ml-4 pl-4 border-l border-white/5 space-y-4 mt-3 mb-6 animate-in slide-in-from-left-2 duration-300">
                                        {item.subItems.map((subItem) => (
                                            <div key={subItem.title} className="space-y-3">
                                                <div className="flex items-center gap-2 px-2 text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.2em] select-none">
                                                    {subItem.title}
                                                </div>
                                                <div className="space-y-1">
                                                    {subItem.children?.map((child) => (
                                                        <NavLink
                                                            key={child.href}
                                                            to={child.href}
                                                        >
                                                            {({ isActive }) => (
                                                                <div className={cn(
                                                                    "flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-bold transition-all group/child",
                                                                    isActive
                                                                        ? "bg-primary/10 text-primary border border-primary/20 shadow-md shadow-primary/5"
                                                                        : "text-muted-foreground/60 hover:bg-white/[0.03] hover:text-foreground"
                                                                )}>
                                                                    <div className="flex items-center gap-3">
                                                                        {child.icon && <child.icon className={cn("w-3.5 h-3.5 transition-transform duration-300 group-hover/child:scale-110", isActive ? "text-primary" : "opacity-40")} />}
                                                                        <span className="truncate tracking-tight">{child.title}</span>
                                                                    </div>
                                                                    {isActive && <div className="w-1 h-1 rounded-full bg-primary" />}
                                                                </div>
                                                            )}
                                                        </NavLink>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ))}
            </nav>

            {/* ── Footer: Technical Versioning (Blueprint Style) ── */}
            <div className={cn(
                "px-6 py-6 border-t border-white/5 bg-[#08080c] relative overflow-hidden group/footer",
                isCollapsed && "flex justify-center px-0"
            )}>
                {/* Subtle blueprint line accent */}
                <div className="absolute top-0 left-0 w-1/2 h-px bg-primary/20 group-hover/footer:w-full transition-all duration-700" />
                
                {isCollapsed ? (
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/5 transition-transform hover:scale-110">
                        <span className="text-primary text-xs font-black">CB</span>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20 shadow-inner transition-transform group-hover/footer:rotate-12">
                                <span className="text-primary text-[10px] font-black">CB</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] text-foreground font-black uppercase tracking-[0.1em]">
                                    CarBlock OS
                                </span>
                                <span className="text-[9px] text-muted-foreground/40 font-mono font-bold uppercase tracking-widest">
                                    Release 1.0.4-STABLE
                                </span>
                            </div>
                        </div>
                        
                        {/* Status Indicator */}
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500/70">System Nominal</span>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
