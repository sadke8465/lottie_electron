import { create } from 'zustand';

export interface Toast {
    id: string;
    message: string;
}

interface ToastState {
    toasts: Toast[];
    showToast: (message: string) => void;
    dismissToast: (id: string) => void;
}

// Global atomic store for Toasts
export const useToastStore = create<ToastState>((set) => ({
    toasts: [],

    showToast: (message: string) => {
        const id = Math.random().toString(36).slice(2, 9);

        set((state) => ({
            // Keep maximum 3 toasts at a time
            toasts: [...state.toasts, { id, message }].slice(-3)
        }));

        // Auto dismiss after 2.5s according to spec
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter((t) => t.id !== id)
            }));
        }, 2500);
    },

    dismissToast: (id: string) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id)
        }));
    }
}));
