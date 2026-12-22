import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { FLAG_GROUP_LABELS } from '../../engine/redFlags';
import { useAdmin } from '../AdminApp';
import { RangeBar } from '../components/RangeBar';
import { useAdminData } from '../components/useAdminData';

const SEX: Record<string, string> = { male: 'ชาย', female: 'หญิง' };

/**
 * Red flags recorded by the system, grouped by type. Staff open this when they
 * need it: there is no queue to clear and nothing to acknowledge. The routing
 * destination comes from the backend (flag_routes).
 */
export function FlagsPage() {
  const { range } = useAdmin();
  const [group, setGroup] = useState<string>('');
  const { data, error } = useAdminData(() => adminApi.flags(range, group || undefined), [range.from, range.to, group]);
  const total = data?.countsByGroup.reduce((s, r) => s + r.count, 0) ?? 0;
  const tabs = [{ key: '', label: 'ทั้งหมด', count: total }, ...(data?.countsByGroup ?? [])];

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>รายงาน red flag</h1>
          <p className="adm-muted">ระบบบันทึกอัตโนมัติเมื่อพบความเสี่ยงที่ควรส่งต่อ · แยกตามกลุ่ม · ไม่ต้องกดรับทราบ</p>
        </div>
        <RangeBar exportKind="flags" group={group || undefined} />
      </header>

      <div className="adm-tabs" role="tablist" aria-label="กลุ่ม red flag">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={group === t.key}
            className={group === t.key ? 'active' : ''}
            onClick={() => setGroup(t.key)}
          >
            {t.label} <span>{t.count}</span>
          </button>
        ))}
      </div>

      {error && <p className="adm-error" role="alert">{error}</p>}
      {!data && !error && <p className="adm-muted">กำลังโหลด…</p>}
      {data && data.items.length === 0 && <p className="adm-muted">ไม่มี red flag ในช่วงวันที่ที่เลือก</p>}
      {data && data.items.length > 0 && (
        <section className="adm-panel adm-table">
          <table>
            <thead>
              <tr>
                <th>วันที่</th>
                <th>เลขคัดกรอง</th>
                <th>อายุ / เพศ</th>
                <th>กลุ่ม</th>
                <th>สิ่งที่พบ</th>
                <th>แนวทางที่แนะนำ</th>
                <th>ส่งต่อไปยัง</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((f) => (
                <tr key={f.flagId}>
                  <td>
                    {new Date(f.submittedAt).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="adm-mono">{f.screeningId}</td>
                  <td>
                    {f.ageYears ?? '-'} / {(f.sex && SEX[f.sex]) ?? '-'}
                  </td>
                  <td>
                    <span className={`adm-chip ${f.flagGroup}`}>
                      {FLAG_GROUP_LABELS[f.flagGroup as keyof typeof FLAG_GROUP_LABELS]?.th ?? f.flagGroup}
                    </span>
                  </td>
                  <td className="adm-wrap adm-strong">{f.foundTh}</td>
                  <td className="adm-wrap">{f.recommendedActionTh}</td>
                  <td>{f.routedTo ?? <span className="adm-muted">ยังไม่กำหนด</span>}</td>
                  <td>
                    <Link to={`/screenings/${encodeURIComponent(f.screeningId)}`}>ดูผล</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <p className="adm-muted adm-small">ไม่แสดงชื่อในรายงาน เปิดดูรายบุคคลเมื่อกด "ดูผล" · รหัสกฎของแต่ละ flag อยู่ในไฟล์ส่งออก</p>
    </>
  );
}
