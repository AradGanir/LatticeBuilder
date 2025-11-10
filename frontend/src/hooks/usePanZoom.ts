/**
 * Custom hook for pan and zoom functionality
 */

import { useState, useCallback, useRef, MouseEvent, WheelEvent } from 'react';
import type { Transform, Point } from '../types';

export const usePanZoom = () => {
  const [transform, setTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const lastPanPoint = useRef<Point>({ x: 0, y: 0 });

  const startPan = useCallback((e: MouseEvent) => {
    setIsPanning(true);
    lastPanPoint.current = { x: e.clientX, y: e.clientY };
  }, []);

  const pan = useCallback((e: MouseEvent) => {
    if (!isPanning) return;

    const dx = e.clientX - lastPanPoint.current.x;
    const dy = e.clientY - lastPanPoint.current.y;

    setTransform(prev => ({
      ...prev,
      x: prev.x + dx,
      y: prev.y + dy,
    }));

    lastPanPoint.current = { x: e.clientX, y: e.clientY };
  }, [isPanning]);

  const endPan = useCallback(() => {
    setIsPanning(false);
  }, []);

  const zoom = useCallback((e: WheelEvent, centerX: number, centerY: number) => {
    e.preventDefault();

    const delta = -e.deltaY;
    const scaleFactor = delta > 0 ? 1.1 : 0.9;

    setTransform(prev => {
      const newScale = Math.max(0.1, Math.min(5, prev.scale * scaleFactor));

      // Zoom towards mouse position
      const scaleChange = newScale - prev.scale;
      const newX = prev.x - (centerX - prev.x) * (scaleChange / prev.scale);
      const newY = prev.y - (centerY - prev.y) * (scaleChange / prev.scale);

      return {
        x: newX,
        y: newY,
        scale: newScale,
      };
    });
  }, []);

  const resetTransform = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  // Convert screen coordinates to canvas coordinates
  const screenToCanvas = useCallback((screenX: number, screenY: number): Point => {
    return {
      x: (screenX - transform.x) / transform.scale,
      y: (screenY - transform.y) / transform.scale,
    };
  }, [transform]);

  // Convert canvas coordinates to screen coordinates
  const canvasToScreen = useCallback((canvasX: number, canvasY: number): Point => {
    return {
      x: canvasX * transform.scale + transform.x,
      y: canvasY * transform.scale + transform.y,
    };
  }, [transform]);

  return {
    transform,
    isPanning,
    startPan,
    pan,
    endPan,
    zoom,
    resetTransform,
    screenToCanvas,
    canvasToScreen,
  };
};
