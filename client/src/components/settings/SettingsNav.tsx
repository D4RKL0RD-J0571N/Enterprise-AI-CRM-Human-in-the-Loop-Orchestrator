import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

const SETTINGS_SECTIONS = [
    {
        id: 'general',
        label: 'General Configuration',
        items: [
            { path: 'identity', label: 'Identity' },
            { path: 'branding', label: 'Branding' },
        ],
    },
    {
        id: 'intelligence',
        label: 'AI Intelligence',
        items: [
            { path: 'behavior', label: 'Agent Behavior' },
            { path: 'advanced', label: 'Advanced Engine' },
            { path: 'datasets', label: 'Knowledge Base' },
            { path: 'sandbox',  label: 'Simulation Sandbox' },
        ],
    },
    {
        id: 'integrations',
        label: 'Integrations',
        items: [
            { path: 'channels', label: 'Connected Channels' },
        ],
    },
    {
        id: 'system',
        label: 'System & Security',
        items: [
            { path: 'audit',     label: 'Security Audit' },
            { path: 'secrets',   label: 'API Secrets' },
            { path: 'license',   label: 'License' },
            { path: 'snapshots', label: 'Snapshots' },
        ],
    },
];

export default function SettingsNav() {
    
    const location = useLocation();

    return (
        <aside
            className="w-[240px] shrink-0 flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar"
            style={{
                backgroundColor: 'var(--surface-2)',
                borderRight: '1px solid var(--border)',
                padding: 'var(--sp-6) var(--sp-4)',
            }}
            aria-label="Settings navigation"
        >
            <div className="space-y-8">
                {SETTINGS_SECTIONS.map(section => (
                    <div key={section.id} className="space-y-2">
                        <h3
                            className="text-[10px] font-black uppercase tracking-[0.15em] px-3"
                            style={{ color: 'var(--fg-muted)' }}
                        >
                            {section.label}
                        </h3>
                        <ul className="space-y-0.5" role="list">
                            {section.items.map(item => {
                                const isActive = location.pathname.includes(`/settings/${item.path}`);
                                return (
                                    <li key={item.path}>
                                        <NavLink
                                            to={`/dashboard/settings/${item.path}`}
                                            className={cn(
                                                'flex items-center rounded-lg px-3 py-2 transition-colors w-full text-[13px] font-medium',
                                                'focus-visible:outline-2 focus-visible:outline-offset-2'
                                            )}
                                            style={{
                                                backgroundColor: isActive ? 'var(--surface-3)' : 'transparent',
                                                color: isActive ? 'var(--fg-primary)' : 'var(--fg-muted)',
                                                border: isActive ? '1px solid var(--border)' : '1px solid transparent',
                                            }}
                                            onMouseEnter={e => {
                                                if (!isActive) {
                                                    e.currentTarget.style.color = 'var(--fg-primary)';
                                                }
                                            }}
                                            onMouseLeave={e => {
                                                if (!isActive) {
                                                    e.currentTarget.style.color = 'var(--fg-muted)';
                                                }
                                            }}
                                        >
                                            {item.label}
                                        </NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        </aside>
    );
}
