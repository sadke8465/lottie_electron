import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToastStore } from '../../state/toast-store';

export const ToastContainer: React.FC = () => {
    const toasts = useToastStore(state => state.toasts);

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none">
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        layout
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 25,
                            mass: 0.8
                        }}
                        className="bg-surface border border-border px-4 py-2.5 rounded-full shadow-lg pointer-events-auto flex items-center gap-2 max-w-[400px]"
                    >
                        <span className="text-[13px] font-medium text-text-1 truncate pointer-events-none">
                            {toast.message}
                        </span>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
