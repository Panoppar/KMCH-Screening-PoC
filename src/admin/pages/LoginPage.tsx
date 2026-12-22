import { useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { AdminSession } from '../../api/types';

export function LoginPage({ onSignedIn }: { onSignedIn: (s: AdminSession) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onSignedIn(await adminApi.login(username.trim(), password));
    } catch (err) {
      setError(
        (err as { status?: number }).status === 401
          ? 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'
          : 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="adm-login">
      <form className="adm-login-card" onSubmit={submit}>
        <img src="/kmch-logo.png" alt="KMCH" className="adm-login-logo" />
        <h1>เข้าสู่ระบบสำหรับเจ้าหน้าที่</h1>
        <p className="adm-muted">ระบบคัดกรองสุขภาพเชิงรุก · ดูรายงาน red flag และสถิติการคัดกรอง</p>
        <label>
          ชื่อผู้ใช้
          <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <label>
          รหัสผ่าน
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="adm-btn adm-btn-lg" disabled={busy}>
          {busy ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        </button>
        <p className="adm-muted adm-small">ข้อมูลผู้รับบริการเป็นข้อมูลส่วนบุคคล ใช้เพื่อการดูแลสุขภาพตามหน้าที่เท่านั้น (PDPA)</p>
      </form>
    </main>
  );
}
