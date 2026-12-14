import React, { useRef, useState } from 'react';
import { OptionSide } from '../../../shared/types';

export const DRAG_DECISION_THRESHOLD_PX = 80;

export interface SituationCardProps {
  situation: string;
  interactive: boolean;
  reduceMotion: boolean;
  onSwipeDecision: (side: OptionSide) => void;
  onDragHoverSide?: (side: OptionSide | null) => void;
}

export function SituationCard({
  situation,
  interactive,
  reduceMotion,
  onSwipeDecision,
  onDragHoverSide,
}: SituationCardProps): React.ReactElement {
  const startXRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const resetDrag = () => {
    startXRef.current = null;
    pointerIdRef.current = null;
    setDragOffsetX(0);
    onDragHoverSide?.(null);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || event.button !== 0) {
      return;
    }
    startXRef.current = event.clientX;
    pointerIdRef.current = event.pointerId;
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignorar si el entorno de pruebas no soporta pointer capture
      }
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || startXRef.current === null || pointerIdRef.current !== event.pointerId) {
      return;
    }
    const dx = Math.max(-160, Math.min(160, event.clientX - startXRef.current));
    setDragOffsetX(dx);
    if (dx <= -DRAG_DECISION_THRESHOLD_PX) {
      onDragHoverSide?.('left');
    } else if (dx >= DRAG_DECISION_THRESHOLD_PX) {
      onDragHoverSide?.('right');
    } else {
      onDragHoverSide?.(null);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || startXRef.current === null || pointerIdRef.current !== event.pointerId) {
      resetDrag();
      return;
    }
    const dx = event.clientX - startXRef.current;
    resetDrag();
    if (dx <= -DRAG_DECISION_THRESHOLD_PX) {
      onSwipeDecision('left');
    } else if (dx >= DRAG_DECISION_THRESHOLD_PX) {
      onSwipeDecision('right');
    }
  };

  const transformStyle: React.CSSProperties | undefined =
    !reduceMotion && dragOffsetX !== 0
      ? {
          transform: `translateX(${dragOffsetX}px) rotate(${(dragOffsetX / 24).toFixed(2)}deg)`,
          transition: 'none',
        }
      : undefined;

  return (
    <div
      className={`game-situation-card${interactive ? ' is-draggable' : ''}${
        dragOffsetX !== 0 ? ' is-dragging' : ''
      }`}
      style={transformStyle}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={resetDrag}
    >
      <span className="game-situation-badge">SITUACIÓN DE LA SEMANA</span>
      <p className="game-situation-text">{situation}</p>
    </div>
  );
}
