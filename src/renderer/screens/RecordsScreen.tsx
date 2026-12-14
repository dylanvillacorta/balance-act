import React, { useEffect, useMemo, useState } from 'react';
import {
  AREA_IDS,
  formatDuration,
  formatSeconds,
  formatShortDate,
  getClosureCopy,
} from '../../logic';
import { AreaId, GameRecord } from '../../shared/types';
import { AreaCountCard } from '../components/AreaCountCard';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  formatAreaList,
  getCardSummary,
  getMostCededAreas,
} from '../lib/logicAdapters';

export interface RecordsScreenProps {
  games: GameRecord[];
  onBack: () => void;
}

const ACCENT_BY_RANK = ['coral', 'teal', 'gold'] as const;
const ROW_BAR_COLORS = ['var(--color-gold)', 'var(--color-coral)', 'var(--color-teal)', 'var(--color-area-rest)'];

function formatDeltaSigned(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return String(n);
  return '+0';
}

export function RecordsScreen({ games, onBack }: RecordsScreenProps): React.ReactElement {
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('.records-detail-screen h1, .records-screen h1');
    if (heading) {
      if (!heading.hasAttribute('tabindex')) {
        heading.setAttribute('tabindex', '-1');
      }
      heading.focus();
    }
  }, [selectedGameId]);

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) ?? null,
    [games, selectedGameId],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (selectedGame) {
          setSelectedGameId(null);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack, selectedGame]);

  const completedGames = useMemo(
    () => games.filter((g) => g.status === 'completed'),
    [games],
  );

  const totalCeded = useMemo(() => {
    const totals: Record<AreaId, number> = { studies: 0, friends: 0, rest: 0 };
    for (const game of completedGames) {
      totals.studies += game.cededCounts.studies;
      totals.friends += game.cededCounts.friends;
      totals.rest += game.cededCounts.rest;
    }
    return totals;
  }, [completedGames]);

  const rankedAreas = useMemo(() => {
    return [...AREA_IDS]
      .sort((a, b) => totalCeded[b] - totalCeded[a])
      .map((area) => ({ area, count: totalCeded[area] }));
  }, [totalCeded]);

  const maxAreaCount = rankedAreas[0]?.count ?? 0;
  const topAreas = useMemo(() => getMostCededAreas(totalCeded), [totalCeded]);

  const summarySentence = useMemo(() => {
    if (completedGames.length === 0) {
      return 'Aún no tienes partidas terminadas en este perfil.';
    }
    const countText =
      completedGames.length === 1
        ? 'En tu partida terminada'
        : `En tus ${completedGames.length} partidas terminadas`;
    if (topAreas.length === 0) {
      return `${countText}, equilibraste las tres áreas sin ceder ninguna.`;
    }
    return `${countText}, ${formatAreaList(topAreas)} fue el área que más veces quedó en segundo plano.`;
  }, [completedGames.length, topAreas]);

  if (selectedGame) {
    const decisions = selectedGame.decisions;
    const headline =
      selectedGame.endReason === null
        ? `Partida en curso · semana ${selectedGame.weeksPlayed} de 16`
        : `${getClosureCopy(selectedGame).title.replace(/\.$/, '')} en la semana ${selectedGame.weeksPlayed}`;

    return (
      <main className="screen records-detail-screen">
        <ScreenHeader title="Ver avance" />

        <div className="screen-content records-detail-content">
          <div className="detail-chips-row">
            <span className="detail-chip detail-chip--beige">{headline}</span>
            <span className="detail-chip detail-chip--blue">
              Ánimo {selectedGame.pre.mood} → {selectedGame.post?.mood ?? '—'}
            </span>
            <span className="detail-chip detail-chip--coral">
              Estrés {selectedGame.pre.stress} → {selectedGame.post?.stress ?? '—'}
            </span>
          </div>

          <div className="data-table-wrap records-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sem.</th>
                  <th>Situación</th>
                  <th>Opción elegida</th>
                  <th>Cambios</th>
                  <th>Tras decidir</th>
                  <th>Decisión</th>
                </tr>
              </thead>
              <tbody>
                {decisions.length === 0 ? (
                  <tr>
                    <td colSpan={6}>Esta partida aún no tiene decisiones registradas.</td>
                  </tr>
                ) : (
                  decisions.map((d, idx) => {
                    const summary = getCardSummary(d.cardId, d.side);
                    const minVal = Math.min(d.after.studies, d.after.friends, d.after.rest);
                    const maxVal = Math.max(d.after.studies, d.after.friends, d.after.rest);
                    const statusSuffix =
                      minVal <= 0
                        ? ' Mínimo'
                        : maxVal >= 100
                          ? ' Máximo'
                          : minVal <= 20 || maxVal >= 80
                            ? ' En riesgo'
                            : '';

                    return (
                      <tr key={`${d.week}-${d.cardId}`}>
                        <td
                          className="week-bar-cell"
                          style={{ borderLeft: `4px solid ${ROW_BAR_COLORS[idx % ROW_BAR_COLORS.length]}` }}
                        >
                          {d.week}
                        </td>
                        <td>{summary.situation}</td>
                        <td>{summary.optionLabel}</td>
                        <td className="is-nowrap">
                          E {formatDeltaSigned(d.delta.studies)} · A {formatDeltaSigned(d.delta.friends)} · D{' '}
                          {formatDeltaSigned(d.delta.rest)}
                        </td>
                        <td className={`is-nowrap${minVal <= 0 || maxVal >= 100 ? ' text-teal-strong' : ''}`}>
                          {d.after.studies} · {d.after.friends} · {d.after.rest}
                          {statusSuffix}
                        </td>
                        <td>{formatSeconds(d.decisionMs)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p className="records-detail-meta">
            {formatShortDate(selectedGame.startedAt)} · {selectedGame.weeksPlayed} de 16 semanas
          </p>
        </div>

        <footer className="screen-footer">
          <button
            type="button"
            className="btn btn-purple"
            onClick={() => setSelectedGameId(null)}
          >
            Volver a la lista
          </button>
          <span className="records-footer-hint">
            E: Estudios · A: Amigos · D: Descanso. Se muestran {decisions.length} de{' '}
            {selectedGame.weeksPlayed} semanas.
          </span>
        </footer>
      </main>
    );
  }

  return (
    <main className="screen records-screen">
      <ScreenHeader title="Ver avance" />

      <div className="screen-content records-content">
        <p className="records-summary-line">{summarySentence}</p>

        <div className="area-count-grid">
          {rankedAreas.map((item, idx) => (
            <AreaCountCard
              key={item.area}
              area={item.area}
              count={item.count}
              maxCount={maxAreaCount}
              accentColor={ACCENT_BY_RANK[idx]}
            />
          ))}
        </div>

        <div className="data-table-wrap records-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Semanas</th>
                <th>Cierre</th>
                <th>Más cedida</th>
                <th>Tiempo</th>
                <th>Ánimo</th>
                <th>Estrés</th>
              </tr>
            </thead>
            <tbody>
              {games.length === 0 ? (
                <tr>
                  <td colSpan={8}>Aún no hay partidas registradas en este perfil.</td>
                </tr>
              ) : (
                games.map((game) => {
                  const mostCeded = formatAreaList(getMostCededAreas(game.cededCounts));
                  const statusLabel = game.status === 'in_progress' ? 'EN CURSO' : 'COMPLETADA';
                  const closureLabel = game.status === 'completed' ? getClosureCopy(game).chipLabel : '—';
                  const moodText = `${game.pre.mood} → ${game.post?.mood ?? '—'}`;
                  const stressText = `${game.pre.stress} → ${game.post?.stress ?? '—'}`;

                  return (
                    <tr
                      key={game.id}
                      tabIndex={0}
                      className="is-clickable"
                      aria-label={`Ver detalle de partida del ${formatShortDate(game.startedAt)}`}
                      onClick={() => setSelectedGameId(game.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedGameId(game.id);
                        }
                      }}
                    >
                      <td className="date-cell-coral">{formatShortDate(game.startedAt)}</td>
                      <td>{statusLabel}</td>
                      <td>{game.weeksPlayed} / 16</td>
                      <td>{closureLabel}</td>
                      <td className={game.status === 'completed' ? 'text-coral' : ''}>{mostCeded}</td>
                      <td>{formatDuration(game.activeMs)}</td>
                      <td>{moodText}</td>
                      <td>{stressText}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="screen-footer">
        <button type="button" className="btn btn-coral" onClick={onBack}>
          Volver al menú
        </button>
        <span className="records-footer-hint">Elige una partida para ver sus decisiones.</span>
      </footer>
    </main>
  );
}
