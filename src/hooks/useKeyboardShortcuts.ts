import { useEffect } from 'react';
import { useEditorStore } from '../state/editor-store';

export const useKeyboardShortcuts = () => {
    const togglePlay = useEditorStore(state => state.togglePlay);
    const rawLottieData = useEditorStore(state => state.rawLottieData);
    const undo = useEditorStore(state => state.undo);
    const redo = useEditorStore(state => state.redo);

    // Phase 5: Canvas Interaction Keyboard Listeners
    const selectedAssetId = useEditorStore(state => state.selectedAssetId);
    const setTransformDiff = useEditorStore(state => state.setTransformDiff);
    const pushUndo = useEditorStore(state => state.pushUndo);
    const toggleDeleteAsset = useEditorStore(state => state.toggleDeleteAsset);
    const setSelectedAssetId = useEditorStore(state => state.setSelectedAssetId);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't trigger if user is typing in an input/textarea
            if (
                document.activeElement?.tagName === 'INPUT' ||
                document.activeElement?.tagName === 'TEXTAREA' ||
                (document.activeElement as HTMLElement)?.isContentEditable
            ) {
                return;
            }

            if (e.code === 'Space') {
                e.preventDefault();
                if (rawLottieData) {
                    togglePlay();
                }
                return;
            }

            // Undo / Redo (Cmd/Ctrl + Z, Cmd/Ctrl + Shift + Z)
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    redo();
                } else {
                    undo();
                }
                return;
            }
            // Phase 5: Canvas Nudging and Management
            if (selectedAssetId) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    setSelectedAssetId(null);
                    return;
                }

                if (e.key === 'Backspace' || e.key === 'Delete') {
                    e.preventDefault();
                    toggleDeleteAsset(selectedAssetId);
                    setSelectedAssetId(null);
                    return;
                }
                // Nudge logic
                const nudgeAmount = e.shiftKey ? 10 : 1;
                let dx = 0;
                let dy = 0;

                if (e.key === 'ArrowUp') dy = -nudgeAmount;
                if (e.key === 'ArrowDown') dy = nudgeAmount;
                if (e.key === 'ArrowLeft') dx = -nudgeAmount;
                if (e.key === 'ArrowRight') dx = nudgeAmount;

                if (dx !== 0 || dy !== 0) {
                    e.preventDefault();

                    const state = useEditorStore.getState();
                    const currentTransform = state.transformDiffs[selectedAssetId] || {};
                    const currentDx = currentTransform.dx || 0;
                    const currentDy = currentTransform.dy || 0;

                    pushUndo();
                    setTransformDiff(selectedAssetId, {
                        dx: currentDx + dx,
                        dy: currentDy + dy
                    });
                    return;
                }
            }

            // Phase 6.1: Export Shortcuts
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
                e.preventDefault();
                useEditorStore.getState().setIsExportDialogOpen(true);
                return;
            }

            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                const state = useEditorStore.getState();
                if (!state.rawLottieData) return;

                if (e.shiftKey) {
                    state.setIsExportDialogOpen(true);
                } else {
                    if (state.filePath && window.electronAPI && typeof window.electronAPI.exportFile === 'function') {
                        import('../engine/exporter').then(({ buildExportData }) => {
                            const finalData = buildExportData(state.rawLottieData, state);
                            window.electronAPI!.exportFile({ content: JSON.stringify(finalData) });
                        });
                    } else {
                        state.setIsExportDialogOpen(true);
                    }
                }
                return;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePlay, rawLottieData, undo, redo, selectedAssetId, setTransformDiff, pushUndo, toggleDeleteAsset, setSelectedAssetId]);
};
