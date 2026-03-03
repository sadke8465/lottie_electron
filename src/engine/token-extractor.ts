import { DesignToken, ColorToken, ColorGroup } from './types';

// ==========================================
// COLOR MATH HELPERS
// ==========================================

export function rgbToHex(r: number, g: number, b: number): string {
    const toHex = (c: number) => {
        // Lottie colors are 0-1
        const hex = Math.round(c * 255).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255
    } : null;
}

export function getHSL(hex: string) {
    const rgb = hexToRgb(hex);
    if (!rgb) return { h: 0, s: 0, l: 0 };

    const r = rgb.r, g = rgb.g, b = rgb.b;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h, s, l };
}

// ==========================================
// EXTRACTION ENGINE
// ==========================================

export function extractDesignTokens(lottieData: any): DesignToken[] {
    const tokens: DesignToken[] = [];

    function processLayer(layer: any, layerPath: string) {
        if (!layer) return;

        // 1. TEXT LAYER (ty=5)
        if (layer.ty === 5) {
            // Text is deeply buried in document data (t.d.k[0].s.t)
            try {
                const textStr = layer.t?.d?.k?.[0]?.s?.t;
                if (textStr) {
                    tokens.push({
                        type: 'text',
                        value: textStr,
                        currentValue: textStr,
                        path: `${layerPath}.t.d.k[0].s.t`,
                        assetId: layer.nm || 'Text Layer',
                        label: 'Text Content',
                        contextLabel: `${layer.nm || 'Text Layer'}`
                    });
                }
            } catch (e) { /* malformed text data, skip */ }
        }

        // 2. IMAGE LAYER (ty=2)
        if (layer.ty === 2 && layer.refId) {
            tokens.push({
                type: 'image',
                value: layer.refId,
                currentValue: layer.refId,
                path: `${layerPath}.refId`,
                assetId: layer.nm || 'Image Layer',
                label: 'Image Source',
                contextLabel: `${layer.nm || 'Image Layer'}`
            });
        }

        // 3. SHAPE LAYER (ty=4) - Deep Geometry Parsing
        if (layer.ty === 4 && layer.shapes) {

            function processShapes(shapes: any[], shapesPath: string, parentName: string) {
                if (!shapes || !Array.isArray(shapes)) return;

                shapes.forEach((item, index) => {
                    const itemPath = `${shapesPath}[${index}]`;
                    const itemName = item.nm || `Shape ${index}`;

                    // RECURSE INTO GROUPS
                    if (item.ty === 'gr' && item.it) {
                        processShapes(item.it, `${itemPath}.it`, item.nm || parentName);
                    }

                    // STANDARD FILL OR STROKE
                    if (item.ty === 'fl' || item.ty === 'st') {
                        if (item.c && item.c.k) {
                            let colorArray = null;

                            // Constant flat color
                            if (typeof item.c.k[0] === 'number') {
                                colorArray = item.c.k;
                            }
                            // Animated color (take first keyframe `s` value)
                            else if (typeof item.c.k[0] === 'object' && item.c.k[0].s) {
                                colorArray = item.c.k[0].s;
                            }

                            if (colorArray && colorArray.length >= 3) {
                                const hex = rgbToHex(colorArray[0], colorArray[1], colorArray[2]);
                                tokens.push({
                                    type: 'color',
                                    value: hex,
                                    currentValue: hex,
                                    path: `${itemPath}.c.k`,
                                    assetId: layer.nm || 'Shape Layer',
                                    label: item.ty === 'fl' ? 'Fill' : 'Stroke',
                                    contextLabel: `${parentName} → ${itemName}`
                                } as ColorToken);
                            }
                        }
                    }

                    // GRADIENTS (gf, gs) - Extract start/stop nodes
                    if ((item.ty === 'gf' || item.ty === 'gs') && item.g && item.g.k && item.g.k.k) {
                        // Gradients are packed in a flat array [stop, r, g, b, stop, r, g, b...]
                        let gradientArray = null;

                        if (typeof item.g.k.k[0] === 'number') {
                            gradientArray = item.g.k.k;
                        } else if (typeof item.g.k.k[0] === 'object' && item.g.k.k[0].s) {
                            gradientArray = item.g.k.k[0].s;
                        }

                        if (gradientArray && Array.isArray(gradientArray)) {
                            // Extract stops
                            // We don't build full gradient token editors yet, but we scrape the raw colors for palettes
                            for (let p = 0; p < gradientArray.length; p += 4) {
                                if (p + 3 < gradientArray.length) {
                                    const r = gradientArray[p + 1];
                                    const g = gradientArray[p + 2];
                                    const b = gradientArray[p + 3];

                                    // Check if valid numbers
                                    if (typeof r === 'number' && typeof g === 'number' && typeof b === 'number') {
                                        const hex = rgbToHex(r, g, b);
                                        tokens.push({
                                            type: 'color',
                                            value: hex,
                                            currentValue: hex,
                                            path: `${itemPath}.g.k.k[${p}]`, // Warning: Editing gradients requires careful unpacking
                                            assetId: layer.nm || 'Shape Layer',
                                            label: `Gradient Stop ${Math.floor(p / 4) + 1}`,
                                            contextLabel: `${parentName} → ${itemName}`
                                        } as ColorToken);
                                    }
                                }
                            }
                        }
                    }
                });
            }

            processShapes(layer.shapes, `${layerPath}.shapes`, layer.nm || 'Shape Layer');
        }
    }

    // 1. Process Main Composition Layers
    if (lottieData.layers && Array.isArray(lottieData.layers)) {
        lottieData.layers.forEach((layer: any, i: number) => {
            processLayer(layer, `layers[${i}]`);
        });
    }

    // 2. Process all Assets (Precomps)
    if (lottieData.assets && Array.isArray(lottieData.assets)) {
        lottieData.assets.forEach((asset: any, aIndex: number) => {
            if (asset.layers && Array.isArray(asset.layers)) {
                asset.layers.forEach((layer: any, lIndex: number) => {
                    processLayer(layer, `assets[${aIndex}].layers[${lIndex}]`);
                });
            }
        });
    }

    return tokens;
}

// ==========================================
// GROUPING & SORTING
// ==========================================

export function groupColorTokens(tokens: DesignToken[]): ColorGroup[] {
    const colorTokens = tokens.filter(t => t.type === 'color') as ColorToken[];

    // Group by standard HEX
    const map = new Map<string, ColorGroup>();

    colorTokens.forEach(token => {
        const hex = token.value.toUpperCase();
        if (!map.has(hex)) {
            map.set(hex, {
                hex,
                count: 0,
                tokens: [],
                assetNames: []
            });
        }

        const group = map.get(hex)!;
        group.count++;
        group.tokens.push(token);
        if (!group.assetNames.includes(token.assetId)) {
            group.assetNames.push(token.assetId);
        }
    });

    const groups = Array.from(map.values());

    // Sort: Highly saturated colors first, then grays sorted by lightness
    return groups.sort((a, b) => {
        const hslA = getHSL(a.hex);
        const hslB = getHSL(b.hex);

        const isColorfulA = hslA.s >= 0.08;
        const isColorfulB = hslB.s >= 0.08;

        if (isColorfulA && !isColorfulB) return -1;
        if (!isColorfulA && isColorfulB) return 1;

        if (isColorfulA && isColorfulB) {
            // Sort colorful ones by Hue primarily, then lightness
            if (Math.abs(hslA.h - hslB.h) > 0.05) {
                return hslA.h - hslB.h;
            }
            return hslB.l - hslA.l;
        }

        // Both are grays: Sort descending by lightness (white to black)
        return hslB.l - hslA.l;
    });
}
