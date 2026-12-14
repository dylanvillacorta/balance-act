import React from 'react';
import { AREA_IDS } from '../../logic';
import { AreaId, DecisionRecord } from '../../shared/types';
import { AREA_META } from '../lib/logicAdapters';

export interface EvolutionChartProps {
  decisions: DecisionRecord[];
}

export function EvolutionChart({ decisions }: EvolutionChartProps): React.ReactElement {
  const width = 520;
  const height = 220;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const pointsCount = decisions.length + 1;
  const getX = (index: number) => {
    if (pointsCount <= 1) return padLeft;
    return padLeft + (index / (pointsCount - 1)) * plotW;
  };
  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    return padTop + ((100 - clamped) / 100) * plotH;
  };

  const series: Record<AreaId, number[]> = {
    studies: [50, ...decisions.map((d) => d.after.studies)],
    friends: [50, ...decisions.map((d) => d.after.friends)],
    rest: [50, ...decisions.map((d) => d.after.rest)],
  };

  const yTicks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="evolution-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="evolution-chart__svg"
        role="img"
        aria-label="Gráfico de evolución de Estudios, Amigos y Descanso por semana"
      >
        {yTicks.map((tick) => {
          const y = getY(tick);
          const isRiskLine = tick === 20 || tick === 80;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={isRiskLine ? 'var(--color-chart-risk-line)' : 'var(--color-border-soft)'}
                strokeWidth={isRiskLine ? 2 : 1}
              />
              {isRiskLine &&
                Array.from({ length: pointsCount }).map((_, idx) => (
                  <circle key={idx} cx={getX(idx)} cy={y} r={3} fill="var(--color-chart-risk-line)" />
                ))}
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--color-text-main)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {Array.from({ length: pointsCount }).map((_, idx) => (
          <text
            key={idx}
            x={getX(idx)}
            y={height - 6}
            textAnchor="middle"
            fontSize="11"
            fill="var(--color-text-main)"
          >
            {idx === 0 ? 'Inicio' : String(idx)}
          </text>
        ))}

        {AREA_IDS.map((area) => {
          const values = series[area];
          const path = values
            .map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(val).toFixed(1)}`)
            .join(' ');
          const color = AREA_META[area].colorToken;
          return (
            <g key={area}>
              <path d={path} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
              {values.map((val, idx) => (
                <circle key={idx} cx={getX(idx)} cy={getY(val)} r={3.5} fill={color} />
              ))}
            </g>
          );
        })}
      </svg>

      <div className="evolution-chart__legend">
        {AREA_IDS.map((area) => (
          <span key={area} className="evolution-chart__legend-item">
            <span
              className="evolution-chart__swatch"
              style={{ backgroundColor: AREA_META[area].colorToken }}
              aria-hidden="true"
            />
            <span>{AREA_META[area].name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
