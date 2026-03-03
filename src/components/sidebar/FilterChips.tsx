import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import { getVisibilityData } from '../../engine/visibility';
import { SPRING_BOUNCY } from '../../design/animations';

type FilterType = 'all' | 'now' | 'edited';

interface ChipProps {
    id: FilterType;
    label: string;
    count: number;
    isActive: boolean;
    onClick: () => void;
}

const FilterChip: React.FC<ChipProps> = ({ label, count, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`
                relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold select-none transition-colors duration-200
                ${isActive
                    ? 'bg-text-1 text-white border border-transparent'
                    : 'bg-transparent text-text-3 border border-border hover:bg-surface-2'
                }
            `}
        >
            {/* Active Indicator Dot */}
            <AnimatePresence>
                {isActive && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={SPRING_BOUNCY}
                        className="w-1.5 h-1.5 rounded-full bg-accent"
                    />
                )}
            </AnimatePresence>

            <span>{label}</span>

            {/* Animated Live Count */}
            <div className="relative overflow-hidden h-4 w-4 flex items-center justify-center">
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                        key={count} // Changing key triggers the slide animation
                        initial={{ y: 15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -15, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className="absolute flex items-center text-[11px] tabular-nums"
                    >
                        {count}
                    </motion.span>
                </AnimatePresence>
            </div>
        </button>
    );
};

const FilterChips: React.FC = () => {
    const assetFilter = useEditorStore(state => state.assetFilter);
    const setAssetFilter = useEditorStore(state => state.setAssetFilter);

    const visualAssets = useEditorStore(state => state.visualAssets);
    const currentFrame = useEditorStore(state => state.currentFrame);

    const transformDiffs = useEditorStore(state => state.transformDiffs);
    const tokenDiffs = useEditorStore(state => state.tokenDiffs);
    const deletedAssetIds = useEditorStore(state => state.deletedAssetIds);
    const hiddenAssetIds = useEditorStore(state => state.hiddenAssetIds);

    // Calculate "All"
    const countAll = visualAssets.length;

    // Calculate "Now" (Live scrubbing)
    const countNow = visualAssets.filter(asset => {
        const vis = getVisibilityData(asset);
        return vis.isVisibleAtFrame(currentFrame);
    }).length;

    // Calculate "Edited" (Anything structurally altered)
    const countEdited = visualAssets.filter(asset => {
        // Did we transform, delete, or hide the asset itself?
        if (transformDiffs[asset.id]) return true;
        if (deletedAssetIds.has(asset.id)) return true;
        if (hiddenAssetIds.has(asset.id)) return true;

        // Did we change one of its tokens? (Need to scan sparse diffs looking for its ID in the path string)
        // Paths look like "layers[0].shapes[1]..." which isn't ID based, but wait, do we have assetId in tokenDiffs?
        // We actually only have `path` in `tokenDiffs`. 
        // We'll approximate: we have the flat visual asset. Its `_parentChain` contains the root asset ID if nested, 
        // but `asset.id` is its own ID. Let's just do a highly simplified robust check: does *any* token belonging to this asset have a diff?
        // Wait, tokens have `assetId`.
        const store = useEditorStore.getState();
        const assetTokens = store.designTokens.filter(t => t.assetId === asset.id);
        const hasEditedToken = assetTokens.some(t => tokenDiffs[t.path] !== undefined);
        return hasEditedToken;
    }).length;

    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar shrink-0">
            <FilterChip
                id="all"
                label="All"
                count={countAll}
                isActive={assetFilter === 'all'}
                onClick={() => setAssetFilter('all')}
            />
            <FilterChip
                id="now"
                label="Now"
                count={countNow}
                isActive={assetFilter === 'now'}
                onClick={() => setAssetFilter('now')}
            />
            <FilterChip
                id="edited"
                label="Edited"
                count={countEdited}
                isActive={assetFilter === 'edited'}
                onClick={() => setAssetFilter('edited')}
            />
        </div>
    );
};

export default FilterChips;
