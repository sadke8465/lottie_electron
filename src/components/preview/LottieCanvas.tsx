import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useEditorStore } from '../../state/editor-store';
import lottie, { AnimationItem } from 'lottie-web';

// ─── Types ───────────────────────────────────────────────────
type HandleType = 'move' | 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';
interface BBox { x: number; y: number; w: number; h: number }

const LottieCanvas: React.FC = () => {
    // ─── Direct lottie-web control instead of lottie-react wrapper ───
    const animContainerRef = useRef<HTMLDivElement>(null);
    const animRef = useRef<AnimationItem | null>(null);
    const loadedDataRef = useRef<any>(null); // Track what data is currently loaded

    const modifiedLottieData = useEditorStore(state => state.modifiedLottieData);
    const zoomLevel = useEditorStore(state => state.zoomLevel);
    const isPlaying = useEditorStore(state => state.isPlaying);
    const currentFrame = useEditorStore(state => state.currentFrame);
    const hoveredColorHex = useEditorStore(state => state.hoveredColorHex);
    const hoveredImageAssetId = useEditorStore(state => state.hoveredImageAssetId);
    const hoveredAssetId = useEditorStore(state => state.hoveredAssetId);
    const selectedAssetId = useEditorStore(state => state.selectedAssetId);
    const setSelectedAssetId = useEditorStore(state => state.setSelectedAssetId);
    const setActiveTab = useEditorStore(state => state.setActiveTab);
    const designTokens = useEditorStore(state => state.designTokens);
    const rawLottieData = useEditorStore(state => state.rawLottieData);

    const setTotalFrames = useEditorStore(state => state.setTotalFrames);
    const setFrame = useEditorStore(state => state.setFrame);
    const canvasWidth = useEditorStore(state => state.canvasWidth);
    const canvasHeight = useEditorStore(state => state.canvasHeight);

    // ─── Bounding Boxes (React state — only updated on selection/hover/frame changes) ───
    const [selectionBBox, setSelectionBBox] = useState<BBox | null>(null);
    const [hoverBBox, setHoverBBox] = useState<BBox | null>(null);

    // ─── Drag State (ALL in refs — ZERO React re-renders during drag) ───
    const isDraggingRef = useRef(false);
    const dragTypeRef = useRef<HandleType | null>(null);
    const dragStartRef = useRef({
        x: 0, y: 0, initialTx: 0, initialTy: 0, initialSx: 1, initialSy: 1,
        originX: 0, originY: 0,
        initialBBox: null as BBox | null,
    });
    // We keep a thin React state just for the overlay rendering (handles vs no handles)
    const [isDragging, setIsDragging] = useState(false);

    // ─── DOM refs for direct mutation during drag (no React) ───
    const containerRef = useRef<HTMLDivElement>(null);
    const ghostRef = useRef<HTMLDivElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const selectionOverlayRef = useRef<HTMLDivElement>(null);

    // ──────────────────────────────────────────────────────────
    // Lottie-web lifecycle: load animation imperatively, only
    // tear down + rebuild when modifiedLottieData reference changes
    // ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!modifiedLottieData || !animContainerRef.current) return;

        // Skip if we already have this exact object loaded
        if (loadedDataRef.current === modifiedLottieData) return;
        loadedDataRef.current = modifiedLottieData;

        // Destroy previous instance
        if (animRef.current) {
            animRef.current.destroy();
            animRef.current = null;
        }

        // Preserve play state across reloads
        const wasPlaying = useEditorStore.getState().isPlaying;
        const prevFrame = useEditorStore.getState().currentFrame;

        const anim = lottie.loadAnimation({
            container: animContainerRef.current,
            renderer: 'svg',
            loop: true,
            autoplay: false,
            animationData: modifiedLottieData,
        });

        animRef.current = anim;

        anim.addEventListener('DOMLoaded', () => {
            const total = anim.getDuration(true) || 1;
            setTotalFrames(total);

            // Restore play position
            if (wasPlaying) {
                anim.goToAndStop(prevFrame, true);
                anim.play();
            } else {
                anim.goToAndStop(prevFrame, true);
            }

            anim.addEventListener('enterFrame', (e: any) => {
                if (useEditorStore.getState().isPlaying) {
                    setFrame(Math.floor(e.currentTime));
                }
            });

            // Tag SVG layer elements for click/hover/selection
            const container = animContainerRef.current;
            if (!container) return;
            const svg = container.querySelector('svg');
            if (svg) svg.classList.add('lottie-renderer-root');

            const animItem = anim as any;
            if (!animItem?.renderer?.elements) return;

            const tagElements = (elements: any[], context: string) => {
                if (!elements || !Array.isArray(elements)) return;
                for (let i = 0; i < elements.length; i++) {
                    const el = elements[i];
                    if (!el) continue;
                    const layerInd = el.data?.ind !== undefined ? el.data.ind : i;
                    const assetId = `${context}__${layerInd}`;
                    const baseElement = el.layerElement || el.baseElement;
                    if (baseElement && baseElement.tagName?.toLowerCase() === 'g') {
                        baseElement.classList.add('lottie-layer');
                        baseElement.classList.add(`lottie-layer-${assetId}`);
                        baseElement.dataset.assetId = assetId;
                    }
                    if (el.elements && el.data?.refId) {
                        tagElements(el.elements, el.data.refId);
                    }
                }
            };
            tagElements(animItem.renderer.elements, 'root');
        });

        return () => {
            anim.destroy();
            animRef.current = null;
            loadedDataRef.current = null;
        };
    }, [modifiedLottieData, setTotalFrames, setFrame]);

    // ──────────────────────────────────────────────────────────
    // Sync play/pause
    // ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!animRef.current) return;
        if (isPlaying) { animRef.current.play(); } else { animRef.current.pause(); }
    }, [isPlaying]);

    useEffect(() => {
        if (!animRef.current) return;
        if (!isPlaying) { animRef.current.goToAndStop(currentFrame, true); }
    }, [currentFrame, isPlaying]);

    // ──────────────────────────────────────────────────────────
    // Canvas Highlighting (dimming layers on hover)
    // ──────────────────────────────────────────────────────────
    useEffect(() => {
        const container = animContainerRef.current;
        if (!container) return;
        const svg = container.querySelector('svg');
        if (!svg) return;

        const oldSelected = container.querySelectorAll('.lottie-layer-selected');
        oldSelected.forEach((el: Element) => el.classList.remove('lottie-layer-selected'));

        if (selectedAssetId) {
            const allLayers = container.querySelectorAll('.lottie-layer');
            allLayers.forEach((el: Element) => {
                if ((el as HTMLElement).dataset.assetId === selectedAssetId) {
                    el.classList.add('lottie-layer-selected');
                }
            });
        }

        if (!hoveredColorHex && !hoveredImageAssetId && !hoveredAssetId) {
            svg.style.opacity = '1';
            container.querySelectorAll('.lottie-layer').forEach((el: Element) => {
                (el as HTMLElement).style.opacity = '';
                (el as HTMLElement).style.transition = '';
            });
            return;
        }

        const matchingAssetIds = new Set<string>();
        if (hoveredColorHex) {
            designTokens.filter(t => t.type === 'color' && t.value === hoveredColorHex)
                .forEach(t => matchingAssetIds.add(t.assetId));
        }
        if (hoveredImageAssetId) matchingAssetIds.add(hoveredImageAssetId);
        if (hoveredAssetId) matchingAssetIds.add(hoveredAssetId);
        if (matchingAssetIds.size === 0) return;

        svg.style.transition = 'opacity 0.2s ease-in-out';
        container.querySelectorAll('.lottie-layer').forEach((el: Element) => {
            const g = el as HTMLElement;
            g.style.transition = 'opacity 0.2s ease-in-out';
            if (matchingAssetIds.has(g.dataset.assetId || '')) {
                g.style.opacity = '1';
                let parent = g.parentElement;
                while (parent && parent.tagName.toLowerCase() === 'g') {
                    parent.style.opacity = '1';
                    parent = parent.parentElement;
                }
            } else {
                g.style.opacity = '0.15';
            }
        });
    }, [hoveredColorHex, hoveredImageAssetId, hoveredAssetId, selectedAssetId, designTokens]);

    // ──────────────────────────────────────────────────────────
    // Bounding Box Engine
    // ──────────────────────────────────────────────────────────
    const calculateBBox = useCallback((targetId: string | null): BBox | null => {
        if (!targetId) return null;
        const container = animContainerRef.current;
        if (!container) return null;

        const g = container.querySelector(`.lottie-layer-${CSS.escape(targetId)}`) as SVGGElement | null;
        if (!g) return null;

        const containerRect = container.getBoundingClientRect();
        const shapeElements = g.querySelectorAll('path, rect, ellipse, circle, polygon, polyline, image');

        if (shapeElements.length === 0) {
            const rect = g.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return null;
            return {
                x: (rect.left - containerRect.left) / zoomLevel,
                y: (rect.top - containerRect.top) / zoomLevel,
                w: rect.width / zoomLevel,
                h: rect.height / zoomLevel,
            };
        }

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        let found = false;
        shapeElements.forEach(shape => {
            const rect = shape.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                minX = Math.min(minX, rect.left);
                minY = Math.min(minY, rect.top);
                maxX = Math.max(maxX, rect.right);
                maxY = Math.max(maxY, rect.bottom);
                found = true;
            }
        });
        if (!found) return null;
        return {
            x: (minX - containerRect.left) / zoomLevel,
            y: (minY - containerRect.top) / zoomLevel,
            w: (maxX - minX) / zoomLevel,
            h: (maxY - minY) / zoomLevel,
        };
    }, [zoomLevel]);

    useEffect(() => {
        if (isDraggingRef.current) return; // Skip recalc during drag — we use CSS overrides
        const effectiveHoverId = (hoveredAssetId || hoveredImageAssetId) &&
            (hoveredAssetId || hoveredImageAssetId) !== selectedAssetId
            ? (hoveredAssetId || hoveredImageAssetId)
            : null;
        setSelectionBBox(calculateBBox(selectedAssetId));
        setHoverBBox(calculateBBox(effectiveHoverId));
    }, [selectedAssetId, hoveredAssetId, hoveredImageAssetId, currentFrame, zoomLevel, calculateBBox]);

    // ──────────────────────────────────────────────────────────
    // DRAG ENGINE (100% DOM — zero React re-renders)
    // ──────────────────────────────────────────────────────────
    const handlePointerDown = useCallback((e: React.PointerEvent, type: HandleType) => {
        const sid = useEditorStore.getState().selectedAssetId;
        if (!sid || !selectionBBox) return;

        e.stopPropagation();
        e.preventDefault();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);

        isDraggingRef.current = true;
        dragTypeRef.current = type;
        setIsDragging(true); // ONE render to show ghost/tooltip containers

        const td = useEditorStore.getState().transformDiffs[sid] || {};
        dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            initialTx: td.dx || 0,
            initialTy: td.dy || 0,
            initialSx: td.sx ?? 1,
            initialSy: td.sy ?? 1,
            originX: selectionBBox.x + selectionBBox.w / 2,
            originY: selectionBBox.y + selectionBBox.h / 2,
            initialBBox: { ...selectionBBox },
        };

        // Show ghost outline at original position
        if (ghostRef.current && type === 'move') {
            const gb = ghostRef.current;
            gb.style.display = 'block';
            gb.style.left = `${selectionBBox.x}px`;
            gb.style.top = `${selectionBBox.y}px`;
            gb.style.width = `${selectionBBox.w}px`;
            gb.style.height = `${selectionBBox.h}px`;
        }

        // Show tooltip
        if (tooltipRef.current && type === 'move') {
            tooltipRef.current.style.display = 'block';
        }
    }, [selectionBBox]);

    const handlePointerMove = useCallback((e: React.PointerEvent) => {
        if (!isDraggingRef.current || !dragTypeRef.current) return;

        const sid = useEditorStore.getState().selectedAssetId;
        if (!sid) return;

        const zoom = useEditorStore.getState().zoomLevel;
        const dxScreen = e.clientX - dragStartRef.current.x;
        const dyScreen = e.clientY - dragStartRef.current.y;
        const dxLottie = dxScreen / zoom;
        const dyLottie = dyScreen / zoom;

        const svgTarget = document.querySelector(`.lottie-layer-${CSS.escape(sid)}`) as HTMLElement | null;
        const type = dragTypeRef.current;

        if (type === 'move') {
            // Pure CSS translate on the SVG group — instant, GPU-accelerated, zero React
            if (svgTarget) {
                svgTarget.style.transform = `translate(${dxScreen}px, ${dyScreen}px)`;
            }

            // Move the selection overlay to follow
            if (selectionOverlayRef.current && dragStartRef.current.initialBBox) {
                const ib = dragStartRef.current.initialBBox;
                selectionOverlayRef.current.style.left = `${ib.x + dxLottie}px`;
                selectionOverlayRef.current.style.top = `${ib.y + dyLottie}px`;
            }

            // Update tooltip position + text via DOM
            if (tooltipRef.current) {
                tooltipRef.current.style.left = `${e.clientX + 16}px`;
                tooltipRef.current.style.top = `${e.clientY + 16}px`;
                const newDx = dragStartRef.current.initialTx + dxLottie;
                const newDy = dragStartRef.current.initialTy + dyLottie;
                tooltipRef.current.textContent = `X: ${Math.round(newDx * 10) / 10}, Y: ${Math.round(newDy * 10) / 10}`;
            }
        } else {
            // Scale handles
            let scaleX = dragStartRef.current.initialSx;
            let scaleY = dragStartRef.current.initialSy;
            const ib = dragStartRef.current.initialBBox;
            const baseW = ib ? ib.w : 100;
            const baseH = ib ? ib.h : 100;

            if (type.includes('e')) scaleX += (dxLottie / baseW) * 2;
            if (type.includes('w')) scaleX -= (dxLottie / baseW) * 2;
            if (type.includes('s')) scaleY += (dyLottie / baseH) * 2;
            if (type.includes('n')) scaleY -= (dyLottie / baseH) * 2;

            if (!e.shiftKey && type.length === 2) {
                const maxScale = Math.max(Math.abs(scaleX), Math.abs(scaleY));
                scaleX = Math.sign(scaleX) * maxScale;
                scaleY = Math.sign(scaleY) * maxScale;
            }

            if (Math.abs(scaleX) < 0.05) scaleX = 0.05 * Math.sign(scaleX || 1);
            if (Math.abs(scaleY) < 0.05) scaleY = 0.05 * Math.sign(scaleY || 1);

            // CSS scale on the SVG group
            if (svgTarget) {
                const ratioX = scaleX / dragStartRef.current.initialSx;
                const ratioY = scaleY / dragStartRef.current.initialSy;
                svgTarget.style.transformOrigin = `${dragStartRef.current.originX}px ${dragStartRef.current.originY}px`;
                svgTarget.style.transform = `scale(${ratioX}, ${ratioY})`;
            }

            // Resize the selection overlay to reflect the new scale
            if (selectionOverlayRef.current && ib) {
                const ratioX = scaleX / dragStartRef.current.initialSx;
                const ratioY = scaleY / dragStartRef.current.initialSy;
                const newW = ib.w * ratioX;
                const newH = ib.h * ratioY;
                const cx = ib.x + ib.w / 2;
                const cy = ib.y + ib.h / 2;
                selectionOverlayRef.current.style.left = `${cx - newW / 2}px`;
                selectionOverlayRef.current.style.top = `${cy - newH / 2}px`;
                selectionOverlayRef.current.style.width = `${newW}px`;
                selectionOverlayRef.current.style.height = `${newH}px`;
            }
        }
    }, []);

    const handlePointerUp = useCallback((e: React.PointerEvent) => {
        if (!isDraggingRef.current) return;
        const sid = useEditorStore.getState().selectedAssetId;

        isDraggingRef.current = false;
        const type = dragTypeRef.current;
        dragTypeRef.current = null;

        (e.target as HTMLElement).releasePointerCapture(e.pointerId);

        // Clear CSS overrides on the SVG element
        if (sid) {
            const svgTarget = document.querySelector(`.lottie-layer-${CSS.escape(sid)}`) as HTMLElement | null;
            if (svgTarget) {
                svgTarget.style.transform = '';
                svgTarget.style.transformOrigin = '';
            }
        }

        // Hide ghost + tooltip
        if (ghostRef.current) ghostRef.current.style.display = 'none';
        if (tooltipRef.current) tooltipRef.current.style.display = 'none';

        // NOW commit to Zustand — one single write
        // setTransformDiff (without omitUndo) handles pushUndo + _internalRebuild internally
        if (sid) {
            const zoom = useEditorStore.getState().zoomLevel;
            const dxScreen = e.clientX - dragStartRef.current.x;
            const dyScreen = e.clientY - dragStartRef.current.y;
            const dxLottie = dxScreen / zoom;
            const dyLottie = dyScreen / zoom;

            if (type === 'move') {
                useEditorStore.getState().setTransformDiff(sid, {
                    dx: dragStartRef.current.initialTx + dxLottie,
                    dy: dragStartRef.current.initialTy + dyLottie,
                });
            } else if (type) {
                let scaleX = dragStartRef.current.initialSx;
                let scaleY = dragStartRef.current.initialSy;
                const ib = dragStartRef.current.initialBBox;
                const baseW = ib ? ib.w : 100;
                const baseH = ib ? ib.h : 100;

                if (type.includes('e')) scaleX += (dxLottie / baseW) * 2;
                if (type.includes('w')) scaleX -= (dxLottie / baseW) * 2;
                if (type.includes('s')) scaleY += (dyLottie / baseH) * 2;
                if (type.includes('n')) scaleY -= (dyLottie / baseH) * 2;

                if (!e.shiftKey && type.length === 2) {
                    const maxScale = Math.max(Math.abs(scaleX), Math.abs(scaleY));
                    scaleX = Math.sign(scaleX) * maxScale;
                    scaleY = Math.sign(scaleY) * maxScale;
                }
                if (Math.abs(scaleX) < 0.05) scaleX = 0.05 * Math.sign(scaleX || 1);
                if (Math.abs(scaleY) < 0.05) scaleY = 0.05 * Math.sign(scaleY || 1);

                useEditorStore.getState().setTransformDiff(sid, { sx: scaleX, sy: scaleY });
            }
        }

        setIsDragging(false); // ONE render to update overlay state
    }, []);

    // ──────────────────────────────────────────────────────────
    // Canvas Click (select layer or deselect)
    // ──────────────────────────────────────────────────────────
    const handleCanvasClick = (e: React.MouseEvent) => {
        if (isDraggingRef.current) return;
        let target = e.target as HTMLElement | null;
        while (target && target.tagName.toLowerCase() !== 'svg') {
            if (target.classList.contains('lottie-layer') && target.dataset.assetId) {
                setSelectedAssetId(target.dataset.assetId);
                setActiveTab('assets');
                setTimeout(() => {
                    const card = document.getElementById(`asset-card-${target?.dataset.assetId}`);
                    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
                return;
            }
            target = target.parentElement;
        }
        setSelectedAssetId(null);
    };

    // ──────────────────────────────────────────────────────────
    // Render
    // ──────────────────────────────────────────────────────────
    return (
        <div
            className="relative bg-white shadow-lg rounded-sm flex items-center justify-center cursor-default"
            onClick={handleCanvasClick}
            style={{
                width: modifiedLottieData?.w ? `${modifiedLottieData.w}px` : '400px',
                height: modifiedLottieData?.h ? `${modifiedLottieData.h}px` : '400px',
            }}
        >
            {modifiedLottieData ? (
                <>
                    {/* Inner Pan/Zoom Container */}
                    <div
                        className="absolute inset-0 flex items-center justify-center transition-transform"
                        style={{
                            transform: `scale(${zoomLevel})`,
                            transformOrigin: 'center center'
                        }}
                    >
                        {/* Lottie Document Bounds */}
                        <div
                            ref={containerRef}
                            className="relative bg-white shadow-md border border-black/5"
                            style={{
                                width: canvasWidth || (rawLottieData ? rawLottieData.w : 800),
                                height: canvasHeight || (rawLottieData ? rawLottieData.h : 600)
                            }}
                        >
                            {/* lottie-web renders SVG directly into this div */}
                            <div
                                ref={animContainerRef}
                                style={{ width: '100%', height: '100%' }}
                                className={hoveredAssetId || hoveredImageAssetId ? 'cursor-pointer' : 'cursor-default'}
                            />

                            {/* ── Ghost Outline (hidden by default, shown via DOM during drag) ── */}
                            <div
                                ref={ghostRef}
                                className="absolute pointer-events-none rounded-[2px] border-2 border-dashed border-accent/40 z-10"
                                style={{ display: 'none', opacity: 0.3 }}
                            />

                            {/* ── Coordinate Tooltip (hidden by default, shown via DOM during drag) ── */}
                            <div
                                ref={tooltipRef}
                                className="fixed z-50 bg-surface-2/90 backdrop-blur-md shadow-lg border border-border px-2 py-1 rounded-[4px] text-[10px] text-text-1 font-mono pointer-events-none"
                                style={{ display: 'none' }}
                            />

                            {/* ── Selection Box + 8 Transform Handles ── */}
                            {selectionBBox && (
                                <div
                                    ref={selectionOverlayRef}
                                    className="absolute pointer-events-auto z-20"
                                    style={{
                                        left: selectionBBox.x,
                                        top: selectionBBox.y,
                                        width: selectionBBox.w,
                                        height: selectionBBox.h,
                                        cursor: isDragging ? 'grabbing' : 'grab',
                                    }}
                                    onPointerDown={(e) => handlePointerDown(e, 'move')}
                                    onPointerMove={handlePointerMove}
                                    onPointerUp={handlePointerUp}
                                >
                                    <div
                                        className="absolute inset-0 pointer-events-none border-2 border-accent rounded-[2px]"
                                        style={{ boxShadow: '0 0 0 1px rgba(0,122,255,0.15)' }}
                                    />

                                    {/* Corner handles */}
                                    <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nwse-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'nw')} />
                                    <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-ns-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'n')} />
                                    <div className="absolute -right-1.5 -top-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nesw-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'ne')} />
                                    <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-ew-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'w')} />
                                    <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-ew-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'e')} />
                                    <div className="absolute -left-1.5 -bottom-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nesw-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'sw')} />
                                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-ns-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 's')} />
                                    <div className="absolute -right-1.5 -bottom-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nwse-resize shadow-sm hover:scale-[1.3] transition-transform" onPointerDown={(e) => handlePointerDown(e, 'se')} />
                                </div>
                            )}

                            {/* ── Hover Box ── */}
                            {hoverBBox && !isDragging && (
                                <div
                                    className="absolute pointer-events-none rounded-[4px] border-2 border-dashed border-accent/50 z-10"
                                    style={{
                                        left: hoverBBox.x,
                                        top: hoverBBox.y,
                                        width: hoverBBox.w,
                                        height: hoverBBox.h,
                                        opacity: 0.6,
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-text-3 text-sm flex items-center justify-center h-full w-full border border-dashed border-border flex-col p-6 text-center max-w-[250px]">
                    No animation data parsed
                </div>
            )}
        </div>
    );
};

export default LottieCanvas;
