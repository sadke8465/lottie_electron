import React from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, subtitle }) => {
    return (
        <div className="w-full flex justify-center py-12 px-6">
            <div className="flex flex-col items-center">
                <motion.div
                    animate={{ y: [-2, 2, -2] }}
                    transition={{
                        repeat: Infinity,
                        duration: 3,
                        ease: 'easeInOut'
                    }}
                    className="w-16 h-16 bg-surface-2 rounded-full border border-border flex items-center justify-center text-text-3 mb-4 shadow-sm"
                >
                    {icon}
                </motion.div>

                <h3 className="text-[14px] font-semibold text-text-1 mb-1 text-center">
                    {title}
                </h3>

                <p className="text-[12px] text-text-3 text-center leading-tight max-w-[200px]">
                    {subtitle}
                </p>
            </div>
        </div>
    );
};

export default EmptyState;
