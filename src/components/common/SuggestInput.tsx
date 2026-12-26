import { useId, useState } from 'react';

export interface SuggestInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Common answers shown as tappable choices; anything else can still be typed. */
  suggestions: string[];
  /** Accessible name of the suggestion list. */
  listLabel: string;
  autoComplete?: string;
}

const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();

/**
 * Text box with suggested answers under it. Typing narrows the suggestions;
 * tapping one fills the box. An answer that is not in the list is kept as typed.
 */
export function SuggestInput({ value, onChange, suggestions, listLabel, autoComplete = 'off' }: SuggestInputProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const q = norm(value);
  const exact = suggestions.some((s) => norm(s) === q);
  // Match on any part of a choice, e.g. "ราชการ" finds "รับราชการ/ข้าราชการบำนาญ".
  const shown = exact ? [] : q ? suggestions.filter((s) => norm(s).includes(q) || q.includes(norm(s).split('/')[0])) : suggestions;

  return (
    <div className="suggest" onFocus={() => setOpen(true)}>
      <input
        type="text"
        className="text-input"
        value={value}
        autoComplete={autoComplete}
        aria-controls={listId}
        onChange={(e) => onChange(e.target.value)}
      />
      {open && shown.length > 0 && (
        <div id={listId} className="suggest-list" role="group" aria-label={listLabel}>
          {shown.map((s) => (
            <button
              key={s}
              type="button"
              className="suggest-chip"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onChange(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
