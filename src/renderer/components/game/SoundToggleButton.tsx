import React from 'react';

export interface SoundToggleButtonProps {
  enabled: boolean;
  onToggle: () => void;
}

export function SoundToggleButton({
  enabled,
  onToggle,
}: SoundToggleButtonProps): React.ReactElement {
  return (
    <button
      type="button"
      className={`game-sound-btn${enabled ? '' : ' is-muted'}`}
      aria-label={enabled ? 'Silenciar sonido' : 'Activar sonido'}
      aria-pressed={enabled}
      onClick={onToggle}
    >
      {enabled ? (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path
            d="M11 5L6 9H3v6h3l5 4V5z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path
            d="M11 5L6 9H3v6h3l5 4V5z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M16 9l5 6M21 9l-5 6"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}
