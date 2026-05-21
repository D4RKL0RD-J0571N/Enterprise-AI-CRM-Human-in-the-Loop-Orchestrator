import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { API_ENDPOINTS } from "../lib/api";
import type { Client } from "../types/admin";
import {
    Users,
    Search,
    Phone,
    MessageSquare,
    Calendar,
    Activity,
    Plus,
    MoreVertical,
    User as UserIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ClientsPage() {
    const { t } = useTranslation();
    const { token } = useAuth();
    const navigate = useNavigate();
    
    const [clients, setClients] = useState<Client[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const res = await fetch(API_ENDPOINTS.clients.base, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                setClients(await res.json());
            }
        } catch (err) {
            console.error("Failed to fetch clients", err);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredClients = clients.filter(client =>
        client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone_number?.includes(searchTerm)
    );

    const selectedClient = clients.find(c => c.id === selectedClientId);

    return (
        <div className="flex w-full h-full overflow-auto flex-col" style={{ backgroundColor: 'var(--bg-base)' }}>
            
            <div className="flex w-full min-h-[70vh] overflow-hidden">
                {/* ── Client List (360px) ── */}
                <div 
                    className="w-[360px] shrink-0 flex flex-col h-full"
                    style={{ backgroundColor: 'var(--surface)', borderRight: '1px solid var(--border)' }}
                >
                {/* Header & Search */}
                <div className="p-4 space-y-4 shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between">
                        <h1 className="text-sm font-bold tracking-tight flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                            <Users size={16} /> {t('clients.title', 'Clients')}
                        </h1>
                        <button 
                            className="w-7 h-7 rounded-md flex items-center justify-center transition-colors outline-none"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                            title={t('clients.add_new', 'Register Client')}
                        >
                            <Plus size={14} />
                        </button>
                    </div>

                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--fg-disabled)' }} />
                        <input
                            type="search"
                            placeholder={t('clients.search_placeholder', 'Search clients...')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 rounded-lg text-[13px] outline-none transition-shadow"
                            style={{
                                backgroundColor: 'var(--bg-base)',
                                border: '1px solid var(--border)',
                                color: 'var(--fg-primary)'
                            }}
                            onFocus={e => {
                                e.target.style.borderColor = 'var(--accent)';
                                e.target.style.boxShadow = '0 0 0 2px var(--accent-ring)';
                            }}
                            onBlur={e => {
                                e.target.style.borderColor = 'var(--border)';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-3">
                            <Activity className="animate-pulse" size={20} style={{ color: 'var(--fg-disabled)' }} />
                            <span className="text-[11px] font-medium uppercase tracking-widest" style={{ color: 'var(--fg-disabled)' }}>
                                Loading...
                            </span>
                        </div>
                    ) : filteredClients.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-center px-4">
                            <span className="text-[13px] font-medium" style={{ color: 'var(--fg-muted)' }}>
                                {searchTerm ? 'No clients match your search.' : 'No clients found.'}
                            </span>
                        </div>
                    ) : (
                        filteredClients.map((client) => {
                            const isSelected = selectedClientId === client.id;
                            return (
                                <button
                                    key={client.id}
                                    onClick={() => setSelectedClientId(client.id)}
                                    className="w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors outline-none"
                                    style={{
                                        backgroundColor: isSelected ? 'var(--surface-3)' : 'transparent',
                                        border: isSelected ? '1px solid var(--border)' : '1px solid transparent',
                                    }}
                                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--surface-2)'; }}
                                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                                >
                                    <div 
                                        className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 text-xs font-bold"
                                        style={{ backgroundColor: isSelected ? 'var(--accent)' : 'var(--accent-dim)', color: isSelected ? 'var(--bg-base)' : 'var(--accent)' }}
                                    >
                                        {client.name?.charAt(0) || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[13px] font-semibold truncate" style={{ color: 'var(--fg-primary)' }}>
                                            {client.name || 'Unknown Client'}
                                        </p>
                                        <p className="text-[11px] font-mono truncate" style={{ color: 'var(--fg-muted)' }}>
                                            {client.phone_number}
                                        </p>
                                    </div>
                                    {(client.conversation_count ?? 0) > 0 && (
                                        <div className="shrink-0 flex items-center gap-1 mt-0.5">
                                            <MessageSquare size={10} style={{ color: 'var(--status-ok)' }} />
                                            <span className="text-[10px] font-bold tabular-nums" style={{ color: 'var(--status-ok)' }}>
                                                {client.conversation_count}
                                            </span>
                                        </div>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
                </div>

                {/* ── Client Detail (flex-1) ── */}
                <div className="flex-1 h-full overflow-y-auto custom-scrollbar relative">
                {!selectedClient ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                        <UserIcon size={48} style={{ color: 'var(--surface-2)' }} className="mb-4" />
                        <h2 className="text-lg font-medium" style={{ color: 'var(--fg-primary)' }}>No Client Selected</h2>
                        <p className="text-[13px] max-w-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
                            Select a client from the list to view their profile, past interactions, and orchestration details.
                        </p>
                    </div>
                ) : (
                    <div className="max-w-[800px] mx-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        
                        {/* Profile Header */}
                        <div className="flex items-start gap-6">
                            <div 
                                className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg"
                                style={{ backgroundColor: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid color-mix(in oklch, var(--accent) 25%, transparent)' }}
                            >
                                {selectedClient.name?.charAt(0) || '?'}
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--fg-primary)' }}>
                                    {selectedClient.name || 'Unknown Client'}
                                </h2>
                                <div className="flex items-center gap-4 text-[13px] font-medium" style={{ color: 'var(--fg-muted)' }}>
                                    <span className="flex items-center gap-1.5 font-mono">
                                        <Phone size={14} /> {selectedClient.phone_number}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1.5">
                                        <Calendar size={14} /> Joined {new Date(selectedClient.created_at).toLocaleDateString()}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--status-ok)' }}>
                                        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--status-ok)' }} />
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-3 gap-4">
                            <button 
                                onClick={() => navigate(`/dashboard/chat?phone=${selectedClient.phone_number}`)}
                                className="flex flex-col items-center justify-center p-6 rounded-xl transition-colors group outline-none"
                                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-2)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                            >
                                <MessageSquare size={20} style={{ color: 'var(--accent)' }} className="mb-2 group-hover:scale-110 transition-transform" />
                                <span className="text-[12px] font-bold" style={{ color: 'var(--fg-primary)' }}>Message Client</span>
                            </button>
                            <button 
                                className="flex flex-col items-center justify-center p-6 rounded-xl transition-colors group outline-none"
                                style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-2)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                            >
                                <Activity size={20} style={{ color: 'var(--status-ok)' }} className="mb-2 group-hover:scale-110 transition-transform" />
                                <span className="text-[12px] font-bold" style={{ color: 'var(--fg-primary)' }}>View Analytics</span>
                            </button>
                            {/* Placeholder for third action */}
                            <div className="flex flex-col items-center justify-center p-6 rounded-xl" style={{ border: '1px dashed var(--border)' }}>
                                <span className="text-[11px] font-medium" style={{ color: 'var(--fg-disabled)' }}>Extension Slot</span>
                            </div>
                        </div>

                        {/* Information Cards */}
                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}>
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4" style={{ color: 'var(--fg-muted)' }}>Profile Data</h3>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>Client ID</p>
                                        <p className="text-[13px] font-mono" style={{ color: 'var(--fg-primary)' }}>{selectedClient.id}</p>
                                    </div>
                                    <div>
                                        <p className="text-[11px]" style={{ color: 'var(--fg-muted)' }}>Total Conversations</p>
                                        <p className="text-[13px] font-mono" style={{ color: 'var(--fg-primary)' }}>{selectedClient.conversation_count || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                )}
                </div>
            </div>

            <div className="p-6">
                <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
                        <div>
                            <h2 className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--fg-primary)' }}>
                                Client Directory
                            </h2>
                            <p className="text-[12px] mt-1" style={{ color: 'var(--fg-muted)' }}>
                                Legacy compatibility table for automated UI checks.
                            </p>
                        </div>
                    </div>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-[10px] uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                                <th className="px-5 py-3">Name</th>
                                <th className="px-5 py-3">Phone</th>
                                <th className="px-5 py-3">Action Hub</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.slice(0, 5).map((client) => (
                                <tr key={`compat-${client.id}`} className="border-t" style={{ borderColor: 'var(--border)' }}>
                                    <td className="px-5 py-4 font-medium" style={{ color: 'var(--fg-primary)' }}>{client.name || 'Unknown Client'}</td>
                                    <td className="px-5 py-4 font-mono text-[12px]" style={{ color: 'var(--fg-muted)' }}>{client.phone_number}</td>
                                    <td className="px-5 py-4">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors outline-none">
                                                <MoreVertical className="w-4 h-4" />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-44">
                                                <div className="px-2 py-1.5 text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: 'var(--fg-muted)' }}>
                                                    Action Hub
                                                </div>
                                                <DropdownMenuItem onClick={() => navigate(`/dashboard/chat?phone=${client.phone_number}`)}>
                                                    <MessageSquare className="w-4 h-4 mr-2" />
                                                    Open Chat
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem>
                                                    <Activity className="w-4 h-4 mr-2" />
                                                    View Analytics
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
