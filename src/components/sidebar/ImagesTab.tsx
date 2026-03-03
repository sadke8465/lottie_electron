import React from 'react';
import { motion } from 'framer-motion';
import { useEditorStore } from '../../state/editor-store';
import ImageCard from './ImageCard';
import { EmptyState } from '../common/EmptyState';
import { Image as ImageIcon } from '../../design/icons';

const ImagesTab: React.FC = () => {
    const imageAssets = useEditorStore(state => state.imageAssets);

    if (imageAssets.length === 0) {
        return (
            <div className="h-[300px]">
                <EmptyState
                    icon={<ImageIcon size={24} strokeWidth={1.5} />}
                    title="No image assets found"
                    subtitle="There are no bitmap image assets (PNG, JPEG) embedded in this animation."
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col px-4 py-2 pointer-events-auto">
            <div className="flex items-center justify-between mb-4 mt-2 select-none">
                <span className="text-xs font-semibold text-text-3 uppercase tracking-wider">
                    {imageAssets.length} Images
                </span>
                <span className="text-[10px] font-medium text-text-3/60">
                    click to swap • hover to preview
                </span>
            </div>

            <div className="grid grid-cols-2 gap-[10px]">
                {imageAssets.map((asset, index) => (
                    <motion.div
                        key={asset.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.35,
                            delay: index * 0.05, // 50ms stagger
                            ease: 'easeOut'
                        }}
                    >
                        <ImageCard asset={asset} />
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ImagesTab;
