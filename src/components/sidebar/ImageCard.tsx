import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageAsset } from '../../engine/types';
import { useEditorStore } from '../../state/editor-store';
import { Image as ImageIcon, Check } from '../../design/icons';
import { SPRING_BOUNCY } from '../../design/animations';

interface ImageCardProps {
    asset: ImageAsset;
}

const ImageCard: React.FC<ImageCardProps> = ({ asset }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isHovering, setIsHovering] = useState(false);
    const [justReplaced, setJustReplaced] = useState(false);

    const imageOverrides = useEditorStore(state => state.imageOverrides);
    const setImageOverride = useEditorStore(state => state.setImageOverride);
    const setHoveredImageAssetId = useEditorStore(state => state.setHoveredImageAssetId);

    const handleMouseEnter = () => {
        setIsHovering(true);
        setHoveredImageAssetId(asset.id);
    };

    const handleMouseLeave = () => {
        setIsHovering(false);
        setHoveredImageAssetId(null);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            if (base64) {
                // Dispatch to Phase 2 sparse engine
                setImageOverride(asset.id, base64, file.name);

                // Show successful badge momentarily
                setJustReplaced(true);
                setTimeout(() => setJustReplaced(false), 2000);
            }
        };
        reader.readAsDataURL(file);

        // Reset input so same file can be selected again if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Determine the source to display in the thumbnail preview
    let displaySrc = '';
    let isBase64Override = false;

    if (imageOverrides[asset.id]) {
        displaySrc = imageOverrides[asset.id].base64;
        isBase64Override = true;
    } else if (asset.p?.startsWith('data:image')) {
        displaySrc = asset.p;
    } else if (asset.p && asset.u !== undefined) {
        displaySrc = asset.u + asset.p;
    }

    return (
        <motion.div
            initial={false}
            animate={{
                borderColor: isHovering ? 'var(--border-strong)' : 'var(--border)',
                y: isHovering ? -2 : 0,
                boxShadow: isHovering ? '0 4px 12px rgba(0,0,0,0.05)' : '0 1px 2px rgba(0,0,0,0.02)'
            }}
            transition={{ duration: 0.2 }}
            className="flex flex-col bg-surface border border-border rounded-md overflow-hidden relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* Hidden File Input (triggered by the button below) */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                onChange={handleFileSelect}
            />

            {/* Thumbnail Canvas */}
            <div className="w-full aspect-square bg-[#f5f5f5] relative flex items-center justify-center overflow-hidden checkerboard-bg">
                {/* SVG checkerboard pattern injected via inline style for maximum compatibility */}
                <div
                    className="absolute inset-0 opacity-[0.03] z-0"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h8v8H0zM8 8h8v8H8z' fill='%23000' fill-rule='evenodd'/%3E%3C/svg%3E")`
                    }}
                />

                <AnimatePresence mode="popLayout">
                    {displaySrc ? (
                        <motion.img
                            key={displaySrc} // Force re-render/crossfade on change
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            src={displaySrc}
                            alt={asset.id}
                            className="w-full h-full object-contain relative z-10 p-2"
                        />
                    ) : (
                        <ImageIcon size={24} className="text-text-3 relative z-10 opacity-50" />
                    )}
                </AnimatePresence>
            </div>

            {/* Metadata Footer */}
            <div className="flex flex-col p-3 gap-2">
                <div className="flex flex-col">
                    <span className="text-xs font-semibold text-text-1 truncate" title={asset.p}>
                        {isBase64Override ? imageOverrides[asset.id].filename : (asset.p || 'Embedded Image')}
                    </span>
                    <span className="text-[10px] text-text-3 truncate font-mono mt-0.5">
                        ID: {asset.id}
                    </span>
                </div>

                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 w-full bg-surface-2 hover:bg-black/5 active:bg-black/10 border border-border-strong rounded py-1.5 flex items-center justify-center gap-1.5 transition-colors"
                >
                    <AnimatePresence mode="wait">
                        {justReplaced ? (
                            <motion.div
                                key="replaced"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={SPRING_BOUNCY}
                                className="flex items-center gap-1.5 text-[11px] font-bold text-green-600"
                            >
                                <Check size={14} strokeWidth={3} /> Replaced
                            </motion.div>
                        ) : (
                            <motion.span
                                key="replace-span"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-[11px] font-semibold text-text-2"
                            >
                                {isBase64Override ? 'Replace Again' : 'Replace Image'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>

        </motion.div>
    );
};

export default ImageCard;
