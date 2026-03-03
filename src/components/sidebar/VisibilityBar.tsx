import React from 'react';
import { motion } from 'framer-motion';

interface VisibilityBarProps {
    frameIn: number;
    frameOut: number;
    totalFrames: number;
    currentFrame: number;
    alwaysVisible?: boolean;
    colorType?: 'shape' | 'image' | 'asset'; // Defines the gradient tint
}

const VisibilityBar: React.FC<VisibilityBarProps> = ({
    frameIn,
    frameOut,
    totalFrames,
    currentFrame,
    alwaysVisible = false,
    colorType = 'shape'
}) => {
    // 1. Calculate physical bar positioning
    const safeTotal = Math.max(1, totalFrames);
    const startPercentage = alwaysVisible ? 0 : Math.max(0, (frameIn / safeTotal) * 100);
    const endPercentage = alwaysVisible ? 100 : Math.min(100, (frameOut / safeTotal) * 100);
    const widthPercentage = Math.max(0, endPercentage - startPercentage);

    // 2. Playhead position
    const playheadPercentage = (currentFrame / safeTotal) * 100;

    // 3. Styling mapping
    let gradientFrom = '';
    let gradientTo = '';

    switch (colorType) {
        case 'shape':
            gradientFrom = 'rgba(10, 132, 255, 0.6)'; // --shape-bold
            gradientTo = 'rgba(10, 132, 255, 0.3)';   // --shape-light
            break;
        case 'image':
            gradientFrom = 'rgba(191, 90, 242, 0.6)'; // --image-bold
            gradientTo = 'rgba(191, 90, 242, 0.3)';
            break;
        case 'asset':
            gradientFrom = 'rgba(48, 209, 88, 0.6)';  // Just a green/teal placeholder
            gradientTo = 'rgba(48, 209, 88, 0.3)';
            break;
    }

    return (
        <div className="flex flex-col gap-1 w-full pl-2 pr-2">
            {/* Optional Small Badge if constrained timeline segment */}
            {!alwaysVisible && (
                <div className="flex justify-end pr-1">
                    <span className="text-[9px] font-bold text-warning flex items-center gap-0.5 bg-warning/10 px-1 rounded-sm tracking-wider">
                        ⚡ {Math.floor(frameIn)}-{Math.floor(frameOut)}f
                    </span>
                </div>
            )}

            {/* Timeline Bar Track */}
            <div className="w-full h-[4px] bg-surface-3 rounded-full relative overflow-hidden">
                {/* Active Colored Fill Segment */}
                <motion.div
                    initial={{ width: '0%', left: `${startPercentage}%` }}
                    animate={{ width: `${widthPercentage}%`, left: `${startPercentage}%` }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-0 bottom-0 rounded-full"
                    style={{
                        background: `linear-gradient(90deg, ${gradientFrom} 0%, ${gradientTo} 100%)`
                    }}
                />

                {/* Vertical Playhead Indicator Line */}
                <div
                    className="absolute top-0 bottom-0 w-[1px] bg-text-3 opacity-50 z-10 transition-all duration-75"
                    style={{ left: `${playheadPercentage}%` }}
                />
            </div>
        </div>
    );
};

export default VisibilityBar;
