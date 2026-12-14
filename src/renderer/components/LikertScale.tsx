import React, { useId, useRef } from 'react';

export interface LikertScaleProps {
  title: string;
  value: number | null;
  minLabel: string;
  maxLabel: string;
  onChange: (value: number) => void;
}

const OPTIONS = [1, 2, 3, 4, 5] as const;

export function LikertScale({
  title,
  value,
  minLabel,
  maxLabel,
  onChange,
}: LikertScaleProps): React.ReactElement {
  const labelId = useId();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleOptionKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % OPTIONS.length;
      onChange(OPTIONS[nextIndex]);
      btnRefs.current[nextIndex]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + OPTIONS.length) % OPTIONS.length;
      onChange(OPTIONS[prevIndex]);
      btnRefs.current[prevIndex]?.focus();
    }
  };

  return (
    <div className="likert-card" role="radiogroup" aria-labelledby={labelId}>
      <div id={labelId} className="likert-title">
        {title}
      </div>
      <div className="likert-options">
        {OPTIONS.map((option, index) => {
          const selected = value === option;
          return (
            <button
              key={option}
              ref={(el) => {
                btnRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`likert-opt${selected ? ' is-selected' : ''}`}
              onClick={() => onChange(option)}
              onKeyDown={(e) => handleOptionKeyDown(e, index)}
            >
              {option}
            </button>
          );
        })}
      </div>
      <div className="likert-anchors">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
