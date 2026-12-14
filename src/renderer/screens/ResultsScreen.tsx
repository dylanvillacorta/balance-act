import React, { useEffect, useMemo, useState } from 'react';
import {
  AREA_IDS,
  buildFeedback,
  formatDuration,
  formatSeconds,
  getClosureCopy,
} from '../../logic';
import { GameRecord } from '../../shared/types';
import { DarkEnterButton } from '../components/DarkEnterButton';
import { EvolutionChart } from '../components/EvolutionChart';
import { ScreenHeader } from '../components/ScreenHeader';
import { AREA_META, getCardSummary } from '../lib/logicAdapters';

export interface ResultsScreenProps {
  game: GameRecord | null;
  onBackToMenu: () => void;
  onPlayAgain: () => void;
}

function formatDeltaSigned(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return String(n);
  return '+0';
}

export function ResultsScreen({
  game,
  onBackToMenu,
  onPlayAgain,
}: ResultsScreenProps): React.ReactElement {
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('.results-detail-screen h1, .results-screen h1');
    if (heading) {
      if (!heading.hasAttribute('tabindex')) {
        heading.setAttribute('tabindex', '-1');
      }
      heading.focus();
    }
  }, [showDetail]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (showDetail) {
          setShowDetail(false);
        } else {
          onBackToMenu();
        }
        return;
      }
      if (event.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON') {
          return;
        }
        event.preventDefault();
        onPlayAgain();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToMenu, onPlayAgain, showDetail]);

  const rankedCeded = useMemo(() => {
    if (!game) return [];
    return [...AREA_IDS]
      .sort((a, b) => game.cededCounts[b] - game.cededCounts[a])
      .map((area) => ({ area, count: game.cededCounts[area] }));
  }, [game]);

  if (!game) {
    return (
      <main className="screen results-screen">
        <ScreenHeader title="Resultados" />
        <div className="screen-content">
          <p>No hay una partida seleccionada para mostrar.</p>
        </div>
        <footer className="screen-footer">
          <button type="button" className="btn btn-coral" onClick={onBackToMenu}>
            Volver al menú
          </button>
        </footer>
      </main>
    );
  }

  const feedback = buildFeedback(game);
  const totalDecisions = game.decisions.length;

  if (showDetail) {
    return (
      <main className="screen results-detail-screen">
        <ScreenHeader title="Detalle de resultados" />

        <div className="screen-content results-detail-content">
          <div className="detail-chips-row">
            <span className="detail-chip detail-chip--teal">
              Ánimo {game.pre.mood} → {game.post?.mood ?? '—'}
            </span>
            <span className="detail-chip detail-chip--danger">
              Estrés {game.pre.stress} → {game.post?.stress ?? '—'}
            </span>
          </div>

          <div className="data-table-wrap results-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sem.</th>
                  <th>Situación</th>
                  <th>Opción elegida</th>
                  <th>Cambios</th>
                  <th>Tras decidir</th>
                </tr>
              </thead>
              <tbody>
                {game.decisions.map((d) => {
                  const summary = getCardSummary(d.cardId, d.side);
                  return (
                    <tr key={`${d.week}-${d.cardId}`}>
                      <td>{d.week}</td>
                      <td>{summary.situation}</td>
                      <td>{summary.optionLabel}</td>
                      <td className="is-nowrap">
                        E {formatDeltaSigned(d.delta.studies)} · A {formatDeltaSigned(d.delta.friends)} · D{' '}
                        {formatDeltaSigned(d.delta.rest)}
                      </td>
                      <td className="is-nowrap">
                        {d.after.studies} · {d.after.friends} · {d.after.rest}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="results-detail-note">
            No hay una forma correcta de repartir el tiempo; lo útil es notar hacia dónde se inclinan tus decisiones.
          </p>
        </div>

        <footer className="screen-footer">
          <button type="button" className="btn btn-coral" onClick={onBackToMenu}>
            Volver al menú
          </button>
          <div className="screen-footer-right">
            <button
              type="button"
              className="btn btn-beige"
              onClick={() => setShowDetail(false)}
            >
              Volver a resultados
            </button>
            <DarkEnterButton label="Jugar otra vez" onClick={onPlayAgain} />
          </div>
        </footer>
      </main>
    );
  }

  const closureBadge = getClosureCopy(game).chipLabel;
  const isSemester = game.endReason === 'semester';

  return (
    <main className="screen results-screen">
      <ScreenHeader title="Resultados" />

      <div className="screen-content results-content">
        <div className="results-kpi-grid">
          <div className="results-kpi-card results-kpi-card--primary">
            <div className="results-kpi-card__top">
              <span className="results-kpi-card__value">{game.weeksPlayed}/16</span>
              <span
                className={`results-closure-badge${
                  isSemester ? ' is-semester' : ' is-limit'
                }`}
              >
                {closureBadge}
              </span>
            </div>
            <div className="results-kpi-card__label">semanas sostenidas</div>
          </div>

          <div className="results-kpi-card results-kpi-card--mid">
            <div className="results-kpi-card__value">{formatDuration(game.activeMs)}</div>
            <div className="results-kpi-card__label">Tiempo de partida</div>
          </div>

          <div className="results-kpi-card">
            <div className="results-kpi-card__value">
              {formatSeconds(game.meanDecisionMs)}
            </div>
            <div className="results-kpi-card__label">Tiempo medio por decisión</div>
          </div>
        </div>

        <div className="results-body-grid">
          <section className="results-chart-card" aria-label="Evolución por semana">
            <h2 className="results-card-title">Evolución por semana</h2>
            <EvolutionChart decisions={game.decisions} />
          </section>

          <div className="results-right-col">
            <section className="results-ceded-card">
              <h2 className="results-card-title">
                Veces que una decisión hizo bajar cada área ({totalDecisions} decisiones):
              </h2>
              <div className="results-ceded-list">
                {rankedCeded.map(({ area, count }) => {
                  const pct =
                    totalDecisions > 0
                      ? Math.min(100, Math.round((count / totalDecisions) * 100))
                      : 0;
                  const meta = AREA_META[area];
                  return (
                    <div key={area} className="results-ceded-row">
                      <span
                        className="results-ceded-row__name"
                        style={{ color: meta.colorToken }}
                      >
                        {meta.name}
                      </span>
                      <div className="results-ceded-row__track" aria-hidden="true">
                        <div
                          className="results-ceded-row__fill"
                          style={{ width: `${pct}%`, backgroundColor: meta.colorToken }}
                        />
                      </div>
                      <span className="results-ceded-row__val">
                        {count} de {totalDecisions}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="results-rebalance">
                Decisiones de reequilibrio: {game.rebalanceCount}
              </div>
            </section>

            <section className="results-feedback-card">
              <h2 className="results-card-title">Retroalimentación</h2>
              <p className="results-feedback-main">{feedback.fullText}</p>
              <p className="results-feedback-question">Para pensar: {feedback.question}</p>
            </section>
          </div>
        </div>
      </div>

      <footer className="screen-footer">
        <button type="button" className="btn btn-coral" onClick={onBackToMenu}>
          Volver al menú
        </button>
        <div className="screen-footer-right">
          <button
            type="button"
            className="btn btn-beige"
            onClick={() => setShowDetail(true)}
          >
            Ver detalle
          </button>
          <DarkEnterButton label="Jugar otra vez" onClick={onPlayAgain} />
        </div>
      </footer>
    </main>
  );
}
