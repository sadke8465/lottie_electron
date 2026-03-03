import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import { SPRING_SNAPPY } from '../../design/animations';

export const GlobalSettings: React.FC = () => {
    const rawLottieData = useEditorStore(state => state.rawLottieData);
    const canvasWidth = useEditorStore(state => state.canvasWidth);
    const canvasHeight = useEditorStore(state => state.canvasHeight);
    const setCanvasDimensions = useEditorStore(state => state.setCanvasDimensions);
    const playbackSpeed = useEditorStore(state => state.playbackSpeed);
    const setPlaybackSpeed = useEditorStore(state => state.setPlaybackSpeed);

    if (!rawLottieData) return null;

    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value, 10);
        if (!isNaN(val) && val > 0) setCanvasDimensions(val, canvasHeight || rawLottieData.h);
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value, 10);
        if (!isNaN(val) && val > 0) setCanvasDimensions(canvasWidth || rawLottieData.w, val);
    };

    const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        if (!isNaN(val) && val >= 0.1) setPlaybackSpeed(val);
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={SPRING_SNAPPY}
                className="px-4 pb-4 shrink-0 overflow-hidden"
            >
                <div className="bg-surface-2 border border-border rounded-lg p-3 flex flex-col gap-3">

                    {/* Size Row */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-col w-1/2">
                            <label className="text-[10px] font-bold text-text-3 uppercase mb-1 tracking-wider">Width</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    className="w-full bg-surface border border-border rounded-md px-2 py-1.5 text-xs text-text-1 font-medium focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                                    value={canvasWidth || rawLottieData.w}
                                    onChange={handleWidthChange}
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-text-3 font-medium pointer-events-none">px</span>
                            </div>
                        </div>
                        <div className="flex flex-col w-1/2">
                            <label className="text-[10px] font-bold text-text-3 uppercase mb-1 tracking-wider">Height</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    className="w-full bg-surface border border-border rounded-md px-2 py-1.5 text-xs text-text-1 font-medium focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                                    value={canvasHeight || rawLottieData.h}
                                    onChange={handleHeightChange}
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-text-3 font-medium pointer-events-none">px</span>
                            </div>
                        </div>
                    </div>

                    {/* Speed Row */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-col w-full">
                            <label className="text-[10px] font-bold text-text-3 uppercase mb-1 tracking-wider">Playback Speed</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    className="w-full bg-surface border border-border rounded-md px-2 py-1.5 text-xs text-text-1 font-medium focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                                    value={playbackSpeed}
                                    onChange={handleSpeedChange}
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-text-3 font-medium pointer-events-none">x</span>
                            </div>
                        </div>
                    </div>

                </div>
            </motion.div>
        </AnimatePresence>
    );
};
