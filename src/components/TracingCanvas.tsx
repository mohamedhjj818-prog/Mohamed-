import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TracingCanvasProps {
  storageKey: string;
  penColor: string;
  penWidth: number;
  eraser?: boolean;
  enabled: boolean;
  clearSignal: number;
  onHasDrawing?: (hasInk: boolean) => void;
  onStrokeEnd?: () => void;
  className?: string;
}

/**
 * High-DPI HTML5 canvas overlay tuned for phone touch, tablet stylus, and desktop mouse.
 * Normalizes coordinates against CSS transforms (so zoomed flipbook pages stay pixel-accurate),
 * resizes cleanly on screen rotation via ResizeObserver, and persists strokes in localStorage.
 */
export const TracingCanvas: React.FC<TracingCanvasProps> = ({
  storageKey,
  penColor,
  penWidth,
  eraser = false,
  enabled,
  clearSignal,
  onHasDrawing,
  onStrokeEnd,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const hasInkRef = useRef(false);
  const onHasDrawingRef = useRef(onHasDrawing);
  const onStrokeEndRef = useRef(onStrokeEnd);
  const [initialized, setInitialized] = useState(false);

  onHasDrawingRef.current = onHasDrawing;
  onStrokeEndRef.current = onStrokeEnd;

  const resizeCanvasPreservingContent = useCallback(
    (restoreFromStorage: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const logicalW = Math.max(1, Math.round(canvas.clientWidth || canvas.offsetWidth || 1));
      const logicalH = Math.max(1, Math.round(canvas.clientHeight || canvas.offsetHeight || 1));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.round(logicalW * dpr);
      const nextH = Math.round(logicalH * dpr);

      if (!restoreFromStorage && canvas.width === nextW && canvas.height === nextH) {
        return;
      }

      // Snapshot existing strokes before resizing (e.g., on phone rotation)
      let snapshot: string | null = null;
      if (!restoreFromStorage && hasInkRef.current && canvas.width > 0 && canvas.height > 0) {
        try {
          snapshot = canvas.toDataURL('image/png');
        } catch {
          snapshot = null;
        }
      }

      canvas.width = nextW;
      canvas.height = nextH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);

      const src =
        snapshot ||
        (restoreFromStorage && typeof window !== 'undefined'
          ? window.localStorage.getItem(storageKey)
          : null);

      if (src) {
        const img = new Image();
        img.onload = () => {
          const curCtx = canvas.getContext('2d');
          if (!curCtx) return;
          curCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          curCtx.clearRect(0, 0, logicalW, logicalH);
          curCtx.drawImage(img, 0, 0, logicalW, logicalH);
          hasInkRef.current = true;
          onHasDrawingRef.current?.(true);
        };
        img.src = src;
      } else if (restoreFromStorage) {
        hasInkRef.current = false;
        onHasDrawingRef.current?.(false);
      }
    },
    [storageKey]
  );

  // Restore saved drawing on mount / key change & watch viewport resize / rotation
  useEffect(() => {
    resizeCanvasPreservingContent(true);
    setInitialized(true);

    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!drawingRef.current) {
        resizeCanvasPreservingContent(false);
      }
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [resizeCanvasPreservingContent]);

  // Clear canvas when parent bumps clearSignal
  useEffect(() => {
    if (!initialized || clearSignal === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    hasInkRef.current = false;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore storage quota errors
    }
    onHasDrawingRef.current?.(false);
  }, [clearSignal, initialized, storageKey]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const logicalW = canvas.clientWidth || rect.width || 1;
    const logicalH = canvas.clientHeight || rect.height || 1;
    const scaleX = rect.width ? logicalW / rect.width : 1;
    const scaleY = rect.height ? logicalH / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!enabled) return;
    // Prevent phone scrolling / double-tap zoom while drawing
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore on WebViews where pointer capture is unavailable
    }
    drawingRef.current = true;
    const pos = getPos(e);
    lastPointRef.current = pos;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
    ctx.fillStyle = penColor;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, (eraser ? penWidth * 2.4 : penWidth) / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!enabled || !drawingRef.current || !lastPointRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = penColor;
    ctx.lineWidth = eraser ? penWidth * 2.6 : penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPointRef.current = pos;
  };

  const handleUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      window.localStorage.setItem(storageKey, dataUrl);
      if (!eraser) {
        hasInkRef.current = true;
        onHasDrawingRef.current?.(true);
        onStrokeEndRef.current?.();
      }
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className={`touch-none overscroll-none select-none ${enabled ? 'cursor-crosshair' : 'pointer-events-none'} ${className}`}
    />
  );
};
