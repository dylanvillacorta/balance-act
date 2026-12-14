import React, { useState } from 'react';
import { UserProfile } from '../../shared/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ScreenHeader } from '../components/ScreenHeader';
import { UserChip } from '../components/UserChip';
import { ResumeState } from '../../logic';

export interface MenuScreenProps {
  activeUser: UserProfile | null;
  resumeState: ResumeState | null;
  onChangeUser: () => void;
  onContinue: () => void;
  onStart: () => void;
  onDiscardAndStartNew: () => Promise<void>;
  onOpenRecords: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
}

const WEEKS = Array.from({ length: 16 }, (_, idx) => idx + 1);

export function MenuScreen({
  activeUser,
  resumeState,
  onChangeUser,
  onContinue,
  onStart,
  onDiscardAndStartNew,
  onOpenRecords,
  onOpenSettings,
  onOpenGuide,
}: MenuScreenProps): React.ReactElement {
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const hasInProgress = resumeState !== null;
  const resumeWeek = resumeState
    ? resumeState.screen === 'GAME'
      ? resumeState.week
      : Math.max(1, resumeState.game.weeksPlayed)
    : 1;
  const highlightedWeek = resumeWeek;

  return (
    <main className="screen menu-screen">
      <ScreenHeader
        isMenu
        rightSlot={
          <UserChip
            userName={activeUser?.name ?? 'Estudiante'}
            onClick={onChangeUser}
          />
        }
      />

      <div className="menu-layout">
        <section className="menu-left" aria-label="Acciones principales">
          <span className="menu-badge">VIDA UNIVERSITARIA</span>
          <h1 className="menu-headline">
            Tu semestre,
            <br />a tu ritmo.
          </h1>
          <p className="menu-lead">
            Estudios, amigos y descanso.
            <br />
            Cada decisión cambia tu semana.
          </p>

          <button
            type="button"
            className="btn btn-primary-wide"
            onClick={hasInProgress ? onContinue : onStart}
          >
            {hasInProgress
              ? `Continuar · Semana ${resumeWeek} de 16`
              : 'Jugar · Empezar semestre'}
          </button>

          <div className="menu-secondary-row">
            {hasInProgress ? (
              <>
                <button
                  type="button"
                  className="btn btn-blue"
                  onClick={() => setConfirmDiscardOpen(true)}
                >
                  Nueva partida
                </button>
                <button type="button" className="btn btn-teal" onClick={onOpenRecords}>
                  Ver avance
                </button>
                <button type="button" className="btn btn-purple" onClick={onOpenSettings}>
                  Configuración
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-teal" onClick={onOpenRecords}>
                  Ver avance
                </button>
                <button type="button" className="btn btn-purple" onClick={onOpenSettings}>
                  Configuración
                </button>
                <button type="button" className="btn btn-coral-sm" onClick={onOpenGuide}>
                  Instrucciones
                </button>
              </>
            )}
          </div>
        </section>

        <section className="menu-right" aria-label="Resumen del semestre">
          <div className="semester-card">
            <div className="semester-card__title">TU SEMESTRE</div>
            <p className="semester-card__sub">16 semanas para practicar el equilibrio.</p>
            <div className="semester-grid">
              {WEEKS.map((week) => {
                const isActive = week === highlightedWeek;
                return (
                  <div
                    key={week}
                    className={`semester-cell${isActive ? ' is-current' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    {String(week).padStart(2, '0')}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="menu-disclaimer">
            Herramienta de entrenamiento y reflexión.
            <br />
            No es una prueba clínica y no hay una prioridad correcta.
          </p>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDiscardOpen}
        title="¿Empezar una partida nueva?"
        message={
          resumeState
            ? `Tienes una partida en la semana ${resumeWeek} de 16. Si empiezas otra, esa partida se descarta y no aparecerá en Ver avance.`
            : ''
        }
        cancelLabel="Continuar la partida"
        confirmLabel="Descartar y empezar"
        cancelTone="dark"
        confirmTone="coral"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          void onDiscardAndStartNew();
        }}
      />
    </main>
  );
}
