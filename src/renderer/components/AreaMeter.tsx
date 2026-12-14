import React from 'react';
import { getAreaStatus } from '../../logic';
import { AreaId } from '../../shared/types';
import { AREA_META, getAreaStatusLabel } from '../lib/logicAdapters';

export interface AreaMeterProps {
  area: AreaId;
  value: number;
  delta?: number | null;
  variant?: 'card' | 'game';
}

function formatDeltaPill(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta === 0) return '+0';
  return String(delta);
}

export function AreaMeter({
  area,
  value,
  delta,
  variant = 'card',
}: AreaMeterProps): React.ReactElement {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const status = getAreaStatus(clamped);
  const statusLabel = getAreaStatusLabel(status);
  const meta = AREA_META[area];

  const stateClass =
    status === 'min'
      ? 'area-meter--extreme-min'
      : status === 'max'
        ? 'area-meter--extreme-max'
        : status === 'risk_low' || status === 'risk_high'
          ? 'area-meter--risk'
          : `area-meter--${area}`;

  const hasDelta = delta !== undefined && delta !== null;

  return (
    <div
      className={`area-meter ${stateClass}${variant === 'game' ? ' area-meter--game' : ''}`}
      role="meter"
      aria-label={meta.name}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${clamped} de 100, ${statusLabel}`}
    >
      {variant === 'game' ? (
        <div className="area-meter__head">
          <span className="area-meter__name">{meta.name}</span>
          <div className="area-meter__head-right">
            {hasDelta && (
              <span className="area-meter__delta area-meter__delta--game">
                {formatDeltaPill(delta)}
              </span>
            )}
            <span className="area-meter__value area-meter__value--game">{clamped}</span>
          </div>
        </div>
      ) : (
        <>
          <div className="area-meter__head">
            <div className="area-meter__identity">
              <span className={`area-meter__tile area-meter__tile--${area}`} aria-hidden="true">
                {area === 'studies' && (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                    <path
                      d="M6 4.5A2.5 2.5 0 0 1 8.5 2H19v17.5H8.5A2.5 2.5 0 0 0 6 22V4.5z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M6 19.5A2.5 2.5 0 0 1 8.5 17H19v4.5H8.5A2.5 2.5 0 0 1 6 19.5z"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}
              </span>
              <span className="area-meter__name">{meta.name}</span>
            </div>
            {hasDelta && (
              <span className="area-meter__delta">{formatDeltaPill(delta)}</span>
            )}
          </div>

          <div className="area-meter__value-row">
            <span className="area-meter__value">{clamped}</span>
            <span className="area-meter__max">/ 100</span>
          </div>
        </>
      )}

      <div className="area-meter__track" aria-hidden="true">
        <div
          className={`area-meter__fill area-meter__fill--${area}`}
          style={{ width: `${clamped}%` }}
        />
        <span className="area-meter__mark area-meter__mark--low" />
        <span className="area-meter__mark area-meter__mark--high" />
      </div>

      <div className="area-meter__foot">
        <span>0</span>
        <span className="area-meter__status">{statusLabel}</span>
        <span>100</span>
      </div>
    </div>
  );
}
