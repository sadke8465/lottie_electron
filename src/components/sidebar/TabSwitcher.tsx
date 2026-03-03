import React from 'react';
import { motion } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import { Layers, Image as ImageIcon, Palette } from '../../design/icons';
import Badge from '../shared/Badge';

const TabSwitcher: React.FC = () => {
    const activeTab = useEditorStore(state => state.activeTab);
    const setActiveTab = useEditorStore(state => state.setActiveTab);

    // Connect counts
    const colorsCount = useEditorStore(state => state.colorGroups).length;
    const imagesCount = useEditorStore(state => state.imageAssets).length;
    const assetsCount = useEditorStore(state => state.visualAssets).length;

    const getCount = (tabId: 'colors' | 'images' | 'assets') => {
        if (tabId === 'colors') return colorsCount;
        if (tabId === 'images') return imagesCount;
        if (tabId === 'assets') return assetsCount;
        return 0;
    };

    // Array of tabs derived from dynamic mapping
    const tabs = [
        { id: 'colors' as const, label: 'Colors', icon: Palette, variant: 'shape' as const },
        { id: 'images' as const, label: 'Images', icon: ImageIcon, variant: 'image' as const },
        { id: 'assets' as const, label: 'Assets', icon: Layers, variant: 'asset' as const },
    ];

    return (
        <div className="px-4 pb-2 z-20 pointer-events-auto">
            <div className="bg-surface-2 rounded-[10px] p-[3px] flex relative shrink-0">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const count = getCount(tab.id);

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-1 items-center justify-center gap-1.5 py-1.5 text-[12px] relative z-10 transition-colors focus:outline-none rounded-[8px]
                                ${isActive ? 'text-text-1 font-semibold' : 'text-text-3 font-medium hover:text-text-2'}
                            `}
                        >
                            {/* Sliding White Pill (renders behind the active tab) */}
                            {isActive && (
                                <motion.div
                                    layoutId="tabSwitcherActivePill"
                                    className="absolute inset-0 bg-white rounded-[8px] shadow-sm pointer-events-none"
                                    transition={{
                                        type: 'spring',
                                        stiffness: 400,
                                        damping: 30
                                    }}
                                />
                            )}

                            {/* Content */}
                            <span className="relative z-10">{tab.label}</span>
                            <div className="relative z-10">
                                <Badge count={count} active={isActive} variant={tab.variant} />
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default TabSwitcher;
