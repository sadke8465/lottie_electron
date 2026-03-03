import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ColorGroup } from '../../engine/types';
import { useEditorStore } from '../../state/editor-store';
import ColorSwatch from '../shared/ColorSwatch';
import { ChevronDown } from '../../design/icons';

interface ColorTokenCardProps {
    group: ColorGroup;
}

const ColorTokenCard: React.FC<ColorTokenCardProps> = React.memo(({ group }) => {
    const [isHovering, setIsHovering] = useState(false);
    const [isSplit, setIsSplit] = useState(false);

    const setTokenDiff = useEditorStore(state => state.setTokenDiff);
    const setHoveredColorHex = useEditorStore(state => state.setHoveredColorHex);
    // Grab diffs to show active overrides if needed
    const tokenDiffs = useEditorStore(state => state.tokenDiffs);

    const handleBatchColorChange = (newHex: string) => {
        // Apply the same color uniformly across all tokens in this group
        group.tokens.forEach(token => {
            setTokenDiff(token.path, newHex);
        });
    };

    const handleSingleColorChange = (path: string, newHex: string) => {
        setTokenDiff(path, newHex);
    };

    const handleMouseEnter = () => {
        setIsHovering(true);
        setHoveredColorHex(group.hex);
    };

    const handleMouseLeave = () => {
        setIsHovering(false);
        setHoveredColorHex(null);
    };

    // Card presentation
    // In Lottie, many nested shapes might just be named "Shape 1" inside a group, so we list "Group Name" primarily 
    const isMultiple = group.count > 1;
    let assetPreviewText = group.assetNames[0] || 'Asset';
    if (group.assetNames.length > 1) {
        assetPreviewText += `, ${group.assetNames[1]}`;
    }
    if (group.assetNames.length > 2) {
        assetPreviewText += ` +${group.assetNames.length - 2}`;
    }

    // Determine current effective color of the group root. 
    // If the user changed the first token, we show that (technically groups can diverge when split, so we rely on token[0])
    const rootEffectiveColor = tokenDiffs[group.tokens[0]?.path] || group.hex;

    return (
        <motion.div
            initial={false}
            animate={{
                backgroundColor: isHovering ? 'var(--surface-2)' : 'transparent',
                borderColor: isHovering ? 'var(--border)' : 'transparent',
                y: isHovering ? -1 : 0
            }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="w-full flex flex-col p-2 rounded-xl border border-transparent overflow-hidden"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* Main Primary Row */}
            <div className="flex items-center justify-between w-full h-10">
                <div className="flex items-center gap-3">
                    <ColorSwatch
                        color={rootEffectiveColor}
                        size={32}
                        onChange={handleBatchColorChange}
                    />

                    <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-text-1 tabular-nums font-mono tracking-wide">
                                {rootEffectiveColor.toUpperCase()}
                            </span>
                            {isMultiple && (
                                <span className="text-[10px] font-bold text-text-3 bg-black/5 px-1.5 py-0.5 rounded flex items-center h-4">
                                    ×{group.count}
                                </span>
                            )}
                        </div>
                        <span className="text-[11px] font-medium text-text-3 truncate max-w-[150px]">
                            {assetPreviewText}
                        </span>
                    </div>
                </div>

                {/* Split Button (Only shows if hovering and count > 1) */}
                {isMultiple && (
                    <div className={`transition-opacity duration-200 ${isHovering ? 'opacity-100' : 'opacity-0'}`}>
                        <button
                            onClick={() => setIsSplit(!isSplit)}
                            className={`flex items-center gap-1 px-2 h-6 rounded-md text-[11px] font-semibold transition-colors
                                ${isSplit
                                    ? 'bg-black/10 text-text-1'
                                    : 'bg-white border border-border text-text-2 shadow-sm hover:border-black/20'
                                }
                            `}
                        >
                            Split
                            <motion.div
                                animate={{ rotate: isSplit ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ChevronDown size={12} strokeWidth={2.5} />
                            </motion.div>
                        </button>
                    </div>
                )}
            </div>

            {/* Expanded Split View */}
            <AnimatePresence initial={false}>
                {isSplit && isMultiple && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="overflow-hidden"
                    >
                        <div className="pt-3 pb-1 flex flex-col gap-2 pl-[44px]">
                            {group.tokens.map((token, index) => {
                                const individualColor = tokenDiffs[token.path] || token.value;

                                return (
                                    <div key={token.path + index} className="flex items-center gap-2 group/item">
                                        <ColorSwatch
                                            color={individualColor}
                                            size={24}
                                            onChange={(hex) => handleSingleColorChange(token.path, hex)}
                                        />
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-medium text-text-1 truncate max-w-[160px]">
                                                {token.assetId}
                                            </span>
                                            <span className="text-[10px] text-text-3 truncate max-w-[160px]">
                                                {token.contextLabel.split('→').pop()?.trim()} {/* e.g. "Fill 1" */}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
});

ColorTokenCard.displayName = 'ColorTokenCard';

export default ColorTokenCard;
