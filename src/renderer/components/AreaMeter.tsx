import React from 'react';
import { AreaId } from '../../shared/types';
import tileAmigosUrl from '../assets/brand/tile-amigos.png';
import tileDescansoUrl from '../assets/brand/tile-descanso.png';
import tileEstudiosUrl from '../assets/brand/tile-estudios.png';
import { AREA_META, getAreaStatus, getAreaStatusLabel } from '../lib/logicAdapters';

const AREA_TILES: Record<AreaId, string> = {
  studies: tileEstudiosUrl,
  friends: tileAmigosUrl,
  rest: tileDescansoUrl,
};

export interface AreaMeterProps {
  area: AreaId;
  value: number;
  delta?: number | null;
}

export function AreaMeter({ area, value, delta }: AreaMeterProps): React.ReactElement {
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

  return (
    <div
      className={`area-meter ${stateClass}`}
      role="meter"
      aria-label={meta.name}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${clamped} de 100, ${statusLabel}`}
    >
      <div className="area-meter__head">
        <div className="area-meter__identity">
          <img className="area-meter__tile" src={AREA_TILES[area]} alt="" aria-hidden="true" />
          <span className="area-meter__name">{meta.name}</span>
        </div>
        {delta !== undefined && delta !== null && (
          <span className="area-meter__delta">
            {delta > 0 ? `+${delta}` : delta === 0 ? '+0' : String(delta)}
          </span>
        )}
      </div>

      <div className="area-meter__value-row">
        <span className="area-meter__value">{clamped}</span>
        <span className="area-meter__max">/ 100</span>
      </div>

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
