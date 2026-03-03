import { VisualAsset } from './types';
import { classifyLayer } from './classifier';

export function flattenToVisualAssets(lottieData: any): VisualAsset[] {
    const assets: VisualAsset[] = [];
    const globalTotalFrames = (lottieData.op || 100) - (lottieData.ip || 0);

    function processLayers(
        layers: any[],
        parentChain: string[],
        context: string,
        layerPathPrefix: string,
        parentIn: number,
        parentOut: number
    ) {
        if (!layers || !Array.isArray(layers)) return;

        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i];
            const layerPath = `${layerPathPrefix}[${i}]`;
            const classification = classifyLayer(layer);

            // Calculate absolute frame range (intersecting with parent bounds)
            // Note: Lottie handles timestamps strangely internally; layer "ip" and "op" are in the context of the parent timeline unless stretched
            // but for now we clamp them geometrically from root
            const lIn = layer.ip !== undefined ? layer.ip : parentIn;
            const lOut = layer.op !== undefined ? layer.op : parentOut;

            const frameIn = Math.max(parentIn, lIn);
            const frameOut = Math.min(parentOut, lOut);

            // Track Matte Detection (tt)
            // If a layer has 'tt' defined, the PREVIOUS layer in the original array is considered the "matte"
            // This means the layer with `tt` IS visually rendered (clipped by the matte), but the matte layer is ALWAYS mathematically invisible.

            // Let's check if the *next* layer targets *this* layer as a matte
            let isMatteForNextLayer = false;
            if (i < layers.length - 1) {
                const nextLayer = layers[i + 1];
                if (nextLayer.tt !== undefined && nextLayer.tt !== 0) {
                    isMatteForNextLayer = true;
                }
            }

            // If this layer mathematically masks the next layer, it is strictly invisible in editor space.
            if (isMatteForNextLayer) {
                continue;
            }

            if (classification === 'structural' && layer.ty === 0) {
                // It's a Precomp!
                const refId = layer.refId;
                const precompAsset = lottieData.assets?.find((a: any) => a.id === refId);

                if (precompAsset && precompAsset.layers) {
                    // Recursively digest inner layers
                    const newParentChain = [...parentChain, layer.nm || `Precomp_${refId}`];
                    // Lottie mapping is "assets[index]" instead of "layers[index]"
                    const assetIndex = lottieData.assets.indexOf(precompAsset);
                    const newPathPrefix = `assets[${assetIndex}].layers`;

                    processLayers(
                        precompAsset.layers,
                        newParentChain,
                        refId,
                        newPathPrefix,
                        frameIn,
                        frameOut
                    );
                }
            } else if (classification === 'visual') {
                // It's a fully renderable VisualAsset

                // Re-identify type explicitly 
                let assetType: 'shape' | 'image' | 'text' = 'shape';
                if (layer.ty === 2) assetType = 'image';
                if (layer.ty === 5) assetType = 'text';

                // Check if this layer visually uses a matte (target)
                const hasMatte = (layer.tt !== undefined && layer.tt !== 0);

                let cleanName = layer.nm || 'Unnamed Layer';
                if (cleanName.startsWith('#')) cleanName = cleanName.substring(1);

                const asset: VisualAsset = {
                    id: `${context}__${layer.ind || i}`, // Unique deterministic ID
                    name: cleanName,
                    type: assetType,

                    frameIn: frameIn,
                    frameOut: frameOut,
                    alwaysVisible: frameIn <= 0 && frameOut >= globalTotalFrames,
                    totalFrames: globalTotalFrames,

                    // Defaults (we will parse these properly in Phase 3 & 4)
                    colors: [],
                    imageRef: layer.refId || null,
                    textContent: null, // text parsing comes later

                    transform: { dx: 0, dy: 0, sx: 1, sy: 1, opacity: 100 },

                    _layerPath: layerPath,
                    _layerId: layer.ind?.toString() || `${i}`,
                    _context: context,
                    _parentChain: parentChain,
                    _originalLayer: layer,
                    hasMatte: hasMatte
                };

                assets.push(asset);
            }
            // IF invisible or non-precomp structural, do nothing.
        }
    }

    // Start recursion at root
    const rootIn = lottieData.ip || 0;
    const rootOut = lottieData.op || globalTotalFrames;

    processLayers(lottieData.layers, [], 'root', 'layers', rootIn, rootOut);

    // We should sort them exactly as they would render (technically bottom up in AE = end of array)
    // Let's sort simply by frameIn ascending, then preservation of original ind (if available)
    return assets.sort((a, b) => {
        if (a.frameIn === b.frameIn) {
            return parseInt(a._layerId) - parseInt(b._layerId);
        }
        return a.frameIn - b.frameIn;
    });
}
