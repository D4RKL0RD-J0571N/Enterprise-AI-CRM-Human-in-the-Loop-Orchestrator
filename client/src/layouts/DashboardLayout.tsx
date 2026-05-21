import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/shell/Sidebar';
import TopBar from '../components/shell/TopBar';

/**
 * DashboardLayout — The ONE application shell.
 * Owns: sidebar, topbar, content outlet.
 * 
 * Law: No child route may render a second sidebar or topbar.
 * Settings sub-navigation lives inside SettingsDataLayout's <Outlet />,
 * as a secondary nav panel — not as a second global sidebar.
 */
export default function DashboardLayout() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div
            className="flex h-dvh w-screen overflow-hidden"
            style={{ backgroundColor: 'var(--bg-base)', color: 'var(--fg-primary)' }}
        >
            {/* Primary sidebar — always here, always one */}
            <Sidebar
                isCollapsed={isCollapsed}
                onCollapse={() => setIsCollapsed(c => !c)}
            />

            {/* Content column */}
            <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
                <TopBar onToggleSidebar={() => setIsCollapsed(c => !c)} />
                <main className="flex-1 overflow-hidden relative z-0">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
