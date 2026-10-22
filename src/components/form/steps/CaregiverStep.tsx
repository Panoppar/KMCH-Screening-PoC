import { useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import type { SelfcareTask } from '../../../types/screening';

export function CaregiverStep() {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  // Only an explicit "nothing to do at home" answer means no self-care need (G1).
  const noneChosen = d.selfcareTasks.includes('none');
  useEffect(() => {
    if (noneChosen && d.selfcareAbility !== 'none_needed') {
      updateField('selfcareAbility', 'none_needed');
    } else if (!noneChosen && d.selfcareAbility === 'none_needed') {
      updateField('selfcareAbility', null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noneChosen]);

  return (
    <div>
      <FormField label={isTh ? 'ท่านอยู่คนเดียวหรือไม่' : 'Do you live alone?'}>
        <RadioGroup
          name="liveAlone"
          value={d.liveAlone}
          onChange={(v) => updateField('liveAlone', v)}
          options={[
            { value: 'no', label: isTh ? 'ไม่ใช่ อยู่กับครอบครัว/ผู้อื่น' : 'No, I live with others' },
            { value: 'yes', label: isTh ? 'ใช่ อยู่คนเดียว' : 'Yes, I live alone' },
          ]}
        />
      </FormField>

      <FormField
        label={
          isTh
            ? 'ถ้าเจ็บป่วย มีคนช่วยดูแล พามาโรงพยาบาล หรือจัดยาให้หรือไม่'
            : 'If unwell, does someone help care for you, take you to hospital, or manage your medication?'
        }
      >
        <RadioGroup
          name="helpWhenSick"
          vertical
          value={d.helpWhenSick}
          onChange={(v) => updateField('helpWhenSick', v)}
          options={[
            { value: 'always', label: isTh ? 'มีเป็นประจำ' : 'Yes, regularly' },
            { value: 'sometimes', label: isTh ? 'มีบางเวลา' : 'Sometimes' },
            { value: 'none', label: isTh ? 'ไม่มี ต้องดูแลตัวเอง' : 'No, I look after myself' },
          ]}
        />
      </FormField>

      <FormField label={isTh ? 'มีสิ่งที่ต้องทำเองที่บ้านเป็นประจำหรือไม่ (เลือกได้หลายข้อ)' : 'Do you regularly do any of these at home? (select all that apply)'}>
        <CheckboxGroup
          vertical
          value={d.selfcareTasks}
          onChange={(v) => updateField('selfcareTasks', withExclusiveNone<SelfcareTask>(d.selfcareTasks, v, 'none'))}
          options={[
            { value: 'none', label: isTh ? 'ไม่มี' : 'None' },
            { value: 'insulin', label: isTh ? 'ฉีดอินซูลิน' : 'Insulin injection' },
            { value: 'glucose_check', label: isTh ? 'เจาะน้ำตาลปลายนิ้ว' : 'Fingerstick glucose check' },
            { value: 'bp_check', label: isTh ? 'วัดความดัน' : 'Blood pressure check' },
            { value: 'wound_care', label: isTh ? 'ทำแผล' : 'Wound care' },
            { value: 'tube_feeding', label: isTh ? 'ให้อาหารทางสาย' : 'Tube feeding' },
            { value: 'other', label: isTh ? 'อื่น ๆ' : 'Other' },
          ]}
        />
      </FormField>

      {d.selfcareTasks.length > 0 && !noneChosen && (
        <FormField label={isTh ? 'ท่านหรือผู้ดูแลทำได้เองหรือไม่' : 'Can you or your caregiver do this yourself?'}>
          <RadioGroup
            name="selfcareAbility"
            value={d.selfcareAbility === 'none_needed' ? null : d.selfcareAbility}
            onChange={(v) => updateField('selfcareAbility', v)}
            options={[
              { value: 'can', label: isTh ? 'ทำได้' : 'Yes, can do it' },
              { value: 'cannot', label: isTh ? 'ทำไม่ได้ หรือไม่มั่นใจ' : 'Cannot, or unsure' },
            ]}
          />
        </FormField>
      )}
    </div>
  );
}
