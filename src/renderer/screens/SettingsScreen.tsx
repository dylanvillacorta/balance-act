import React, { useEffect } from 'react';
import { UserSettings } from '../../shared/types';
import { ScreenHeader } from '../components/ScreenHeader';
import { TextSizeSelector } from '../components/TextSizeSelector';
import { ToggleSwitch } from '../components/ToggleSwitch';

export interface SettingsScreenProps {
  settings: UserSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  onOpenGuide: () => void;
}

export function SettingsScreen({
  settings,
  onBack,
  onUpdateSettings,
  onOpenGuide,
}: SettingsScreenProps): React.ReactElement {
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

  const volumePercent = Math.round(settings.audioVolume * 100);

  return (
    <main className="screen settings-screen">
      <ScreenHeader title="Configuración" />

      <div className="screen-content settings-layout">
        <div className="settings-left">
          <div className="settings-card">
            <div className="settings-row">
              <div className="settings-row__info">
                <div className="settings-row__title">Sonido</div>
                <div className="settings-volume-row">
                  <span className="settings-row__sub">Volumen · {volumePercent} %</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.audioVolume}
                    disabled={!settings.audioEnabled}
                    aria-label="Volumen de sonido"
                    className="settings-slider"
                    onChange={(e) =>
                      void onUpdateSettings({ audioVolume: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <ToggleSwitch
                checked={settings.audioEnabled}
                label="Sonido"
                onToggle={(next) => void onUpdateSettings({ audioEnabled: next })}
              />
            </div>

            <div className="settings-row">
              <div className="settings-row__info">
                <div className="settings-row__title">Alto contraste</div>
                <div className="settings-text-size-row">
                  <span className="settings-row__sub">Tamaño de texto</span>
                  <TextSizeSelector
                    value={settings.textSize}
                    onChange={(next) => void onUpdateSettings({ textSize: next })}
                  />
                </div>
              </div>
              <ToggleSwitch
                checked={settings.highContrast}
                label="Alto contraste"
                onToggle={(next) => void onUpdateSettings({ highContrast: next })}
              />
            </div>

            <div className="settings-row settings-row--last">
              <div className="settings-row__info">
                <div className="settings-row__title">Reducir movimiento</div>
                <div className="settings-row__sub">Cartas y medidores sin animación</div>
              </div>
              <ToggleSwitch
                checked={settings.reduceMotion}
                label="Reducir movimiento"
                onToggle={(next) => void onUpdateSettings({ reduceMotion: next })}
              />
            </div>
          </div>

          <p className="settings-note">Se guarda al instante en este perfil</p>
        </div>

        <aside className="settings-guide-card">
          <h2 className="settings-guide-card__title">¿Necesitas un repaso?</h2>
          <p className="settings-guide-card__body">
            Vuelve a las instrucciones antes de tomar tu próxima decisión.
          </p>
          <button
            type="button"
            className="btn btn-dark btn-dark--white settings-guide-card__btn"
            onClick={onOpenGuide}
          >
            Ver instrucciones de nuevo
          </button>
        </aside>
      </div>

      <footer className="screen-footer">
        <button type="button" className="btn btn-coral" onClick={onBack}>
          Volver al menú
        </button>
      </footer>
    </main>
  );
}
