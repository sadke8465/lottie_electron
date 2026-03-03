import { create } from 'zustand';
import { Transform, VisualAsset, DesignToken, ColorGroup, ImageAsset } from '../engine/types';
import { flattenToVisualAssets } from '../engine/flattener';
import { extractDesignTokens, groupColorTokens } from '../engine/token-extractor';
import { buildModifiedData } from '../engine/modifier';

let rebuildRafId: number | null = null;

export interface EditorSnapshot {
    tokenDiffs: Record<string, string>;
    transformDiffs: Record<string, Partial<Transform>>;
    imageOverrides: Record<string, { base64: string; filename: string }>;
    deletedAssetIds: Set<string>;
    hiddenAssetIds: Set<string>;
    soloAssetIds: Set<string>;
}

export interface EditorState {
    // File state
    rawLottieData: any | null;
    modifiedLottieData: any | null;  // Core preview data
    filePath: string | null;
    fileName: string;

    // Parsed Engine State
    visualAssets: VisualAsset[];
    designTokens: DesignToken[];
    colorGroups: ColorGroup[];
    imageAssets: ImageAsset[];

    // Sparse Diffs
    tokenDiffs: Record<string, string>;
    transformDiffs: Record<string, Partial<Transform>>;
    imageOverrides: Record<string, { base64: string; filename: string }>;
    deletedAssetIds: Set<string>;
    hiddenAssetIds: Set<string>;
    soloAssetIds: Set<string>;

    // Canvas dimensions
    canvasWidth: number | null;
    canvasHeight: number | null;
    playbackSpeed: number;

    // UI state
    activeTab: 'colors' | 'images' | 'assets';
    selectedAssetId: string | null;
    hoveredAssetId: string | null;
    hoveredColorHex: string | null;
    hoveredImageAssetId: string | null;
    assetFilter: 'all' | 'now' | 'edited';
    searchQuery: string;
    isExportDialogOpen: boolean;

    // Undo / Redo Stacks
    undoStack: EditorSnapshot[];
    redoStack: EditorSnapshot[];

    // Playback state
    isPlaying: boolean;
    currentFrame: number;
    totalFrames: number;

    // View state
    zoomLevel: number;

    // Actions
    loadFile: (data: any, path: string, name: string) => void;

    // Mutators (with Undo snapshotting)
    setTokenDiff: (path: string, newValue: string) => void;
    setTransformDiff: (assetId: string, transform: Partial<Transform>, omitUndo?: boolean) => void;
    setImageOverride: (assetId: string, base64: string, filename: string) => void;
    toggleDeleteAsset: (assetId: string) => void;
    toggleHideAsset: (assetId: string) => void;
    toggleSoloAsset: (assetId: string) => void;

    // UI Actions
    setActiveTab: (tab: 'colors' | 'images' | 'assets') => void;
    setSelectedAssetId: (id: string | null) => void;
    setHoveredAssetId: (id: string | null) => void;
    setAssetFilter: (filter: 'all' | 'now' | 'edited') => void;
    setHoveredColorHex: (hex: string | null) => void;
    setHoveredImageAssetId: (id: string | null) => void;
    setSearchQuery: (query: string) => void;
    setIsExportDialogOpen: (isOpen: boolean) => void;
    setCanvasDimensions: (width: number, height: number) => void;
    setPlaybackSpeed: (speed: number) => void;

    // Undo System
    pushUndo: () => void;
    undo: () => void;
    redo: () => void;
    _internalRebuild: () => void; // Rebuilds modifiedLottieData
    togglePlay: () => void;
    setFrame: (frame: number) => void;
    setTotalFrames: (total: number) => void;
    setZoom: (level: number) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
    rawLottieData: null,
    modifiedLottieData: null,
    filePath: null,
    fileName: '',

    visualAssets: [],
    designTokens: [],
    colorGroups: [],
    imageAssets: [],

    tokenDiffs: {},
    transformDiffs: {},
    imageOverrides: {},
    deletedAssetIds: new Set(),
    hiddenAssetIds: new Set(),
    soloAssetIds: new Set(),

    canvasWidth: null,
    canvasHeight: null,
    playbackSpeed: 1,

    activeTab: 'colors',
    selectedAssetId: null,
    hoveredAssetId: null,
    hoveredColorHex: null,
    hoveredImageAssetId: null,
    assetFilter: 'all',
    searchQuery: '',
    isExportDialogOpen: false,

    undoStack: [],
    redoStack: [],

    isPlaying: false,
    currentFrame: 0,
    totalFrames: 100, // Default until loaded

    zoomLevel: 1, // 100%

    loadFile: (data, path, name) => {
        try {
            // Very basic sanity check for Lottie validity
            if (!data || typeof data !== 'object' || (!data.v && !data.layers && !data.assets)) {
                throw new Error("Invalid Lottie structure");
            }

            // 1. Flatten visual layers (Phase 2.2)
            const visuals = flattenToVisualAssets(data);

            // 2. Scrape design tokens & grouping (Phase 2.3)
            const tokens = extractDesignTokens(data);
            const groups = groupColorTokens(tokens);

            // 3. Image Assets filter (only fetch assets that have 'p' or 'e' denoting an image payload, ignoring precomp folders)
            const images: ImageAsset[] = data.assets
                ? data.assets.filter((a: any) => a.p !== undefined || a.e !== undefined)
                : [];

            console.group(`ENGINE PARSE: ${name}`);
            console.log(`Visual Assets: ${visuals.length}`);
            console.log(`Design Tokens: ${tokens.length} total`);
            console.log(`  - Colors: ${groups.length} unique swatches`);
            console.log(`  - Images: ${images.length} files`);
            console.log(`  - Texts: ${tokens.filter(t => t.type === 'text').length} nodes`);
            console.groupEnd();

            set({
                rawLottieData: data,
                modifiedLottieData: data,
                filePath: path,
                fileName: name,

                visualAssets: visuals,
                designTokens: tokens,
                colorGroups: groups,
                imageAssets: images,

                canvasWidth: data.w || 800,
                canvasHeight: data.h || 600,

                // Default state resets
                activeTab: 'colors',
                selectedAssetId: null,
                hoveredAssetId: null,
                hoveredColorHex: null,
                hoveredImageAssetId: null,
                assetFilter: 'all',

                // CLEAR ALL MUTATIONS ON LOAD
                tokenDiffs: {},
                transformDiffs: {},
                imageOverrides: {},
                deletedAssetIds: new Set(),
                hiddenAssetIds: new Set(),
                soloAssetIds: new Set(),
                undoStack: [],
                redoStack: [],
                isExportDialogOpen: false,
                searchQuery: '',

                currentFrame: 0,
                isPlaying: true, // Auto-play on load
            });
        } catch (error) {
            console.error("Failed to load Lottie structure:", error);
            throw error;
        }
    },

    _internalRebuild: () => {
        if (rebuildRafId !== null) cancelAnimationFrame(rebuildRafId);
        rebuildRafId = requestAnimationFrame(() => {
            const state = get();
            if (!state.rawLottieData) return;
            const modified = buildModifiedData(
                state.rawLottieData,
                state.tokenDiffs,
                state.transformDiffs,
                state.imageOverrides,
                state.deletedAssetIds,
                state.hiddenAssetIds,
                state.visualAssets,
                state.canvasWidth,
                state.canvasHeight
            );
            set({ modifiedLottieData: modified });
            rebuildRafId = null;
        });
    },

    pushUndo: () => {
        const state = get();
        const snapshot: EditorSnapshot = {
            tokenDiffs: { ...state.tokenDiffs },
            transformDiffs: { ...state.transformDiffs },
            // Don't deep clone image b64 natively here if huge, but shallow record clone is ok
            imageOverrides: { ...state.imageOverrides },
            deletedAssetIds: new Set(state.deletedAssetIds),
            hiddenAssetIds: new Set(state.hiddenAssetIds),
            soloAssetIds: new Set(state.soloAssetIds),
        };

        const newUndoStack = [...state.undoStack, snapshot];
        if (newUndoStack.length > 50) newUndoStack.shift(); // Max 50 undos

        set({ undoStack: newUndoStack, redoStack: [] });
    },

    undo: () => {
        const state = get();
        if (state.undoStack.length === 0) return;

        const currentSnapshot: EditorSnapshot = {
            tokenDiffs: { ...state.tokenDiffs },
            transformDiffs: { ...state.transformDiffs },
            imageOverrides: { ...state.imageOverrides },
            deletedAssetIds: new Set(state.deletedAssetIds),
            hiddenAssetIds: new Set(state.hiddenAssetIds),
            soloAssetIds: new Set(state.soloAssetIds),
        };

        const newUndoStack = [...state.undoStack];
        const prevSnapshot = newUndoStack.pop()!;

        set({
            ...prevSnapshot,
            undoStack: newUndoStack,
            redoStack: [...state.redoStack, currentSnapshot]
        });
        get()._internalRebuild();
    },

    redo: () => {
        const state = get();
        if (state.redoStack.length === 0) return;

        const currentSnapshot: EditorSnapshot = {
            tokenDiffs: { ...state.tokenDiffs },
            transformDiffs: { ...state.transformDiffs },
            imageOverrides: { ...state.imageOverrides },
            deletedAssetIds: new Set(state.deletedAssetIds),
            hiddenAssetIds: new Set(state.hiddenAssetIds),
            soloAssetIds: new Set(state.soloAssetIds),
        };

        const newRedoStack = [...state.redoStack];
        const nextSnapshot = newRedoStack.pop()!;

        set({
            ...nextSnapshot,
            undoStack: [...state.undoStack, currentSnapshot],
            redoStack: newRedoStack
        });
        get()._internalRebuild();
    },

    setTokenDiff: (path: string, newValue: string) => {
        get().pushUndo();
        set(state => ({ tokenDiffs: { ...state.tokenDiffs, [path]: newValue } }));
        get()._internalRebuild();
    },

    setSearchQuery: (s) => set({ searchQuery: s }),

    setIsExportDialogOpen: (o) => set({ isExportDialogOpen: o }),

    setCanvasDimensions: (w, h) => set({ canvasWidth: w, canvasHeight: h }),
    setPlaybackSpeed: (s) => set({ playbackSpeed: s }),

    setTransformDiff: (assetId: string, transform: Partial<Transform>, omitUndo = false) => {
        if (!omitUndo) get().pushUndo();
        set(state => ({
            transformDiffs: {
                ...state.transformDiffs,
                [assetId]: { ...state.transformDiffs[assetId], ...transform }
            }
        }));
        // Only rebuild on commit (omitUndo=false), NOT during mid-drag (omitUndo=true)
        // During drag, CSS transforms on the SVG provide instant visual feedback
        if (!omitUndo) {
            get()._internalRebuild();
        }
    },

    setImageOverride: (assetId: string, base64: string, filename: string) => {
        get().pushUndo();
        set(state => ({
            imageOverrides: { ...state.imageOverrides, [assetId]: { base64, filename } }
        }));
        get()._internalRebuild();
    },

    toggleDeleteAsset: (assetId: string) => {
        get().pushUndo();
        const next = new Set(get().deletedAssetIds);
        if (next.has(assetId)) next.delete(assetId); else next.add(assetId);
        set({ deletedAssetIds: next });
        get()._internalRebuild();
    },

    toggleHideAsset: (assetId: string) => {
        get().pushUndo();
        const next = new Set(get().hiddenAssetIds);
        if (next.has(assetId)) next.delete(assetId); else next.add(assetId);
        set({ hiddenAssetIds: next });
        get()._internalRebuild();
    },

    toggleSoloAsset: (assetId: string) => {
        get().pushUndo();
        const next = new Set(get().soloAssetIds);
        if (next.has(assetId)) next.delete(assetId); else next.add(assetId);
        set({ soloAssetIds: next });
        get()._internalRebuild();
    },

    setActiveTab: (tab) => set({ activeTab: tab }),
    setSelectedAssetId: (id) => set({ selectedAssetId: id }),
    setHoveredAssetId: (id) => set({ hoveredAssetId: id }),
    setAssetFilter: (filter) => set({ assetFilter: filter }),
    setHoveredColorHex: (hex) => set({ hoveredColorHex: hex }),
    setHoveredImageAssetId: (id) => set({ hoveredImageAssetId: id }),

    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

    setFrame: (frame) => set({ currentFrame: frame }),

    setTotalFrames: (total) => set({ totalFrames: total }),

    setZoom: (level) => set({ zoomLevel: Math.max(0.25, Math.min(level, 4)) }), // Clamp between 25% and 400%
}));
