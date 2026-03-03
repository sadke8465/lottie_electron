import React from 'react';
import Header from '../sidebar/Header';
import { GlobalSettings } from '../sidebar/GlobalSettings';
import TabSwitcher from '../sidebar/TabSwitcher';
import ColorsTab from '../sidebar/ColorsTab';
import ImagesTab from '../sidebar/ImagesTab';
import AssetsTab from '../sidebar/AssetsTab';
import { useEditorStore } from '../../state/editor-store';

const Sidebar: React.FC = () => {
    const activeTab = useEditorStore(state => state.activeTab);
    const rawLottieData = useEditorStore(state => state.rawLottieData);
    const setIsExportDialogOpen = useEditorStore(state => state.setIsExportDialogOpen);

    return (
        <aside className="w-[308px] h-full flex flex-col bg-surface border-r border-border shrink-0 z-10 relative">
            <Header />
            <GlobalSettings />

            {/* Tab Navigation (Sticky) */}
            <div className="sticky top-0 z-10 bg-surface">
                <TabSwitcher />
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto w-full">
                {activeTab === 'colors' && <ColorsTab />}
                {activeTab === 'images' && <ImagesTab />}
                {activeTab === 'assets' && <AssetsTab />}
            </div>

            {/* Footer (Fixed) */}
            <div className="p-4 border-t border-border bg-surface shrink-0">
                <button
                    disabled={!rawLottieData}
                    onClick={() => setIsExportDialogOpen(true)}
                    className={`w-full py-3 px-4 rounded-full font-bold text-sm shadow-sm transition-all ${rawLottieData
                        ? 'bg-accent text-white hover:bg-accent-hover active:scale-[0.98] shadow-glow cursor-pointer'
                        : 'bg-surface-3 text-text-3 opacity-50 cursor-not-allowed'
                        }`}
                >
                    Export JSON
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
