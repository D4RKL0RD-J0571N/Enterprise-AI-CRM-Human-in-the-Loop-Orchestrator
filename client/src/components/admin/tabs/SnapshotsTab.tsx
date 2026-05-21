import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Archive, Lock, Unlock, Edit2, Trash2, RotateCcw } from "lucide-react";
import type { AIConfigSnapshot } from "../../../types/admin";

interface Props {
    snapshots: AIConfigSnapshot[];
    handleRollback: (id: number) => void;
    isRollingBack: boolean;
    onDelete?: (id: number) => void;
    onRename?: (id: number, name: string) => void;
    onToggleLock?: (id: number) => void;
}

export const SnapshotsTab = ({
    snapshots,
    handleRollback,
    isRollingBack,
    onDelete,
    onRename,
    onToggleLock
}: Props) => {
    const { t, i18n } = useTranslation();
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");

    const startEdit = (snapshot: AIConfigSnapshot) => {
        setEditingId(snapshot.id);
        setEditName(snapshot.version_name || snapshot.version_label || "");
    };

    const saveEdit = (id: number) => {
        if (onRename && editName.trim()) {
            onRename(id, editName.trim());
        }
        setEditingId(null);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-8 rounded-[2rem] border shadow-xl" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: 'var(--fg-primary)' }}>
                    <Archive size={24} style={{ color: 'var(--amber)' }} /> {t('admin.sections.config_history')}
                </h2>
                <p className="text-[13px] mt-2 mb-8" style={{ color: 'var(--fg-muted)' }}>
                    {t('admin.snapshots.desc')}
                </p>

                <div className="space-y-3">
                    {(snapshots || []).length === 0 && (
                        <div className="text-center py-20 border-2 border-dashed rounded-3xl" style={{ borderColor: 'var(--border)' }}>
                            <Archive size={48} className="mx-auto mb-4 opacity-30" style={{ color: 'var(--fg-muted)' }} />
                            <p className="font-bold" style={{ color: 'var(--fg-primary)' }}>{t('admin.snapshots.empty_title')}</p>
                            <p className="text-[11px] mt-2" style={{ color: 'var(--fg-muted)' }}>{t('admin.snapshots.empty_desc')}</p>
                        </div>
                    )}

                    {(snapshots || []).map((ss) => (
                        <div
                            key={ss.id}
                            className="flex items-center justify-between p-5 rounded-3xl border transition-all group"
                            style={{ 
                                backgroundColor: ss.is_locked ? 'color-mix(in oklch, var(--amber) 10%, transparent)' : 'var(--surface-2)',
                                borderColor: ss.is_locked ? 'color-mix(in oklch, var(--amber) 20%, transparent)' : 'var(--border)'
                            }}
                        >
                            <div className="flex items-center gap-4 flex-1">
                                <div className="p-3 rounded-2xl" style={{ backgroundColor: ss.is_locked ? 'color-mix(in oklch, var(--amber) 20%, transparent)' : 'color-mix(in oklch, var(--info) 20%, transparent)' }}>
                                    {ss.is_locked ? (
                                        <Lock size={20} style={{ color: 'var(--amber)' }} />
                                    ) : (
                                        <Archive size={20} style={{ color: 'var(--info)' }} />
                                    )}
                                </div>
                                <div className="flex-1">
                                    {editingId === ss.id ? (
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            onBlur={() => saveEdit(ss.id)}
                                            onKeyDown={(e) => e.key === "Enter" && saveEdit(ss.id)}
                                            className="w-full px-3 py-1 border-2 rounded-xl text-[13px] font-bold outline-none transition-all"
                                            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--info)', color: 'var(--fg-primary)' }}
                                            autoFocus
                                        />
                                    ) : (
                                        <p className="font-bold text-[13px] flex items-center gap-2" style={{ color: 'var(--fg-primary)' }}>
                                            {ss.version_name || ss.version_label}
                                            {ss.is_locked && (
                                                <span className="text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider" style={{ backgroundColor: 'color-mix(in oklch, var(--amber) 20%, transparent)', color: 'var(--amber)' }}>
                                                    {t('admin.snapshots.protected')}
                                                </span>
                                            )}
                                        </p>
                                    )}
                                    <p className="text-[10px] uppercase tracking-widest font-mono mt-1" style={{ color: 'var(--fg-muted)' }}>
                                        {new Date(ss.created_at).toLocaleString(i18n.language)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {onRename && (
                                    <button
                                        onClick={() => startEdit(ss)}
                                        className="p-2 rounded-xl transition-all opacity-40 hover:opacity-100 outline-none"
                                        title={t('admin.snapshots.rename_title')}
                                        style={{ backgroundColor: 'transparent' }}
                                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--info) 20%, transparent)'}
                                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Edit2 size={16} style={{ color: 'var(--info)' }} />
                                    </button>
                                )}

                                {onToggleLock && (
                                    <button
                                        onClick={() => onToggleLock(ss.id)}
                                        className="p-2 rounded-xl transition-all opacity-40 hover:opacity-100 outline-none"
                                        title={ss.is_locked ? t('admin.snapshots.unlock_title') : t('admin.snapshots.lock_title')}
                                        style={{ backgroundColor: 'transparent' }}
                                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--amber) 20%, transparent)'}
                                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        {ss.is_locked ? (
                                            <Unlock size={16} style={{ color: 'var(--amber)' }} />
                                        ) : (
                                            <Lock size={16} style={{ color: 'var(--fg-muted)' }} />
                                        )}
                                    </button>
                                )}

                                <button
                                    onClick={() => handleRollback(ss.id)}
                                    disabled={isRollingBack}
                                    className="px-4 py-2 font-bold text-[11px] rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-2 outline-none border"
                                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--info)' }}
                                    onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--info) 10%, transparent)'}
                                    onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--surface)'}
                                >
                                    <RotateCcw size={14} />
                                    {t('admin.fields.rollback')}
                                </button>

                                {onDelete && !ss.is_locked && (
                                    <button
                                        onClick={() => onDelete(ss.id)}
                                        className="p-2 rounded-xl transition-all opacity-40 hover:opacity-100 outline-none"
                                        title={t('admin.snapshots.delete_title')}
                                        style={{ backgroundColor: 'transparent' }}
                                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--destructive) 20%, transparent)'}
                                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <Trash2 size={16} style={{ color: 'var(--destructive)' }} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Professional Guidance Card */}
            <div className="p-6 rounded-[2rem] border" style={{ backgroundColor: 'color-mix(in oklch, var(--info) 10%, transparent)', borderColor: 'color-mix(in oklch, var(--info) 20%, transparent)' }}>
                <h3 className="text-[11px] font-black uppercase tracking-widest mb-3" style={{ color: 'var(--info)' }}>
                    💼 {t('admin.snapshots.guidance_title')}
                </h3>
                <ul className="space-y-2 text-[12px]" style={{ color: 'var(--fg-primary)' }}>
                    <li className="flex items-start gap-2">
                        <span className="font-black" style={{ color: 'var(--info)' }}>•</span>
                        <span>{t('admin.snapshots.guidance_lock')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="font-black" style={{ color: 'var(--info)' }}>•</span>
                        <span>{t('admin.snapshots.guidance_rename')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="font-black" style={{ color: 'var(--info)' }}>•</span>
                        <span>{t('admin.snapshots.guidance_rollback')}</span>
                    </li>
                </ul>
            </div>
        </div>
    );
};
