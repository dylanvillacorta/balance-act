import React from 'react';
import { TextSize } from '../../shared/types';

export interface TextSizeSelectorProps {
  value: TextSize;
  onChange: (next: TextSize) => void;
}

export function TextSizeSelector({
  value,
  onChange,
}: TextSizeSelectorProps): React.ReactElement {
  return (
    <div className="text-size-group" role="radiogroup" aria-label="Tamaño de texto">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'normal'}
        className={`text-size-opt${value === 'normal' ? ' is-active' : ''}`}
        onClick={() => onChange('normal')}
      >
        Normal
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === 'large'}
        className={`text-size-opt${value === 'large' ? ' is-active' : ''}`}
        onClick={() => onChange('large')}
      >
        Grande
      </button>
    </div>
  );
}
