import React from 'react';

interface PillInputProps {
    label: string;
    value: number | string;
    onChange: (val: number) => void;
    type?: 'number';
    step?: number;
    min?: number;
    max?: number;
}

const PillInput: React.FC<PillInputProps> = ({
    label, value, onChange, type = 'number', step = 1, min, max
}) => {
    return (
        <div className="flex items-center bg-surface-2 border border-border rounded-xs focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/10 transition-shadow overflow-hidden group">
            <div className="pl-2 pr-1 py-1 text-xs font-semibold text-text-3 select-none flex items-center justify-center pointer-events-none">
                {label.toUpperCase()}
            </div>
            <input
                type={type}
                value={value}
                step={step}
                min={min}
                max={max}
                onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent border-none outline-none text-sm font-medium text-text-1 py-1 pr-2 shadow-none font-variant-numeric: tabular-nums"
                style={{ fontVariantNumeric: 'tabular-nums' }}
            />
        </div>
    );
};

export default PillInput;
