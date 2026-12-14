import React from 'react';

export interface UserChipProps {
  userName: string;
  onClick: () => void;
}

export function UserChip({ userName, onClick }: UserChipProps): React.ReactElement {
  return (
    <button
      type="button"
      className="user-chip"
      onClick={onClick}
      aria-label={`Cambiar usuario, actual: ${userName}`}
    >
      Usuario · {userName}
    </button>
  );
}
