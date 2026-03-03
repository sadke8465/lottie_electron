export type LayerClassification = 'visual' | 'structural' | 'invisible';

export interface Transform {
    dx: number;
    dy: number;
    sx: number;
    sy: number;
    opacity: number;
}

export interface DesignToken {
    type: 'color' | 'image' | 'text';
    value: string;
    currentValue: string;
    path: string;
    assetId: string;
    label: string;
    contextLabel: string;
}

export interface ColorToken extends DesignToken {
    type: 'color';
}

export interface ColorGroup {
    hex: string;
    count: number;
    tokens: ColorToken[];
    assetNames: string[];
}

export interface VisualAsset {
    id: string;
    name: string;
    type: 'shape' | 'image' | 'text';

    // Visibility
    frameIn: number;
    frameOut: number;
    alwaysVisible: boolean;
    totalFrames: number;

    // Extracted tokens (inline editing)
    colors: ColorToken[];
    imageRef: string | null;
    textContent: string | null;

    // Transform state (what the user modifies)
    transform: Transform;

    // Internal mapping (never shown to designer)
    _layerPath: string;
    _layerId: string;
    _context: string;
    _parentChain: string[];
    _originalLayer: any;
    hasMatte?: boolean;
}

export interface ImageAsset {
    id: string;
    width: number;
    height: number;
    p: string; // Filename or base64
    u: string; // Directory
    e?: number; // Embedded flag
}
