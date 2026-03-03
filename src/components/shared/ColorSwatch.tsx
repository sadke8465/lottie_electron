import React from 'react';
import { motion } from 'framer-motion';
import { SPRING_BOUNCY } from '../../design/animations';

interface ColorSwatchProps {
    color: string; // HEX String
    size?: number;
    onClick?: () => void;
    onChange?: (newColor: string) => void;
}

const ColorSwatch: React.FC<ColorSwatchProps> = ({ color, size = 36, onClick, onChange }) => {
    return (
        <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_BOUNCY}
            className="rounded-md border border-black/10 overflow-hidden relative cursor-pointer"
            style={{
                width: size,
                height: size,
                backgroundColor: color,
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)'
            }}
            onClick={onClick}
        >
            {/* 
              Native color picker layered invisibly underneath if onChange provided.
              This allows the native OS color wheel to pop open on click.
            */}
            {onChange && (
                <input
                    type="color"
                    value={color}
                    onChange={(e) => onChange(e.target.value)}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer p-0 m-0 border-none pointer-events-auto"
                />
            )}
        </motion.div>
    );
};

export default ColorSwatch;
