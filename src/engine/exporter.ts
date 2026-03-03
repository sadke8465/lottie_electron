import { EditorState } from '../state/editor-store';
import { getByPath, setByPath } from './modifier';
import { hexToRgb } from './token-extractor';
import { VisualAsset, Transform } from './types';

export interface ExportDiffSummary {
    colorChanges: number;
    imageChanges: number;
    transformChanges: number;
    layersRemoved: number;
}

/**
 * Calculates the exact number of modifications happening to the JSON
 * file to display in the Export Dialog.
 */
export function getExportDiff(state: EditorState): ExportDiffSummary {
    let transformCount = 0;

    // Check if transform diff actual has non-identity values
    Object.values(state.transformDiffs).forEach(entry => {
        const t = entry as Partial<Transform>;
        if (
            (t.dx !== undefined && t.dx !== 0) ||
            (t.dy !== undefined && t.dy !== 0) ||
            (t.sx !== undefined && t.sx !== 1) ||
            (t.sy !== undefined && t.sy !== 1) ||
            (t.opacity !== undefined && t.opacity !== 100)
        ) {
            transformCount++;
        }
    });

    return {
        colorChanges: Object.keys(state.tokenDiffs).length,
        imageChanges: Object.keys(state.imageOverrides).length,
        transformChanges: transformCount,
        layersRemoved: state.deletedAssetIds.size + state.hiddenAssetIds.size
    };
}

/**
 * Builds the final JSON string payload, surgically mutating the original 
 * Lottie data tree to permanently bake in all editor state changes.
 */
export function buildExportData(originalData: any, state: EditorState): any {
    if (!originalData) return null;

    // 1. Deep clone the entire JSON payload to preserve original immutable state
    const modified = JSON.parse(JSON.stringify(originalData));

    // 2. Apply Canvas Dimensions
    if (state.canvasWidth) modified.w = state.canvasWidth;
    if (state.canvasHeight) modified.h = state.canvasHeight;

    // 3. Apply Token Diffs (Colors)
    Object.entries(state.tokenDiffs).forEach(([path, hexValue]) => {
        const rgb = hexToRgb(hexValue as string);
        if (!rgb) return;

        // Lottie colors are clamped 0-1
        const colorArray = [rgb.r, rgb.g, rgb.b, 1];
        const targetElement = getByPath(modified, path);

        if (targetElement !== undefined) {
            if (Array.isArray(targetElement)) {
                if (typeof targetElement[0] === 'number') {
                    setByPath(modified, path, colorArray);
                } else if (typeof targetElement[0] === 'object') {
                    // Update keyframes
                    const updatedKeyframes = targetElement.map((kf: any) => ({
                        ...kf,
                        s: colorArray,
                        e: colorArray
                    }));
                    setByPath(modified, path, updatedKeyframes);
                }
            }
        }
    });

    // 4. Apply Image Overrides
    Object.entries(state.imageOverrides).forEach(([assetId, dataRaw]) => {
        const data = dataRaw as { base64: string, filename: string };
        if (modified.assets) {
            const lottieAsset = modified.assets.find((a: any) => a.id === assetId);
            if (lottieAsset) {
                lottieAsset.p = data.base64; // Override payload mapped to b64 string
                lottieAsset.u = '';          // Clear external directory lookup
                lottieAsset.e = 1;           // Mark as embedded
            }
        }
    });

    // 5. Apply Deletions and Visibility
    state.visualAssets.forEach((asset: VisualAsset) => {
        if (state.deletedAssetIds.has(asset.id) || state.hiddenAssetIds.has(asset.id)) {
            const layerObj = getByPath(modified, asset._layerPath);
            if (layerObj) {
                layerObj.hd = true; // Permanently bake in hidden state
            }
        }
    });

    // 6. Apply Transform Diffs
    Object.entries(state.transformDiffs).forEach(([assetId, transformDiff]) => {
        const transform = transformDiff as Partial<Transform>;
        const asset = state.visualAssets.find((a: VisualAsset) => a.id === assetId);
        if (!asset) return;

        const layerObj = getByPath(modified, asset._layerPath);
        if (layerObj && layerObj.ks) {
            // Apply scale (sx/sy are multipliers: 1.0 = original, 2.0 = double)
            if (transform.sx !== undefined && transform.sy !== undefined && layerObj.ks.s && layerObj.ks.s.k) {
                if (typeof layerObj.ks.s.k[0] === 'number') {
                    const origSx = layerObj.ks.s.k[0];
                    const origSy = layerObj.ks.s.k[1];
                    layerObj.ks.s.k = [
                        origSx * transform.sx,
                        origSy * transform.sy,
                        layerObj.ks.s.k[2] || 100
                    ];
                }
            }

            // Apply position (dx/dy are additive offsets from original)
            if ((transform.dx !== undefined || transform.dy !== undefined) && layerObj.ks.p && layerObj.ks.p.k) {
                if (typeof layerObj.ks.p.k[0] === 'number') {
                    layerObj.ks.p.k = [
                        layerObj.ks.p.k[0] + (transform.dx || 0),
                        layerObj.ks.p.k[1] + (transform.dy || 0),
                        layerObj.ks.p.k[2] || 0
                    ];
                }
            }

            // Apply opacity
            if (transform.opacity !== undefined && layerObj.ks.o && layerObj.ks.o.k) {
                if (typeof layerObj.ks.o.k === 'number' || typeof layerObj.ks.o.k[0] === 'number') {
                    layerObj.ks.o.k = transform.opacity;
                }
            }
        }
    });

    // 7. Cleanup (strip internal bodymovin classes)
    const stripClasses = (obj: any) => {
        if (!obj || typeof obj !== 'object') return;
        if (Array.isArray(obj)) {
            obj.forEach(stripClasses);
            return;
        }
        if (obj.cl !== undefined) {
            delete obj.cl; // Strip css properties
        }
        Object.values(obj).forEach(stripClasses);
    };

    stripClasses(modified);

    return modified;
}
