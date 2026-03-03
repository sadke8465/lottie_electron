import { VisualAsset } from './types';

export interface VisibilityData {
    barStart: number;      // 0.0 to 1.0 (left percentage)
    barEnd: number;        // 0.0 to 1.0 (right percentage)
    visibleRatio: number;  // 0.0 to 1.0 (width percentage)
    isVisibleAtFrame: (frame: number) => boolean;
}

export function getVisibilityData(asset: VisualAsset): VisibilityData {
    const total = Math.max(1, asset.totalFrames);

    // Clamp boundaries defensively to 0 -> total
    const safeIn = Math.max(0, asset.frameIn);
    const safeOut = Math.min(total, asset.frameOut);

    // Convert to 0 -> 1 normalized timeline ranges
    const startRatio = safeIn / total;
    const endRatio = safeOut / total;

    return {
        barStart: startRatio,
        barEnd: endRatio,
        visibleRatio: endRatio - startRatio,
        isVisibleAtFrame: (frame: number) => {
            if (asset.alwaysVisible) return true;
            return frame >= safeIn && frame < safeOut;
        }
    };
}
