import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause } from '../../design/icons';
import { SPRING_BOUNCY } from '../../design/animations';
import { useEditorStore } from '../../state/editor-store';

const Timeline: React.FC = () => {
    const isPlaying = useEditorStore(state => state.isPlaying);
    const togglePlay = useEditorStore(state => state.togglePlay);
    const currentFrame = useEditorStore(state => state.currentFrame);
    const setFrame = useEditorStore(state => state.setFrame);
    const totalFrames = useEditorStore(state => state.totalFrames);
    const rawLottieData = useEditorStore(state => state.rawLottieData);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // If we're playing and user drags slider, we pause first to allow scrubbing
        if (isPlaying) {
            togglePlay();
        }
        setFrame(Number(e.target.value));
    };

    const isDisabled = !rawLottieData;

    return (
        <div className="h-12 border-t border-border bg-surface shrink-0 flex items-center px-4 gap-4 z-20">

            {/* Play/Pause Button */}
            <motion.button
                whileHover={isDisabled ? {} : { scale: 1.05 }}
                whileTap={isDisabled ? {} : { scale: 0.95 }}
                transition={SPRING_BOUNCY}
                onClick={togglePlay}
                disabled={isDisabled}
                className={`w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0 mx-1
          ${isDisabled
                        ? 'bg-surface-3 text-text-3'
                        : 'bg-accent text-white shadow-glow hover:bg-accent-hover'}`}
            >
                <AnimatePresence mode="wait" initial={false}>
                    {isPlaying ? (
                        <motion.div
                            key="pause"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }}
                            transition={{ duration: 0.15 }}
                        >
                            <Pause size={14} strokeWidth={2.5} fill="currentColor" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="play"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }}
                            transition={{ duration: 0.15 }}
                        >
                            <Play size={14} strokeWidth={2.5} fill="currentColor" className="ml-0.5" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Frame Counter (Current) */}
            <div className="text-text-3 text-xs font-semibold tabular-nums w-12 text-right">
                {Math.floor(currentFrame)}f
            </div>

            {/* Scrubber */}
            <div className="flex-1 relative flex items-center h-full">
                <input
                    type="range"
                    min="0"
                    max={totalFrames}
                    step="1"
                    value={currentFrame}
                    onChange={handleSliderChange}
                    disabled={isDisabled}
                    className="w-full absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                <div className="w-full h-1 bg-surface-3 rounded-full relative z-10 pointer-events-none overflow-hidden">
                    <div
                        className="absolute top-0 bottom-0 left-0 bg-accent transition-none"
                        style={{ width: `${(currentFrame / Math.max(1, totalFrames)) * 100}%` }}
                    />
                </div>
                <div
                    className="w-4 h-4 bg-white border-2 border-accent rounded-full absolute z-20 shadow-sm pointer-events-none transition-none"
                    style={{
                        left: `calc(${(currentFrame / Math.max(1, totalFrames)) * 100}% - 8px)`,
                        display: isDisabled ? 'none' : 'block'
                    }}
                />
            </div>

            {/* Frame Counter (Total) */}
            <div className="text-text-3 text-xs font-semibold tabular-nums w-12 text-left">
                {Math.floor(totalFrames)}f
            </div>

        </div>
    );
};

export default Timeline;
