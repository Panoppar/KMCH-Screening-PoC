import type { ReactNode } from 'react';
import { Ban, Check, CircleHelp, X } from 'lucide-react';

/** Picture for the answers that mean the same thing everywhere; anything else gets none unless given. */
export function defaultOptionIcon(value: string): ReactNode | null {
  switch (value) {
    case 'yes':
      return <Check size={18} />;
    case 'no':
      return <X size={18} />;
    case 'unknown':
    case 'unsure':
      return <CircleHelp size={18} />;
    case 'none':
      return <Ban size={18} />;
    default:
      return null;
  }
}
