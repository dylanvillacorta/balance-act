import React, { useEffect, useState } from 'react';
import { AreaMeter } from '../components/AreaMeter';
import { ScreenHeader } from '../components/ScreenHeader';
import { GuideOrigin } from '../hooks/useAppState';

export interface GuideScreenProps {
  origin: GuideOrigin;
  onBack: () => void;
  onFinish: () => Promise<void>;
}

const STEPS = [
  { number: '01', title: 'OBSERVA' },
  { number: '02', title: 'ELIGE' },
  { number: '03', title: 'APRENDE' },
] as const;

export function GuideScreen({
  origin,
  onBack,
  onFinish,
}: GuideScreenProps): React.ReactElement {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack]);

  const current = STEPS[step];

  return (
    <main className="screen guide-screen">
      <ScreenHeader title="Instrucciones" />

      <div className="screen-content guide-content">
        <div className="guide-step-kicker">PASO {current.number}:</div>
        <h2 className="guide-step-title">{current.title}</h2>

        {step === 0 && (
          <>
            <div className="guide-meters-grid">
              <AreaMeter area="studies" value={50} />
              <AreaMeter area="friends" value={50} />
              <AreaMeter area="rest" value={50} />
            </div>
            <p className="guide-body-strong">
              Cuida tus tres áreas de la vida universitaria, ninguna es más importante que las otras.
            </p>
            <p className="guide-body-muted">
              Las dos marcas de cada medidor señalan la zona de riesgo.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="guide-step2-grid">
              <div className="guide-situation-card">
                <div className="guide-situation-card__title">
                  Situación
                  <br />
                  de la semana
                </div>
                <p className="guide-situation-card__sub">
                  Tómate el tiempo que necesites para decidir.
                </p>
              </div>

              <div className="guide-options-col">
                <div className="guide-option-mock">
                  <span className="guide-arrow-badge" aria-hidden="true">←</span>
                  <span className="guide-option-mock__label">Opción A</span>
                  <span className="guide-option-mock__sep" aria-hidden="true" />
                  <span className="guide-dir-chip">↑sube</span>
                  <span className="guide-dir-chip">↓baja</span>
                </div>
                <div className="guide-option-mock">
                  <span className="guide-arrow-badge" aria-hidden="true">→</span>
                  <span className="guide-option-mock__label">Opción B</span>
                  <span className="guide-option-mock__sep" aria-hidden="true" />
                  <span className="guide-dir-chip">↓baja</span>
                  <span className="guide-dir-chip">= igual</span>
                </div>
              </div>
            </div>
            <p className="guide-body-muted">
              Antes de elegir ves si cada área sube, baja o se mantiene. Después conocerás cuánto cambió.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <div className="guide-outcomes-grid">
              <div className="guide-outcome-card">
                <div className="guide-outcome-card__num">0</div>
                <div className="guide-outcome-card__title">Mínimo</div>
                <div className="guide-outcome-card__sub">Un área se vacía</div>
              </div>
              <div className="guide-outcome-card">
                <div className="guide-outcome-card__num">100</div>
                <div className="guide-outcome-card__title">Máximo</div>
                <div className="guide-outcome-card__sub">Un área se desborda</div>
              </div>
              <div className="guide-outcome-card guide-outcome-card--gold">
                <div className="guide-outcome-card__num">16 / 16</div>
                <div className="guide-outcome-card__title">Semestre</div>
                <div className="guide-outcome-card__sub">Semanas completas</div>
              </div>
            </div>
            <p className="guide-body-strong">Mantén el equilibrio durante 16 semanas.</p>
          </>
        )}
      </div>

      <footer className="screen-footer">
        <button
          type="button"
          className="btn btn-beige"
          onClick={() => {
            if (origin === 'SETTINGS') {
              onBack();
            } else {
              void onFinish();
            }
          }}
        >
          Omitir
        </button>

        <div className="screen-footer-right">
          {step > 0 && (
            <button
              type="button"
              className="btn btn-purple"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              Anterior
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Siguiente
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-gold-action"
              onClick={() => void onFinish()}
            >
              {origin === 'SETTINGS' ? 'Volver a configuración' : 'Empezar'}
            </button>
          )}
        </div>
      </footer>
    </main>
  );
}
