import { useState } from 'react';
import { Cigarette, Droplet, Pill } from 'lucide-react';
import {
  ChoiceGroup,
  ChoiceTile,
  Counter,
  HotlineCard,
  MascotBubble,
  NumberField,
  NumericChip,
  OptionChip,
  PrimaryButton,
  ScaleButtons,
  SecondaryButton,
  SegmentProgress,
  StageChip,
  StickyActionBar,
  TextLink,
  TimePill,
  TopBar,
} from '../components/kq';

/** Dev-only preview of the UX/UI handoff components (route /kq-gallery, not shipped). */
export function KqGalleryPage() {
  const [age, setAge] = useState<number | null>(45);
  const [weight, setWeight] = useState<number | null>(62.5);
  const [sex, setSex] = useState<string | null>('f');
  const [multi, setMulti] = useState<string[]>(['dm']);
  const [freq, setFreq] = useState<string | null>('2');
  const [stress, setStress] = useState<number | null>(3);
  const [meds, setMeds] = useState(2);

  function toggle(id: string) {
    setMulti((m) => (id === 'none' ? ['none'] : m.filter((x) => x !== 'none').includes(id) ? m.filter((x) => x !== id) : [...m.filter((x) => x !== 'none'), id]));
  }

  return (
    <div style={{ width: '100%', maxWidth: 420, margin: '0 auto', padding: 20, display: 'grid', gap: 20 }}>
      <TopBar backLabel="ย้อนกลับ" onBack={() => {}} stage={<StageChip icon={<Droplet size={18} />}>ด่าน 1/3 · ข้อมูลส่วนตัว</StageChip>} time={<TimePill>~2 นาที</TimePill>} />
      <SegmentProgress total={6} current={3} label="ความคืบหน้าด่าน 1" />
      <MascotBubble hint="ตอบตามที่รู้สึกจริง">เกี่ยวกับคุณ</MascotBubble>

      <NumberField label="อายุ" unit="ปี" value={age} onChange={setAge} min={0} max={120} startAt={30} incrementLabel="เพิ่มอายุ" decrementLabel="ลดอายุ" />
      <NumberField label="น้ำหนัก" unit="กก." value={weight} onChange={setWeight} step={0.5} decimals={1} startAt={60} ruler incrementLabel="เพิ่มน้ำหนัก" decrementLabel="ลดน้ำหนัก" warning="ค่านี้ดูผิดปกติ ตรวจอีกครั้ง" />
      <NumberField label="ส่วนสูง" unit="ซม." accent="blue" value={165} onChange={() => {}} ruler incrementLabel="เพิ่ม" decrementLabel="ลด" />

      <ChoiceGroup columns={2}>
        <ChoiceTile label="หญิง" selected={sex === 'f'} onSelect={() => setSex('f')} icon={<Droplet size={26} />} />
        <ChoiceTile label="ชาย" selected={sex === 'm'} onSelect={() => setSex('m')} icon={<Droplet size={26} />} />
      </ChoiceGroup>

      <ChoiceGroup mode="multi" columns={3}>
        <ChoiceTile mode="multi" label="เบาหวาน" icon={<Droplet size={30} />} selected={multi.includes('dm')} onSelect={() => toggle('dm')} />
        <ChoiceTile mode="multi" label="ยา" icon={<Pill size={30} />} selected={multi.includes('rx')} onSelect={() => toggle('rx')} />
        <ChoiceTile mode="multi" tone="none" label="ไม่มี" selected={multi.includes('none')} onSelect={() => toggle('none')} />
      </ChoiceGroup>

      <ChoiceGroup columns={4}>
        {['0', '1', '2', '3'].map((v) => (
          <NumericChip key={v} value={v} unit="/เดือน" selected={freq === v} onSelect={() => setFreq(v)} />
        ))}
      </ChoiceGroup>
      <ChoiceGroup columns={3}>
        <OptionChip label="ไม่เคย" selected={false} onSelect={() => {}} />
        <OptionChip label="เคย" selected onSelect={() => {}} />
        <OptionChip label="ปัจจุบัน" selected={false} onSelect={() => {}} />
      </ChoiceGroup>

      <ScaleButtons value={stress} onChange={setStress} levelLabel={(n) => `ระดับ ${n}`} lowLabel="น้อย" highLabel="มาก" />
      <Counter icon={<Cigarette size={20} />} label="จำนวนยา" description="ชนิด" value={meds} onChange={setMeds} incrementLabel="เพิ่ม" decrementLabel="ลด" />

      <div data-mode="calm" style={{ background: 'var(--kq-bg)', padding: 16, borderRadius: 16, display: 'grid', gap: 12 }}>
        <SegmentProgress total={4} current={2} label="โหมดสงบ" />
        <ChoiceGroup columns={2}>
          <ChoiceTile label="ไม่เลย" selected onSelect={() => {}} />
          <ChoiceTile label="บ่อย" selected={false} onSelect={() => {}} />
        </ChoiceGroup>
        <HotlineCard title="สายด่วนสุขภาพจิต" hours="24 ชม." />
        <PrimaryButton block>ถัดไป</PrimaryButton>
      </div>

      <PrimaryButton block>เริ่มภารกิจ</PrimaryButton>
      <PrimaryButton block disabled>ถัดไป</PrimaryButton>
      <TextLink>ไม่ยินยอม</TextLink>
      <StickyActionBar>
        <SecondaryButton>ไม่ทราบ</SecondaryButton>
        <PrimaryButton>ถัดไป</PrimaryButton>
      </StickyActionBar>
    </div>
  );
}
