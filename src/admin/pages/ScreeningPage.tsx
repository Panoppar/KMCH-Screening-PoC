import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { FLAG_GROUP_LABELS } from '../../engine/redFlags';
import { arrivalRoute } from '../../api/mapping';
import { useAdminData } from '../components/useAdminData';
import { StaffPlanView } from '../components/StaffPlanView';

const PERSON: Record<string, string> = { student: 'นักศึกษา สจล.', staff: 'บุคลากร สจล.', general: 'บุคคลทั่วไป' };

/** One stored screening for staff: flags, levels, rule ids and service codes. Search by screening id. */
export function ScreeningPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(id ?? '');

  function search(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) navigate(`/screenings/${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>ค้นหาผลคัดกรอง</h1>
          <p className="adm-muted">ค้นด้วยเลขคัดกรอง (screening_id) จากรายงานหรือไฟล์ส่งออก</p>
        </div>
        <form className="adm-search" onSubmit={search}>
          <input aria-label="เลขคัดกรอง" placeholder="เลขคัดกรอง" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" className="adm-btn">
            ค้นหา
          </button>
        </form>
      </header>
      {id && <ScreeningDetail id={id} />}
    </>
  );
}

function ScreeningDetail({ id }: { id: string }) {
  const { data: s, error } = useAdminData(() => adminApi.screening(id), [id]);
  if (error) return <p className="adm-error" role="alert">{error}</p>;
  if (!s) return <p className="adm-muted">กำลังโหลด…</p>;
  const route = arrivalRoute(s.answers);
  return (
    <>
      <section className="adm-panel">
        <h2 className="adm-mono">{s.screeningId}</h2>
        <p className="adm-muted">
          {new Date(s.submittedAt).toLocaleString('th-TH')} · {s.formVersion} · กฎ {s.ruleVersion} · {s.pathway === 'whole' ? 'คัดกรององค์รวม' : `เฉพาะเรื่อง (${s.targetedModule})`}
        </p>
        <p>
          อายุ {s.answers.ageYears ?? '-'} ปี · {s.answers.sex === 'male' ? 'ชาย' : s.answers.sex === 'female' ? 'หญิง' : '-'} ·{' '}
          {(s.answers.personType && PERSON[s.answers.personType]) ?? '-'} ·{' '}
          {route === 'employer' ? `มาตามสัญญา: ${s.answers.employerName || '-'}` : route === 'self' ? 'มาด้วยตนเอง' : '-'}
        </p>
        {s.recommendedPackageCodes.length > 0 && <p>แพ็กเกจที่ระบบแนะนำ: {s.recommendedPackageCodes.join(', ')}</p>}
      </section>

      {s.flags.map((f) => (
        <section key={f.flagId} className="adm-flag">
          <p>
            <span className={`adm-chip ${f.flagGroup}`}>
              {FLAG_GROUP_LABELS[f.flagGroup as keyof typeof FLAG_GROUP_LABELS]?.th ?? f.flagGroup}
            </span>
          </p>
          <p>
            <strong>สิ่งที่พบ:</strong> {f.foundTh}
          </p>
          <p>
            <strong>แนวทางที่แนะนำ:</strong> {f.recommendedActionTh}
          </p>
          <p className="adm-small">
            รหัสกฎ {f.flagCode} · ส่งต่อไปยัง: {f.routedTo ?? 'ยังไม่กำหนด'}
          </p>
        </section>
      ))}

      <section className="adm-panel adm-staffview">
        <StaffPlanView plan={s.carePlan} data={s.answers} pathway={s.pathway} targetedModule={s.targetedModule} />
      </section>
    </>
  );
}
