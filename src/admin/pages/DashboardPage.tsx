import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { useAdmin } from '../AdminApp';
import { RangeBar } from '../components/RangeBar';
import { useAdminData } from '../components/useAdminData';
import { BarList, DayBars } from '../components/Charts';

/** Basic numbers from the screenings in the chosen range; everything here can be exported. */
export function DashboardPage() {
  const { range } = useAdmin();
  const { data, error } = useAdminData(() => adminApi.dashboard(range), [range.from, range.to]);
  const n = (v: number) => v.toLocaleString('th-TH');
  const flagTotal = data?.flagsByGroup.reduce((s, r) => s + r.count, 0) ?? 0;
  const recommended = data?.packages.reduce((s, r) => s + r.recommended, 0) ?? 0;
  const handoffs = data?.packages.reduce((s, r) => s + r.handoffs, 0) ?? 0;
  const booked = data?.packages.reduce((s, r) => s + r.booked, 0) ?? 0;

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Dashboard</h1>
          <p className="adm-muted">ตัวเลขเบื้องต้นจากผลคัดกรอง · ส่งออกตามช่วงวันที่ที่เลือก</p>
        </div>
        <RangeBar exportKind="summary" />
      </header>

      {error && <p className="adm-error" role="alert">{error}</p>}
      {!data && !error && <p className="adm-muted">กำลังโหลด…</p>}
      {data && (
        <>
          <div className="adm-kpis">
            <div className="adm-kpi">
              <span>การคัดกรองทั้งหมด</span>
              <strong>{n(data.totalScreenings)}</strong>
            </div>
            <div className="adm-kpi">
              <span>Red flag</span>
              <strong>{n(flagTotal)}</strong>
              <small>{data.flagsByGroup.map((g) => `${g.label} ${g.count}`).join(' · ') || 'ไม่มี'}</small>
            </div>
            <div className="adm-kpi">
              <span>ระบบแนะนำแพ็กเกจ</span>
              <strong>{n(recommended)}</strong>
            </div>
            <div className="adm-kpi">
              <span>กดจองแพ็กเกจ</span>
              <strong>{n(handoffs)}</strong>
              <small>จองสำเร็จ {n(booked)} (ข้อมูลจากระบบนัดหมาย)</small>
            </div>
          </div>

          <div className="adm-row">
            <section className="adm-panel adm-wide">
              <h2>จำนวนการคัดกรองรายวัน</h2>
              <DayBars days={data.screeningsByDay} from={range.from} to={range.to} />
            </section>
            <section className="adm-panel">
              <h2>ผู้รับบริการ</h2>
              <BarList rows={data.byPersonType} />
              <h3>ช่องทางการมารับบริการ</h3>
              <BarList rows={data.byArrivalRoute} />
              {data.topEmployers.length > 0 && (
                <>
                  <h3>นายจ้าง/หน่วยงานที่ส่งมามากที่สุด</h3>
                  <BarList rows={data.topEmployers} />
                </>
              )}
            </section>
          </div>

          <div className="adm-row">
            <section className="adm-panel adm-table">
              <h2>ผลรายด้าน (จำนวนราย)</h2>
              <table>
                <thead>
                  <tr>
                    <th>ด้าน</th>
                    <th>ปกติ</th>
                    <th>ควรติดตาม</th>
                    <th>ควรได้รับบริการ</th>
                  </tr>
                </thead>
                <tbody>
                  {data.domainResults.map((r) => (
                    <tr key={r.domain}>
                      <td>{r.label}</td>
                      <td>{n(r.normal)}</td>
                      <td>{n(r.watch)}</td>
                      <td className="adm-strong">{n(r.act)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="adm-panel adm-table">
              <h2>แพ็กเกจ: แนะนำ → กดจอง → จองสำเร็จ</h2>
              <table>
                <thead>
                  <tr>
                    <th>แพ็กเกจ</th>
                    <th>แนะนำ</th>
                    <th>กดจอง</th>
                    <th>จองสำเร็จ</th>
                  </tr>
                </thead>
                <tbody>
                  {data.packages.map((p) => (
                    <tr key={p.packageCode}>
                      <td>
                        {p.label}
                        <br />
                        <small className="adm-muted">{p.packageCode}</small>
                      </td>
                      <td>{n(p.recommended)}</td>
                      <td>{n(p.handoffs)}</td>
                      <td>{n(p.booked)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <div className="adm-row">
            <section className="adm-panel">
              <h2>Red flag ตามกลุ่ม</h2>
              <BarList rows={data.flagsByGroup} tone="orange" empty="ไม่มี red flag ในช่วงนี้" />
            </section>
            <section className="adm-panel">
              <h2>Red flag ตามปลายทางส่งต่อ</h2>
              <BarList rows={data.flagsByRoute} tone="orange" empty="ไม่มี red flag ในช่วงนี้" />
              <Link to="/flags" className="adm-link">
                ดูรายงาน red flag ›
              </Link>
            </section>
          </div>
          <p className="adm-muted adm-small">
            ไฟล์ส่งออกมีเฉพาะตัวเลขสรุปและเลขคัดกรอง ไม่มีชื่อหรือข้อมูลที่ระบุตัวบุคคล
          </p>
        </>
      )}
    </>
  );
}
