import React from 'react';

export interface DarkEnterButtonProps {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  showKbd?: boolean;
  whiteText?: boolean;
}

export function DarkEnterButton({
  label,
  disabled = false,
  onClick,
  showKbd = true,
  whiteText = false,
}: DarkEnterButtonProps): React.ReactElement {
  return (
    <button
      type="button"
      className={`btn btn-dark${whiteText ? ' btn-dark--white' : ''}`}
      disabled={disabled}
      onClick={onClick}
    >
      <span>{label}</span>
      {showKbd && <span className="kbd-badge">Enter</span>}
    </button>
  );
}
