import { useState } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '../../api/admin';
import type { ExportFormat, ExportKind } from '../../api/types';
import { useAdmin } from '../AdminApp';

/** Date range shared by every admin page, plus the export button for the current page. */
export function RangeBar({ exportKind, group }: { exportKind: ExportKind; group?: string }) {
  const { range, setRange, signOut } = useAdmin();
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function download() {
    setBusy(true);
    setError(null);
    try {
      await adminApi.download(exportKind, range, format, group);
    } catch (e) {
      if ((e as { status?: number }).status === 401) signOut();
      else setError('ส่งออกข้อมูลไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-rangebar">
      <label>
        ตั้งแต่
        <input type="date" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} />
      </label>
      <label>
        ถึง
        <input type="date" value={range.to} min={range.from} onChange={(e) => setRange({ ...range, to: e.target.value })} />
      </label>
      <span className="adm-export">
        <select aria-label="รูปแบบไฟล์" value={format} onChange={(e) => setFormat(e.target.value as ExportFormat)}>
          <option value="csv">CSV</option>
          <option value="xlsx">Excel (XLSX)</option>
        </select>
        <button type="button" className="adm-btn" onClick={download} disabled={busy}>
          <Download size={16} aria-hidden="true" /> {busy ? 'กำลังส่งออก…' : 'ส่งออกข้อมูล'}
        </button>
      </span>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
