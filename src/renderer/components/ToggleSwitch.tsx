import React from 'react';

export interface ToggleSwitchProps {
  id?: string;
  checked: boolean;
  label: string;
  ariaLabel?: string;
  onToggle: (next: boolean) => void;
}

export function ToggleSwitch({
  id,
  checked,
  label,
  ariaLabel,
  onToggle,
}: ToggleSwitchProps): React.ReactElement {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? label}
      className="switch-btn"
      onClick={() => onToggle(!checked)}
    >
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      <span className="switch-label">{checked ? 'Activado' : 'Desactivado'}</span>
    </button>
  );
}
