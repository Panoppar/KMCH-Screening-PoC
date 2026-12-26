import { useLanguage } from '../../../i18n/LanguageContext';
import { AD8_INSTRUCTION, AD8_ITEMS, AD8_OPTIONS } from 'kmch-screening-engine/data/ad8Items';
import type { Ad8Response } from 'kmch-screening-engine/types/screening';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { InfoRow } from '../../kq';
import { CircleHelp, Equal, TrendingDown } from 'lucide-react';

export interface Ad8QuestionsProps {
  /** Unique radio-group prefix. */
  name: string;
  answers: Array<Ad8Response | null>;
  onChange: (answers: Array<Ad8Response | null>) => void;
  /** Reword the stem for a carer answering about someone else. */
  about?: 'self' | 'other';
  /** Show only items [from, to) - used to split the list over pages. */
  range?: [number, number];
}

/** The 8 AD8 items. Wording is a placeholder until the official AD8-Thai text is licensed (data/ad8Items.ts). */
export function Ad8Questions({ name, answers, onChange, about = 'self', range }: Ad8QuestionsProps) {
  const { language } = useLanguage();
  const isTh = language === 'th';

  function setAnswer(index: number, value: Ad8Response) {
    const next = [...answers];
    next[index] = value;
    onChange(next);
  }

  const stem =
    about === 'self'
      ? isTh ? AD8_INSTRUCTION.th : AD8_INSTRUCTION.en
      : isTh
        ? `${AD8_INSTRUCTION.th.replace('มีการเปลี่ยนแปลง', 'ผู้สูงอายุมีการเปลี่ยนแปลง')}`
        : AD8_INSTRUCTION.en.replace('has there been', 'has the older person shown');

  return (
    <div>
      {(!range || range[0] === 0) && (
        <InfoRow title={isTh ? 'วิธีตอบ' : 'How to answer'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
          {stem}
        </InfoRow>
      )}
      {AD8_ITEMS.map((item, i) => (!range || (i >= range[0] && i < range[1])) && (
        <FormField required key={item.id} label={`${i + 1}. ${isTh ? item.text.th : item.text.en}`}>
          <RadioGroup
            name={`${name}-${i}`}
            value={answers[i]}
            onChange={(v) => setAnswer(i, v)}
            options={AD8_OPTIONS.map((o) => ({
              value: o.value,
              label: isTh ? o.label.th : o.label.en,
              icon: o.value === 'yes_change' ? <TrendingDown size={18} /> : o.value === 'no_change' ? <Equal size={18} /> : <CircleHelp size={18} />,
            }))}
          />
        </FormField>
      ))}
    </div>
  );
}
