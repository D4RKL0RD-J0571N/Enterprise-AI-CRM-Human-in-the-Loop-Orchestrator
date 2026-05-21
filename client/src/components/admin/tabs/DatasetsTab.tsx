import { useTranslation } from "react-i18next";
import { Database, Plus, Edit2, Trash2, Upload } from "lucide-react";
import type { AIDataset } from "../../../types/admin";

interface Props {
    datasets: AIDataset[];
    selectedDataset: AIDataset | null;
    setSelectedDataset: (ds: AIDataset | null) => void;
    newDataset: { name: string, data_type: string, content: string };
    setNewDataset: (ds: { name: string, data_type: string, content: string }) => void;
    handleCreateDataset: () => void;
    handleUpdateDataset: () => void;
    handleDeleteDataset: (id: number) => void;
    toggleDatasetActive: (id: number) => void;
    handleFileUpload: (file: File, name: string, type: string) => Promise<void>;
}

export const DatasetsTab = ({
    datasets,
    selectedDataset,
    setSelectedDataset,
    newDataset,
    setNewDataset,
    handleCreateDataset,
    handleUpdateDataset,
    handleDeleteDataset,
    toggleDatasetActive,
    handleFileUpload
}: Props) => {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300 h-full">
            {/* List */}
            <div className="md:col-span-1 space-y-4 overflow-y-auto max-h-[70vh] pr-2 custom-scrollbar">
                <button
                    onClick={() => setSelectedDataset(null)}
                    className="w-full p-6 rounded-[1.5rem] border-2 border-dashed transition-all flex flex-col items-center gap-3 group outline-none"
                    style={{ 
                        backgroundColor: !selectedDataset ? 'color-mix(in oklch, var(--accent) 10%, transparent)' : 'transparent',
                        borderColor: !selectedDataset ? 'var(--accent)' : 'var(--border)'
                    }}
                >
                    <div className="p-3 rounded-2xl group-hover:scale-110 transition-transform" style={{ backgroundColor: 'color-mix(in oklch, var(--accent) 20%, transparent)' }}>
                        <Plus size={24} style={{ color: 'var(--accent)' }} />
                    </div>
                    <span className="font-bold text-[13px]" style={{ color: 'var(--fg-muted)' }}>{t('admin.sections.new_dataset', 'New Dataset')}</span>
                </button>

                {datasets.map((ds) => (
                    <div
                        key={ds.id}
                        onClick={() => setSelectedDataset(ds)}
                        className="w-full p-5 rounded-[1.5rem] border transition-all cursor-pointer group relative shadow-sm hover:scale-[1.02]"
                        style={{ 
                            backgroundColor: 'var(--surface)', 
                            borderColor: selectedDataset?.id === ds.id ? 'var(--accent)' : 'var(--border)',
                            boxShadow: selectedDataset?.id === ds.id ? '0 0 0 2px var(--accent)' : 'none'
                        }}
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-2xl" style={{ backgroundColor: ds.is_active ? 'color-mix(in oklch, var(--emerald) 20%, transparent)' : 'var(--surface-2)' }}>
                                <Database size={20} style={{ color: ds.is_active ? 'var(--emerald)' : 'var(--fg-muted)' }} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-[14px] truncate" style={{ color: 'var(--fg-primary)' }}>{ds.name}</h4>
                                <p className="text-[9px] uppercase tracking-widest mt-1 font-bold" style={{ color: 'var(--fg-muted)' }}>{ds.data_type}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <div
                                    onClick={(e) => { e.stopPropagation(); toggleDatasetActive(ds.id); }}
                                    className="w-10 h-5 rounded-full transition-colors relative"
                                    style={{ backgroundColor: ds.is_active ? 'var(--accent)' : 'var(--border)' }}
                                >
                                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ds.is_active ? 'right-1' : 'left-1'}`} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Editor */}
            <div className="md:col-span-2 p-8 rounded-[2rem] border shadow-2xl flex flex-col" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex justify-between items-center border-b pb-6 mb-6" style={{ borderColor: 'var(--border)' }}>
                    <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: 'var(--fg-primary)' }}>
                        <Edit2 size={24} style={{ color: 'var(--accent)' }} /> {selectedDataset ? t('admin.sections.edit_dataset', 'Edit Dataset') : t('admin.sections.new_dataset', 'New Dataset')}
                    </h2>
                    <div className="flex gap-2">
                        {!selectedDataset && (
                            <label className="flex items-center gap-2 p-3 rounded-xl transition-all cursor-pointer font-bold text-[12px]" style={{ color: 'var(--accent)' }}>
                                <Upload size={20} />
                                {t('admin.actions.upload_file', 'Upload File')}
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".csv,.json"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const type = file.name.endsWith('.csv') ? 'csv' : 'json';
                                            handleFileUpload(file, file.name.split('.')[0], type);
                                        }
                                    }}
                                />
                            </label>
                        )}
                        {selectedDataset && (
                            <button
                                onClick={() => handleDeleteDataset(selectedDataset.id)}
                                className="p-3 rounded-xl transition-all hover:bg-black/5"
                                style={{ color: 'var(--destructive)' }}
                            >
                                <Trash2 size={20} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="space-y-6 flex-1 flex flex-col">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.dataset_name', 'Dataset Name')}</label>
                            <input
                                type="text"
                                value={selectedDataset ? selectedDataset.name : newDataset.name}
                                onChange={(e) => selectedDataset ? setSelectedDataset({ ...selectedDataset, name: e.target.value }) : setNewDataset({ ...newDataset, name: e.target.value })}
                                className="w-full p-4 rounded-xl border outline-none transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                                placeholder={t('admin.fields.dataset_name_placeholder', 'e.g., Return Policy')}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.data_type', 'Data Type')}</label>
                            <select
                                value={selectedDataset ? selectedDataset.data_type : newDataset.data_type}
                                onChange={(e) => selectedDataset ? setSelectedDataset({ ...selectedDataset, data_type: e.target.value }) : setNewDataset({ ...newDataset, data_type: e.target.value })}
                                className="w-full p-4 rounded-xl border outline-none font-bold transition-all"
                                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                                onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                                onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <option value="text">{t('admin.data_types.text', 'Text Document')}</option>
                                <option value="json">{t('admin.data_types.json', 'JSON Structure')}</option>
                                <option value="csv">{t('admin.data_types.csv', 'CSV Table')}</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2 flex-1 flex flex-col">
                        <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>{t('admin.fields.dataset_content', 'Content')}</label>
                        <textarea
                            value={selectedDataset ? selectedDataset.content : newDataset.content}
                            onChange={(e) => selectedDataset ? setSelectedDataset({ ...selectedDataset, content: e.target.value }) : setNewDataset({ ...newDataset, content: e.target.value })}
                            className="flex-1 w-full p-6 rounded-xl border outline-none font-mono text-[13px] leading-relaxed resize-none h-64 shadow-inner transition-all"
                            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--fg-primary)' }}
                            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px var(--accent-ring)'}
                            onBlur={e => e.currentTarget.style.boxShadow = 'none'}
                            placeholder={t('admin.fields.grounding_placeholder', 'Paste content here...')}
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={selectedDataset ? handleUpdateDataset : handleCreateDataset}
                            className="w-full py-4 font-black rounded-xl shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 border-none outline-none"
                            style={{ backgroundColor: 'var(--accent)', color: 'var(--bg-base)' }}
                        >
                            <Database size={20} /> {selectedDataset ? t('admin.actions.save_changes', 'Save Changes') : t('admin.actions.create_dataset', 'Create Dataset')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
