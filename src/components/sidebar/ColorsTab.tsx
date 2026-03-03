import React, { useMemo } from 'react';
import { useEditorStore } from '../../state/editor-store';
import ColorTokenCard from './ColorTokenCard';
import { EmptyState } from '../common/EmptyState';
import { Palette } from '../../design/icons';

const ColorsTab: React.FC = () => {
    const baseGroups = useEditorStore(state => state.colorGroups);
    const tokenDiffs = useEditorStore(state => state.tokenDiffs);

    // Re-apply live diff overrides to the groups for preview
    const colorGroups = useMemo(() => {
        return baseGroups.map(group => {
            // Check if any token in this group has an active diff
            const activeDiffHex = group.tokens.reduce((acc, token) => {
                return tokenDiffs[token.path] || acc;
            }, group.hex);

            return {
                ...group,
                hex: activeDiffHex,
            };
        });
    }, [baseGroups, tokenDiffs]);

    if (colorGroups.length === 0) {
        return (
            <div className="h-[300px]">
                <EmptyState
                    icon={<Palette size={24} strokeWidth={1.5} />}
                    title="No vector colors found"
                    subtitle="This animation doesn't contain any editable shape fills or strokes."
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col px-4 py-2 pointer-events-auto">
            <div className="flex items-center justify-between mb-4 mt-2 select-none">
                <span className="text-xs font-semibold text-text-3 uppercase tracking-wider">
                    {colorGroups.length} Colors
                </span>
                <span className="text-[10px] font-medium text-text-3/60">
                    click to edit • hover to preview
                </span>
            </div>

            <div className="flex flex-col gap-1 -mx-2">
                {colorGroups.map((group) => (
                    <div key={group.hex}>
                        <ColorTokenCard group={group} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ColorsTab;
