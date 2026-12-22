import { useEffect, useState } from 'react';
import { useAdmin } from '../AdminApp';

/** Loads data for the current page; signs the staff member out when the session has expired. */
export function useAdminData<T>(load: () => Promise<T>, deps: unknown[]) {
  const { signOut } = useAdmin();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setError(null);
    load().then(
      (d) => live && setData(d),
      (e: { status?: number }) => {
        if (!live) return;
        if (e.status === 401) signOut();
        else if (e.status === 404) setError('ไม่พบข้อมูล');
        else setError('โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่');
      },
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error };
}
