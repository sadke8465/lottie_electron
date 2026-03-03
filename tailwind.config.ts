import type { Config } from 'tailwindcss'

export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                // Foundation
                bg: 'var(--bg)',
                surface: 'var(--surface)',
                'surface-2': 'var(--surface-2)',
                'surface-3': 'var(--surface-3)',
                border: 'var(--border)',
                'border-strong': 'var(--border-strong)',

                // Text
                'text-1': 'var(--text-1)',
                'text-2': 'var(--text-2)',
                'text-3': 'var(--text-3)',
                'text-inverse': 'var(--text-inverse)',

                // Semantic Status
                success: 'var(--success)',
                'success-bg': 'var(--success-bg)',
                warning: 'var(--warning)',
                'warning-bg': 'var(--warning-bg)',
                danger: 'var(--danger)',
                'danger-bg': 'var(--danger-bg)',
                info: 'var(--info)',
                'info-bg': 'var(--info-bg)',

                // Accent
                accent: 'var(--accent)',
                'accent-hover': 'var(--accent-hover)',
                'accent-pressed': 'var(--accent-pressed)',
                'accent-subtle': 'var(--accent-subtle)',

                // Categories
                shape: {
                    bg: 'var(--shape-bg)',
                    light: 'var(--shape-light)',
                    medium: 'var(--shape-medium)',
                    bold: 'var(--shape-bold)',
                    text: 'var(--shape-text)',
                },
                image: {
                    bg: 'var(--image-bg)',
                    light: 'var(--image-light)',
                    medium: 'var(--image-medium)',
                    bold: 'var(--image-bold)',
                    text: 'var(--image-text)',
                },
                'text-layer': {
                    bg: 'var(--text-layer-bg)',
                    light: 'var(--text-layer-light)',
                    medium: 'var(--text-layer-medium)',
                    bold: 'var(--text-layer-bold)',
                    text: 'var(--text-layer-text)',
                },
                transform: {
                    bg: 'var(--transform-bg)',
                    light: 'var(--transform-light)',
                    medium: 'var(--transform-medium)',
                    bold: 'var(--transform-bold)',
                    text: 'var(--transform-text)',
                },
            },
            spacing: {
                '1': 'var(--space-1)',
                '2': 'var(--space-2)',
                '3': 'var(--space-3)',
                '4': 'var(--space-4)',
                '5': 'var(--space-5)',
                '6': 'var(--space-6)',
            },
            borderRadius: {
                'xs': 'var(--radius-xs)',
                'sm': 'var(--radius-sm)',
                'md': 'var(--radius-md)',
                'lg': 'var(--radius-lg)',
                'xl': 'var(--radius-xl)',
                'full': 'var(--radius-full)',
            },
            boxShadow: {
                'xs': 'var(--shadow-xs)',
                'sm': 'var(--shadow-sm)',
                'md': 'var(--shadow-md)',
                'lg': 'var(--shadow-lg)',
                'glow': 'var(--shadow-glow)',
            },
            fontSize: {
                '2xs': ['var(--text-2xs)', { letterSpacing: '0.8px' }],
                'xs': ['var(--text-xs)', { letterSpacing: '0.4px' }],
                'sm': ['var(--text-sm)', { letterSpacing: '0.1px' }],
                'base': ['var(--text-base)', { letterSpacing: '0' }],
                'md': ['var(--text-md)', { letterSpacing: '-0.1px' }],
                'lg': ['var(--text-lg)', { letterSpacing: '-0.2px' }],
                'xl': ['var(--text-xl)', { letterSpacing: '-0.3px' }],
                '2xl': ['var(--text-2xl)', { letterSpacing: '-0.5px' }],
            }
        },
    },
    plugins: [],
} satisfies Config
