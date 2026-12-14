import React from 'react';
import { AreaId } from '../../shared/types';
import { AREA_META } from '../lib/logicAdapters';

export interface AreaCountCardProps {
  area: AreaId;
  count: number;
  maxCount: number;
  accentColor: 'coral' | 'teal' | 'gold';
}

const ACCENT_HEX: Record<AreaCountCardProps['accentColor'], string> = {
  coral: 'var(--color-coral)',
  teal: 'var(--color-teal)',
  gold: 'var(--color-gold)',
};

export function AreaCountCard({
  area,
  count,
  maxCount,
  accentColor,
}: AreaCountCardProps): React.ReactElement {
  const ratio = maxCount > 0 ? Math.min(100, Math.round((count / maxCount) * 100)) : 0;
  const color = ACCENT_HEX[accentColor];

  return (
    <div className="area-count-card" style={{ borderColor: color }}>
      <div className="area-count-card__top">
        <span className="area-count-card__name">{AREA_META[area].name}</span>
        <span className="area-count-card__count">
          {count} {count === 1 ? 'vez' : 'veces'}
        </span>
      </div>
      <div className="area-count-card__track" aria-hidden="true">
        <div
          className="area-count-card__fill"
          style={{ width: `${ratio}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
