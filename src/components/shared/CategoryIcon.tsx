import React from 'react';
import { Pentagon, Image, Type } from '../../design/icons';

interface CategoryIconProps {
    type: 'shape' | 'image' | 'text';
    size?: number;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({ type, size = 36 }) => {

    let IconComponent = Pentagon;
    let bgClass = '';
    let colorClass = '';

    switch (type) {
        case 'shape':
            IconComponent = Pentagon;
            bgClass = 'bg-shape-light';
            colorClass = 'text-shape-bold';
            break;
        case 'image':
            IconComponent = Image;
            bgClass = 'bg-image-light';
            colorClass = 'text-image-bold';
            break;
        case 'text':
            IconComponent = Type;
            bgClass = 'bg-text-layer-light';
            colorClass = 'text-text-layer-bold';
            break;
    }

    return (
        <div
            className={`rounded-full flex items-center justify-center shrink-0 ${bgClass} ${colorClass}`}
            style={{ width: size, height: size }}
        >
            {/* Scale the icon relative to the container size (roughly half) */}
            <IconComponent size={Math.max(12, Math.floor(size * 0.5))} strokeWidth={2.5} />
        </div>
    );
};

export default CategoryIcon;
