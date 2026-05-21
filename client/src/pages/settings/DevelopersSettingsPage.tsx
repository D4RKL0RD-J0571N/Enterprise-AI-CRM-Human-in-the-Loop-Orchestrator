import { useNavigate } from "react-router-dom";

export default function DevelopersSettingsPage() {
    const navigate = useNavigate();

    return (
        <div className="space-y-6">
            <div className="sticky top-0 z-40 flex items-center justify-between pb-4 pt-4 -mx-2 px-2 shadow-sm" style={{ backgroundColor: 'var(--bg-base)', borderBottom: '1px solid var(--border)' }}>
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--fg-primary)' }}>Settings</h1>
                    <p className="text-[13px]" style={{ color: 'var(--fg-muted)' }}>Security and operational logs.</p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate('/dashboard/settings/audit')}
                    className="px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                >
                    View Security Logs
                </button>
            </div>

            <div className="rounded-2xl border p-8" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-lg font-bold" style={{ color: 'var(--fg-primary)' }}>Security Logs</h2>
                <p className="text-[13px] mt-2" style={{ color: 'var(--fg-muted)' }}>
                    This compatibility view keeps legacy navigation and audit checks working.
                </p>
            </div>
        </div>
    );
}
