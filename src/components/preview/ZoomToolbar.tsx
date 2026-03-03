import React from 'react';
import { useEditorStore } from '../../state/editor-store';
import { Plus, Minus } from '../../design/icons';

const ZoomToolbar: React.FC = () => {
    const zoomLevel = useEditorStore(state => state.zoomLevel);
    const setZoom = useEditorStore(state => state.setZoom);

    const handleZoomOut = () => setZoom(zoomLevel - 0.25);
    const handleZoomIn = () => setZoom(zoomLevel + 0.25);
    const handleResetZoom = () => setZoom(1);

    return (
        <div className="absolute top-4 right-4 bg-surface shadow-md rounded-full flex items-center h-9 px-1 z-50">
            <button
                onClick={handleZoomOut}
                className="w-7 h-7 flex items-center justify-center text-text-2 hover:bg-surface-2 hover:text-text-1 rounded-full transition-colors"
            >
                <Minus size={14} strokeWidth={2} />
            </button>

            <button
                onClick={handleResetZoom}
                className="px-2 text-xs font-semibold tabular-nums text-text-1 hover:text-accent transition-colors min-w-[50px] text-center"
            >
                {Math.round(zoomLevel * 100)}%
            </button>

            <button
                onClick={handleZoomIn}
                className="w-7 h-7 flex items-center justify-center text-text-2 hover:bg-surface-2 hover:text-text-1 rounded-full transition-colors"
            >
                <Plus size={14} strokeWidth={2} />
            </button>
        </div>
    );
};

export default ZoomToolbar;
