import { Accessibility, Brain, Cigarette, Droplet, Factory, Puzzle, Syringe } from 'lucide-react';
import type { TargetedModule } from 'kmch-screening-engine/types/screening';

const ICONS = {
  metabolic: Droplet,
  mental: Brain,
  memory: Puzzle,
  lifestyle: Cigarette,
  adl: Accessibility,
  vaccines: Syringe,
  occupational: Factory,
} as const;

/** Line icon for a stand-alone module (decorative; the module title is always shown next to it). */
export function ModuleIcon({ id, size = 22 }: { id: TargetedModule; size?: number }) {
  const Icon = ICONS[id];
  return <Icon size={size} aria-hidden="true" />;
}
