import type { HealthStatusData } from '../components/results/status/types';

/**
 * SAMPLE DATA ONLY (copied from the PoC results screen, 13 พ.ย. 2569).
 * Not screening criteria. Real values come from the engine via toHealthStatus().
 * Values in [brackets] are placeholders for answers the form already has.
 * Order = clockwise on the wheel from 12 o'clock.
 */
export const mockHealthStatus: HealthStatusData = {
  profile: { displayName: '[ชื่อจาก LINE]' },
  assessedAtText: '13 พ.ย. 2569',
  assessmentNo: 1,
  domains: [
    {
      id: 'sugar', name: 'น้ำตาลในเลือด', icon: 'sugar', state: 'none', big: '—', unit: 'ตรวจที่ รพ.',
      summary: 'ยังไม่มีผลน้ำตาลหลังงดอาหาร จึงยังประเมินด้านนี้ไม่ได้ แนะนำให้ตรวจที่โรงพยาบาล',
      serviceTitle: 'ตรวจสุขภาพพื้นฐานเพื่อดูความเสี่ยงเบาหวานและความดัน',
      subs: [
        { label: 'น้ำตาลหลังงดอาหาร', value: 'ยังไม่มีผล', state: 'none', note: 'งดอาหาร 8 ชม. แล้วเจาะเลือดที่ รพ. ผลจะขึ้นในหน้านี้' },
        { label: 'ญาติสายตรงเป็นเบาหวาน', value: '[คำตอบ]', state: 'info', note: 'จากคำตอบในด่าน 2' },
        { label: 'ตรวจน้ำตาลประจำปี', value: '[คำตอบ]', state: 'info', note: 'จากคำตอบในด่าน 2' },
      ],
    },
    {
      id: 'bp', name: 'ความดันโลหิต', icon: 'bp', state: 'none', big: '—/—', unit: 'วัดที่จุดคัดกรอง',
      summary: 'ยังไม่มีผลความดัน แนะนำให้วัดที่จุดคัดกรองเมื่อมาโรงพยาบาล',
      serviceTitle: 'ตรวจสุขภาพพื้นฐานเพื่อดูความเสี่ยงเบาหวานและความดัน',
      subs: [
        { label: 'ความดันวันนี้', value: 'ยังไม่ได้วัด', state: 'none', note: 'วัดได้ที่จุดคัดกรอง' },
        { label: 'ตรวจความดันประจำปี', value: '[คำตอบ]', state: 'info', note: 'จากคำตอบในด่าน 2' },
      ],
    },
    {
      id: 'weight', name: 'น้ำหนักและรอบเอว', icon: 'weight', state: 'good', big: '28.2', unit: 'BMI',
      summary: 'อยู่ในเกณฑ์ที่เหมาะสม', // ⚠ copied from PoC — check BMI cut-off in the engine
      subs: [
        { label: 'BMI', value: '28.2', state: 'good', note: 'คำนวณจากน้ำหนักและส่วนสูงที่กรอก' },
        { label: 'น้ำหนัก · ส่วนสูง', value: '[กก.] · [ซม.]', state: 'info', note: 'จากด่าน 1' },
        { label: 'รอบเอว', value: 'วัดที่ รพ.', state: 'none', note: 'เจ้าหน้าที่วัดให้ที่จุดคัดกรอง' },
      ],
    },
    {
      id: 'meds', name: 'การใช้ยา', icon: 'meds', state: 'good', big: '2', unit: 'รายการประจำ',
      summary: 'ใช้ยาประจำ 2 รายการ',
      subs: [
        { label: 'ยาที่ใช้ประจำ', value: '2', state: 'good', note: 'รวมสมุนไพรและอาหารเสริมที่กินทุกวัน' },
        { label: 'นอน รพ. ใน 1 ปี', value: '[ครั้ง]', state: 'info' },
        { label: 'ไปห้องฉุกเฉินใน 1 ปี', value: '[ครั้ง]', state: 'info' },
      ],
    },
    {
      id: 'selfcare', name: 'ดูแลตนเองที่บ้าน', icon: 'selfcare', state: 'good',
      summary: 'ทำสิ่งที่ต้องดูแลที่บ้านได้เอง',
      subs: [
        { label: 'สิ่งที่ต้องทำเองที่บ้าน', value: '[คำตอบ]', state: 'info', note: 'เช่น วัดความดัน เจาะน้ำตาล ทำแผล' },
        { label: 'ทำได้เองหรือไม่', value: 'ทำได้', state: 'good' },
      ],
    },
    {
      id: 'caregiver', name: 'คนช่วยดูแลเมื่อเจ็บป่วย', icon: 'caregiver', state: 'attn',
      summary: 'ตอนนี้ยังไม่มีคนช่วยดูแลเมื่อเจ็บป่วย ทีมงานช่วยประสานแหล่งช่วยเหลือใกล้บ้านให้ได้',
      serviceTitle: 'ทีมดูแลต่อเนื่องจะติดต่อเพื่อช่วยประสานการดูแล',
      subs: [
        { label: 'คนช่วยเมื่อป่วย', value: 'ไม่มี', state: 'attn', note: 'ทีมดูแลต่อเนื่องจะติดต่อเพื่อช่วยประสาน' },
        { label: 'อยู่คนเดียว', value: '[คำตอบ]', state: 'info' },
      ],
    },
    {
      id: 'mood', name: 'อารมณ์และความเครียด', icon: 'mood', state: 'good',
      summary: 'จากคำตอบของคุณ ยังไม่พบสัญญาณที่ต้องกังวล',
      subs: [
        { label: 'คำถามอารมณ์ 2 ข้อ', value: 'เรียบร้อย', state: 'good', note: 'อยากคุยกับใคร โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชม.' },
      ],
    },
  ],
};
