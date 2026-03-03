import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import { getExportDiff, buildExportData } from '../../engine/exporter';
import { Download } from 'lucide-react';

export const ExportDialog: React.FC = () => {
    const isExportDialogOpen = useEditorStore(state => state.isExportDialogOpen);
    const setIsExportDialogOpen = useEditorStore(state => state.setIsExportDialogOpen);
    const rawLottieData = useEditorStore(state => state.rawLottieData);

    // We snapshot the export diffs when the dialog opens
    const [stats, setStats] = React.useState({
        colors: 0, images: 0, transforms: 0, removed: 0
    });

    React.useEffect(() => {
        if (isExportDialogOpen) {
            const diffs = getExportDiff(useEditorStore.getState());
            setStats({
                colors: diffs.colorChanges,
                images: diffs.imageChanges,
                transforms: diffs.transformChanges,
                removed: diffs.layersRemoved
            });
        }
    }, [isExportDialogOpen]);

    const totalChanges = stats.colors + stats.images + stats.transforms + stats.removed;

    const handleDownload = async () => {
        if (!rawLottieData) return;

        try {
            // Re-fetch latest state just before export
            const state = useEditorStore.getState();
            const finalData = buildExportData(rawLottieData, state);

            const jsonString = JSON.stringify(finalData);

            // Assuming window.electronAPI exists in preload.ts
            if (window.electronAPI?.exportFile) {
                const result = await window.electronAPI.exportFile({ content: jsonString }) as any;
                if (result.success) {
                    setIsExportDialogOpen(false);
                } else if (result.canceled) {
                    // User canceled the save dialog
                } else {
                    console.error("Export failed:", result.error);
                    alert("Failed to export file: " + result.error);
                }
            } else {
                // Fallback for browser testing
                const blob = new Blob([jsonString], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'exported_animation.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                setIsExportDialogOpen(false);
            }
        } catch (error) {
            console.error(error);
            alert("Error generating export payload.");
        }
    };

    return (
        <AnimatePresence>
            {isExportDialogOpen && (
                <>
                    {/* BACKDROP */}
                    <motion.div
                        className="fixed inset-0 bg-black/30 backdrop-blur-[8px] z-50 flex items-end justify-center pb-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'linear' }}
                        onClick={() => setIsExportDialogOpen(false)}
                    >
                        {/* DIALOG SHEET */}
                        <motion.div
                            className="w-full max-w-[420px] bg-surface rounded-t-xl rounded-b-xl overflow-hidden shadow-lg border border-border flex flex-col items-stretch"
                            initial={{ y: '100%' }}
                            animate={{ y: '0%' }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            onClick={(e) => e.stopPropagation()} // Prevent backdrop click
                        >
                            {/* Drag Handle Bar */}
                            <div className="w-full flex justify-center py-4">
                                <div className="w-9 h-1 bg-surface-3 rounded-full" />
                            </div>

                            <div className="px-6 pb-6">
                                {/* Title Area */}
                                <h2 className="text-xl font-bold text-text-1 mb-1">Export Summary</h2>
                                <p className="text-sm text-text-3 mb-6">
                                    {totalChanges === 0
                                        ? "No changes — identical to original"
                                        : `${totalChanges} change${totalChanges === 1 ? '' : 's'} will be baked in`}
                                </p>

                                {/* 2x2 Stats Grid */}
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    {/* Colors */}
                                    <div className="bg-surface-2 p-3.5 rounded-md flex flex-col">
                                        <span className={`text-xl font-bold ${stats.colors > 0 ? 'text-shape-bold' : 'text-text-3'}`}>
                                            {stats.colors > 0 ? stats.colors : '—'}
                                        </span>
                                        <span className="text-xs text-text-2 mt-1 font-medium">Colors Modified</span>
                                    </div>

                                    {/* Images */}
                                    <div className="bg-surface-2 p-3.5 rounded-md flex flex-col">
                                        <span className={`text-xl font-bold ${stats.images > 0 ? 'text-image-bold' : 'text-text-3'}`}>
                                            {stats.images > 0 ? stats.images : '—'}
                                        </span>
                                        <span className="text-xs text-text-2 mt-1 font-medium">Images Replaced</span>
                                    </div>

                                    {/* Transforms */}
                                    <div className="bg-surface-2 p-3.5 rounded-md flex flex-col">
                                        <span className={`text-xl font-bold ${stats.transforms > 0 ? 'text-accent' : 'text-text-3'}`}>
                                            {stats.transforms > 0 ? stats.transforms : '—'}
                                        </span>
                                        <span className="text-xs text-text-2 mt-1 font-medium">Transforms Changed</span>
                                    </div>

                                    {/* Removals */}
                                    <div className="bg-surface-2 p-3.5 rounded-md flex flex-col">
                                        <span className={`text-xl font-bold ${stats.removed > 0 ? 'text-error' : 'text-text-3'}`}>
                                            {stats.removed > 0 ? stats.removed : '—'}
                                        </span>
                                        <span className="text-xs text-text-2 mt-1 font-medium">Layers Removed</span>
                                    </div>
                                </div>

                                <p className="text-[11px] text-text-3 mb-6 text-center">
                                    Everything else passes through byte-identical to the original source.
                                </p>

                                {/* Action Buttons */}
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={handleDownload}
                                        className="w-full h-11 bg-accent hover:bg-accent-hover text-white rounded-full font-medium shadow-glow flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                                    >
                                        <Download size={16} />
                                        Download JSON
                                    </button>
                                    <button
                                        onClick={() => setIsExportDialogOpen(false)}
                                        className="w-full h-11 bg-transparent hover:bg-surface-2 text-text-2 rounded-full font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
