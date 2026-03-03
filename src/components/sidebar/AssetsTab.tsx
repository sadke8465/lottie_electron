import React, { useMemo, useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import { getVisibilityData } from '../../engine/visibility';
import FilterChips from './FilterChips';
import AssetCard from './AssetCard';
import { EmptyState } from '../common/EmptyState';
import { Layers, Search } from '../../design/icons';
import { SPRING_SNAPPY } from '../../design/animations';

const AssetsTab: React.FC = () => {
    const visualAssets = useEditorStore(state => state.visualAssets);
    const assetFilter = useEditorStore(state => state.assetFilter);
    const searchQuery = useEditorStore(state => state.searchQuery);

    // ─── PERF: Throttle frame reads to ~4fps instead of 30fps ───
    const rawFrame = useEditorStore(state => state.currentFrame);
    const throttledFrameRef = useRef(rawFrame);
    const [throttledFrame, setThrottledFrame] = useState(rawFrame);
    const throttleRafRef = useRef<number | null>(null);

    useEffect(() => {
        throttledFrameRef.current = rawFrame;
        if (throttleRafRef.current !== null) return; // Already scheduled
        throttleRafRef.current = window.setTimeout(() => {
            setThrottledFrame(throttledFrameRef.current);
            throttleRafRef.current = null;
        }, 250); // ~4fps
        return () => {
            if (throttleRafRef.current !== null) {
                clearTimeout(throttleRafRef.current);
                throttleRafRef.current = null;
            }
        };
    }, [rawFrame]);

    const transformDiffs = useEditorStore(state => state.transformDiffs);
    const tokenDiffs = useEditorStore(state => state.tokenDiffs);
    const deletedAssetIds = useEditorStore(state => state.deletedAssetIds);
    const hiddenAssetIds = useEditorStore(state => state.hiddenAssetIds);

    // Quick local state for the search bar
    const [localQuery, setLocalQuery] = useState(searchQuery);

    const filteredAssets = useMemo(() => {
        let result = visualAssets;

        // 1. Pipeline: Search query
        if (localQuery) {
            const lowerQuery = localQuery.toLowerCase();
            result = result.filter(asset => asset.name.toLowerCase().includes(lowerQuery));
        }

        // 2. Pipeline: Category Filter
        if (assetFilter === 'now') {
            result = result.filter(asset => {
                const vis = getVisibilityData(asset);
                return vis.isVisibleAtFrame(throttledFrame);
            });
        } else if (assetFilter === 'edited') {
            const store = useEditorStore.getState();
            result = result.filter(asset => {
                if (transformDiffs[asset.id]) return true;
                if (deletedAssetIds.has(asset.id)) return true;
                if (hiddenAssetIds.has(asset.id)) return true;

                const assetTokens = store.designTokens.filter(t => t.assetId === asset.id);
                return assetTokens.some(t => tokenDiffs[t.path] !== undefined);
            });
        }

        return result;
    }, [visualAssets, assetFilter, localQuery, throttledFrame, transformDiffs, tokenDiffs, deletedAssetIds, hiddenAssetIds]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalQuery(e.target.value);
        useEditorStore.setState({ searchQuery: e.target.value });
    };

    return (
        <div className="flex flex-col p-4 w-full h-full pointer-events-auto">

            {/* Filter Pipeline Header */}
            <div className="mb-4">
                <FilterChips />
            </div>

            {/* Search Bar */}
            <div className="mb-4 relative flex items-center bg-surface-2 border border-border rounded-md focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/10 transition-shadow overflow-hidden">
                <div className="pl-3 pr-2text-text-3">
                    <Search size={14} className="text-text-3 opacity-70" />
                </div>
                <input
                    type="text"
                    placeholder="Search layers..."
                    value={localQuery}
                    onChange={handleSearchChange}
                    className="w-full bg-transparent border-none outline-none text-sm font-medium text-text-1 py-1.5 pr-3 placeholder-text-3"
                />
            </div>

            {/* Empty States */}
            {visualAssets.length === 0 ? (
                <div className="h-[300px]">
                    <EmptyState
                        icon={<Layers size={24} strokeWidth={1.5} />}
                        title="No Layers Parsed"
                        subtitle="The animation engine could not extract any structural visual assets from this Lottie."
                    />
                </div>
            ) : filteredAssets.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 mt-4 border border-dashed border-border rounded-xl">
                    <span className="text-sm font-semibold text-text-2 mb-1">No Results</span>
                    <span className="text-xs text-text-3 text-center">Try adjusting your filters or search query.</span>
                </div>
            ) : (
                /* Main List — NO layout prop to avoid expensive layout measurements */
                <div className="flex flex-col gap-[7px] pb-6">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {filteredAssets.map((asset) => (
                            <motion.div
                                key={asset.id}
                                initial={{ opacity: 0, y: 15, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                                transition={SPRING_SNAPPY}
                            >
                                <AssetCard asset={asset} currentFrame={throttledFrame} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default AssetsTab;
