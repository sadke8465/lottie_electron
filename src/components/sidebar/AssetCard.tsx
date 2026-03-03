import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VisualAsset } from '../../engine/types';
import { useEditorStore } from '../../state/editor-store';
import { getVisibilityData } from '../../engine/visibility';
import { ChevronDown } from '../../design/icons';
import CategoryIcon from '../shared/CategoryIcon';
import VisibilityBar from './VisibilityBar';
import PillInput from '../shared/PillInput';
import ColorSwatch from '../shared/ColorSwatch';
import { SPRING_SNAPPY } from '../../design/animations';

interface AssetCardProps {
    asset: VisualAsset;
    currentFrame: number;
}

const EMPTY_OBJ: Record<string, string> = {};

const AssetCard: React.FC<AssetCardProps> = React.memo(({ asset, currentFrame }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    // ─── PERF: Only subscribe to the slices we actually need ───
    const totalFrames = useEditorStore(state => state.totalFrames);
    const setFrame = useEditorStore(state => state.setFrame);
    const setHoveredAssetId = useEditorStore(state => state.setHoveredAssetId);

    const selectedAssetId = useEditorStore(state => state.selectedAssetId);
    const setSelectedAssetId = useEditorStore(state => state.setSelectedAssetId);
    const togglePlay = useEditorStore(state => state.togglePlay);
    const isPlaying = useEditorStore(state => state.isPlaying);

    // Live State — only subscribe to this asset's specific diffs
    const transformDiff = useEditorStore(state => state.transformDiffs[asset.id]);
    const setTransformDiff = useEditorStore(state => state.setTransformDiff);
    const setTokenDiff = useEditorStore(state => state.setTokenDiff);
    // Only subscribe tokenDiffs if card is expanded and has colors
    const tokenDiffs = useEditorStore(state => isExpanded && asset.colors?.length ? state.tokenDiffs : EMPTY_OBJ);

    const isSelected = selectedAssetId === asset.id;
    const visibility = getVisibilityData(asset);
    const isVisibleNow = visibility.isVisibleAtFrame(currentFrame);

    // Are there ANY edits to this specific asset?
    const hasTransformEdits = !!transformDiff;
    const hasColorEdits = isExpanded ? asset.colors?.some(c => tokenDiffs[c.path] !== undefined) : false;
    const isModified = hasTransformEdits || hasColorEdits;

    const currentTransform = {
        ...asset.transform,
        ...(transformDiff || {})
    };

    const handleHeaderClick = () => {
        setIsExpanded(!isExpanded);
        setSelectedAssetId(asset.id);

        if (!isVisibleNow) {
            setFrame(Math.max(0, asset.frameIn)); // Scrub to the frame where it exists
            if (isPlaying) togglePlay(); // Pause to let user edit it
        }
    };

    return (
        <motion.div
            id={`asset-card-${asset.id}`}
            initial={false}
            animate={{
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                y: isSelected ? -1 : 0,
                boxShadow: isSelected
                    ? '0 0 0 3px rgba(10, 132, 255, 0.12)'
                    : '0 1px 2px rgba(0,0,0,0.02)'
            }}
            transition={{ duration: 0.2 }}
            className={`flex flex-col bg-surface border rounded-md overflow-hidden relative transition-colors ${isSelected ? 'z-10 border-2' : 'border'}`}
            onMouseEnter={() => setHoveredAssetId(asset.id)}
            onMouseLeave={() => setHoveredAssetId(null)}
        >
            {/* Modified Dot */}
            <AnimatePresence>
                {isModified && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent z-20"
                    />
                )}
            </AnimatePresence>

            {/* Header (Collapsed Always Visible) */}
            <div
                className="flex flex-col p-2 cursor-pointer hover:bg-surface-2 transition-colors select-none"
                onClick={handleHeaderClick}
            >
                <div className="flex items-center gap-3">
                    <CategoryIcon type={asset.type} size={32} />

                    <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-sm font-semibold text-text-1 truncate pr-2">
                            {asset.name}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] uppercase font-bold text-text-3 tracking-wider">
                                {asset.type}
                            </span>
                            {!asset.alwaysVisible && (
                                <>
                                    <span className="text-[10px] text-text-3/40">•</span>
                                    <span className="text-[10px] font-medium text-text-3">
                                        {Math.floor(asset.frameOut - asset.frameIn)} frames
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={SPRING_SNAPPY}
                        className="p-1 text-text-3"
                    >
                        <ChevronDown size={16} strokeWidth={2} />
                    </motion.div>
                </div>

                {/* Timeline Bar attached to bottom of header */}
                <div className="mt-2 opacity-80">
                    <VisibilityBar
                        frameIn={asset.frameIn}
                        frameOut={asset.frameOut}
                        totalFrames={totalFrames}
                        currentFrame={currentFrame}
                        alwaysVisible={asset.alwaysVisible}
                        colorType={asset.type === 'text' ? 'shape' : asset.type}
                    />
                </div>
            </div>

            {/* Expanded Editor Section */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="overflow-hidden bg-surface-2 border-t border-border"
                    >
                        <div className="p-3 flex flex-col gap-3">

                            {/* Transform Grid */}
                            <div className="grid grid-cols-2 gap-2">
                                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>
                                    <PillInput
                                        label="X"
                                        value={currentTransform.dx.toFixed(1)}
                                        onChange={(val) => setTransformDiff(asset.id, { dx: val })}
                                        step={1}
                                    />
                                </motion.div>
                                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 }}>
                                    <PillInput
                                        label="Y"
                                        value={currentTransform.dy.toFixed(1)}
                                        onChange={(val) => setTransformDiff(asset.id, { dy: val })}
                                        step={1}
                                    />
                                </motion.div>
                                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.11 }}>
                                    <PillInput
                                        label="W"
                                        value={currentTransform.sx.toFixed(1)}
                                        onChange={(val) => setTransformDiff(asset.id, { sx: val })}
                                        step={1}
                                    />
                                </motion.div>
                                <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.14 }}>
                                    <PillInput
                                        label="H"
                                        value={currentTransform.sy.toFixed(1)}
                                        onChange={(val) => setTransformDiff(asset.id, { sy: val })}
                                        step={1}
                                    />
                                </motion.div>
                            </div>

                            {/* Opacity Pill Row */}
                            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.17 }}>
                                <PillInput
                                    label="OPACITY"
                                    value={Math.round(currentTransform.opacity)}
                                    onChange={(val) => setTransformDiff(asset.id, { opacity: Math.max(0, Math.min(100, val)) })}
                                    min={0}
                                    max={100}
                                    step={1}
                                />
                            </motion.div>

                            {/* Inline Colors (if shape) */}
                            {asset.colors && asset.colors.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                                    className="flex items-center justify-between mt-1 pt-3 border-t border-border/50"
                                >
                                    <span className="text-[10px] font-bold text-text-3 uppercase tracking-wider">
                                        Fills
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        {asset.colors.slice(0, 5).map((color, idx) => (
                                            <ColorSwatch
                                                key={color.path + idx}
                                                color={tokenDiffs[color.path] || color.value}
                                                size={16}
                                                onChange={(hex) => setTokenDiff(color.path, hex)}
                                            />
                                        ))}
                                        {asset.colors.length > 5 && (
                                            <span className="text-[10px] font-bold text-text-3 ml-1 bg-black/5 px-1.5 py-0.5 rounded">
                                                +{asset.colors.length - 5}
                                            </span>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </motion.div>
    );
});

AssetCard.displayName = 'AssetCard';

export default AssetCard;
