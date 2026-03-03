import React from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    animateOscillation?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon,
    title,
    subtitle,
    animateOscillation = false
}) => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-surface select-none">
            <motion.div
                className="w-16 h-16 rounded-full bg-surface-2 border border-border flex items-center justify-center text-text-3 mb-4 shadow-sm"
                animate={animateOscillation ? { y: [-2, 2, -2] } : {}}
                transition={animateOscillation ? {
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                } : undefined}
            >
                {/* Clone the icon to force it to be 24x24 */}
                {React.isValidElement(icon)
                    ? React.cloneElement(icon as React.ReactElement, { size: 28, strokeWidth: 1.5 })
                    : icon}
            </motion.div>

            <h3 className="text-[14px] font-bold text-text-1 mb-1 tracking-tight">
                {title}
            </h3>

            {subtitle && (
                <p className="text-[12px] text-text-3 max-w-[220px] leading-relaxed">
                    {subtitle}
                </p>
            )}
        </div>
    );
};
