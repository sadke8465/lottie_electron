import { LayerClassification } from './types';

/**
 * Recursively checks if a shapes array contains any actual paint operations
 * (fill, stroke, gradient fill, gradient stroke).
 */
export function hasFillOrStroke(shapes: any[] | undefined): boolean {
    if (!shapes || !Array.isArray(shapes)) return false;

    for (const item of shapes) {
        if (!item || !item.ty) continue;

        // Direct paint operations
        if (['fl', 'st', 'gf', 'gs'].includes(item.ty)) {
            // It must actually be visible (hd !== true)
            if (item.hd !== true) {
                return true;
            }
        }

        // Recursive group check
        if (item.ty === 'gr' && Array.isArray(item.it)) {
            if (hasFillOrStroke(item.it)) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Classifies an After Effects / Lottie layer into semantic buckets for the editor.
 */
export function classifyLayer(layer: any): LayerClassification {
    // 1. Explicitly invisible or masking layers
    if (layer.hd === true) {
        return 'invisible';
    }

    // Track mattes (layer masks another layer underneath)
    // td = track matte type (1=alpha, 2=alpha inverted, 3=luma, 4=luma inverted)
    if (layer.td !== undefined && layer.td !== 0) {
        return 'invisible';
    }

    // 2. Structural/Container Layers
    if (layer.ty === 0) return 'structural'; // Precomp (folder)
    if (layer.ty === 3) return 'structural'; // Null object (transform parent)
    if (layer.ty === 1) return 'structural'; // Solid (usually background)

    // 3. Visual Layers
    if (layer.ty === 2) return 'visual'; // Image
    if (layer.ty === 5) return 'visual'; // Text

    if (layer.ty === 4) { // Shape Layer
        // Only visual if it actually paints pixels
        if (hasFillOrStroke(layer.shapes)) {
            return 'visual';
        }
        return 'invisible'; // Empty shapes/paths/clipping paths with no fill
    }

    // Fallback for unknown types (cameras, lights, etc.)
    return 'invisible';
}
