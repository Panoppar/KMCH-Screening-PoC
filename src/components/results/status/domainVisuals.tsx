import {
  Activity,
  Brain,
  Cigarette,
  Droplet,
  Gauge,
  Heart,
  HeartPulse,
  House,
  PersonStanding,
  Pill,
  Scale,
  Stethoscope,
  Users,
  Wine,
  type LucideIcon,
} from 'lucide-react';
import type { DomainIconKey, DomainState, SubItemState } from './types';

export const DOMAIN_ICONS: Record<DomainIconKey, LucideIcon> = {
  sugar: Droplet,
  bp: Gauge,
  hr: HeartPulse,
  complication: Activity,
  adl: PersonStanding,
  weight: Scale,
  meds: Pill,
  selfcare: House,
  caregiver: Users,
  memory: Brain,
  mood: Heart,
  smoking: Cigarette,
  alcohol: Wine,
  other: Stethoscope,
};

interface StateVisual {
  symbol: string;
  label: string;
  /** CSS class suffix used in HealthStatus.module.css (e.g. "good"). */
  key: SubItemState;
  /** Segment fill on the wheel. */
  segmentFill: string;
  /** Icon colour on the wheel segment. */
  segmentIcon: string;
}

/** Colours reference the design tokens (tokens.css) with hex fallbacks. */
export const STATE_VISUAL: Record<SubItemState, StateVisual> = {
  good: {
    symbol: '✓',
    label: 'เรียบร้อย',
    key: 'good',
    segmentFill: 'var(--kq-blue-500, #3BA7E8)',
    segmentIcon: '#FFFFFF',
  },
  attn: {
    symbol: '!',
    label: 'ควรใส่ใจ',
    key: 'attn',
    segmentFill: 'var(--kq-orange-500, #F26B1D)',
    segmentIcon: '#FFFFFF',
  },
  none: {
    symbol: '?',
    label: 'ยังไม่มีข้อมูล',
    key: 'none',
    segmentFill: 'var(--kq-gray-100, #F1F2F4)',
    segmentIcon: 'var(--kq-gray-500, #6B7280)',
  },
  info: {
    symbol: '·',
    label: '',
    key: 'info',
    segmentFill: 'var(--kq-gray-100, #F1F2F4)',
    segmentIcon: 'var(--kq-gray-500, #6B7280)',
  },
};

/** Cards and the "needs attention first" rule: attn → none → good. */
const RANK: Record<DomainState, number> = { attn: 0, none: 1, good: 2 };
export const byAttentionFirst = (a: { state: DomainState }, b: { state: DomainState }) =>
  RANK[a.state] - RANK[b.state];
