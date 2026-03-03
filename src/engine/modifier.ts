import { Transform, VisualAsset } from './types';
import { hexToRgb } from './token-extractor';

/** safely get nested object property by string path like "layers[0].shapes[2].c.k" */
export function getByPath(obj: any, path: string): any {
    const keys = path.replace(/\[(\w+)\]/g, '.$1').split('.');
    let result = obj;
    for (const key of keys) {
        if (result === undefined || result === null) return undefined;
        result = result[key];
    }
    return result;
}

/** safely set nested object property by string path */
export function setByPath(obj: any, path: string, value: any): void {
    const keys = path.replace(/\[(\w+)\]/g, '.$1').split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (current[key] === undefined) {
            // Predict if next key is array index or object property
            current[key] = isNaN(Number(keys[i + 1])) ? {} : [];
        }
        current = current[key];
    }

    current[keys[keys.length - 1]] = value;
}

export function buildModifiedData(
    originalData: any,
    tokenDiffs: Record<string, string>,
    transformDiffs: Record<string, Partial<Transform>>,
    imageOverrides: Record<string, { base64: string; filename: string }>,
    deletedAssetIds: Set<string>,
    hiddenAssetIds: Set<string>,
    visualAssets: VisualAsset[],
    canvasWidth: number | null,
    canvasHeight: number | null
): any {
    if (!originalData) return null;

    // Fast path: if there are zero diffs, return original reference (no clone needed)
    const hasColorDiffs = Object.keys(tokenDiffs).length > 0;
    const hasTransformDiffs = Object.keys(transformDiffs).length > 0;
    const hasImageOverrides = Object.keys(imageOverrides).length > 0;
    const hasDeletedAssets = deletedAssetIds.size > 0;
    const hasHiddenAssets = hiddenAssetIds.size > 0;
    const hasDimensionChange = (canvasWidth !== null && canvasWidth !== originalData.w)
        || (canvasHeight !== null && canvasHeight !== originalData.h);

    if (!hasColorDiffs && !hasTransformDiffs && !hasImageOverrides
        && !hasDeletedAssets && !hasHiddenAssets && !hasDimensionChange) {
        return originalData;
    }

    // 1. Deep clone — structuredClone is 2-5× faster than JSON round-trip
    const modified = structuredClone(originalData);

    // 2. Apply Canvas Dimensions
    if (canvasWidth) modified.w = canvasWidth;
    if (canvasHeight) modified.h = canvasHeight;

    // 3. Apply Token Diffs (Colors)
    Object.entries(tokenDiffs).forEach(([path, hexValue]) => {
        const rgb = hexToRgb(hexValue);
        if (!rgb) return;

        // Lottie colors are clamped 0-1
        const colorArray = [rgb.r, rgb.g, rgb.b, 1];

        const targetElement = getByPath(modified, path);

        if (targetElement !== undefined) {
            if (Array.isArray(targetElement)) {
                if (typeof targetElement[0] === 'number') {
                    // Constant color [r, g, b, a]
                    setByPath(modified, path, colorArray);
                } else if (typeof targetElement[0] === 'object') {
                    // Keyframed color
                    // This is complex: if a user overrides an animated color globally, 
                    // we flatten all keyframes to just be that static color to enforce the design token.
                    // For now, we update the `s` (start) and `e` (end) of every keyframe in the array.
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
    Object.entries(imageOverrides).forEach(([assetId, data]) => {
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
    // We loop backwards because we are modifying array indexes if we delete.
    // Actually, Lottie needs layer arrays consistent for track mattes, 
    // it's far safer to just force `layer.hd = true` (hidden) for both hidden AND deleted.
    visualAssets.forEach(asset => {
        if (deletedAssetIds.has(asset.id) || hiddenAssetIds.has(asset.id)) {
            const layerObj = getByPath(modified, asset._layerPath);
            if (layerObj) {
                layerObj.hd = true;
            }
        }
    });

    // 6. Apply Transform Diffs
    // IMPORTANT: dx/dy are OFFSETS from the original position (additive).
    //            sx/sy are MULTIPLIERS of the original scale (1.0 = no change).
    //            This allows multiple sequential edits to accumulate correctly.
    Object.entries(transformDiffs).forEach(([assetId, transform]) => {
        const asset = visualAssets.find(a => a.id === assetId);
        if (!asset) return;

        const layerObj = getByPath(modified, asset._layerPath);
        if (layerObj && layerObj.ks) {
            // Apply scale (sx/sy are multipliers: 1.0 = original, 2.0 = double)
            if (transform.sx !== undefined && transform.sy !== undefined && layerObj.ks.s && layerObj.ks.s.k) {
                if (typeof layerObj.ks.s.k[0] === 'number') {
                    const origSx = layerObj.ks.s.k[0]; // Lottie scale is in %, e.g. 100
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

    return modified;
}
