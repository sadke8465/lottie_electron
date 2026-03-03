import React from 'react';
import { motion } from 'framer-motion';
import { SPRING_BOUNCY } from '../../design/animations';

interface BadgeProps {
    count: number;
    active?: boolean;
    variant?: 'shape' | 'image' | 'asset';
}

const Badge: React.FC<BadgeProps> = ({ count, active = false, variant = 'shape' }) => {
    if (count === 0) return null;

    let activeClasses = '';
    if (active) {
        switch (variant) {
            case 'shape':
                activeClasses = 'bg-shape-light text-shape-bold';
                break;
            case 'image':
                activeClasses = 'bg-image-light text-image-bold';
                break;
            case 'asset':
                activeClasses = 'bg-transform-light text-transform-bold'; // Using teal/transform for assets
                break;
        }
    } else {
        activeClasses = 'bg-black/5 text-text-3';
    }

    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={SPRING_BOUNCY}
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${activeClasses}`}
        >
            {count}
        </motion.div>
    );
};

export default Badge;
