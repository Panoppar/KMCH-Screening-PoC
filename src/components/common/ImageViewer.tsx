import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Download, Minus, Plus, Share2, X } from 'lucide-react';
import { getLiff } from '../../line/session';

export interface ViewerImage {
  src: string;
  caption: string;
}

const MIN = 1;
const MAX = 4;
const clamp = (z: number) => Math.min(MAX, Math.max(MIN, z));
const absolute = (src: string) => new URL(src, window.location.href).href;
const fileName = (src: string) => src.split('/').pop() || 'image.jpg';

/**
 * Full-screen image viewer: pinch, double-tap or +/- to zoom, drag to move,
 * save and share. Inside LINE, "save" opens the image in the phone's browser,
 * where it can be saved with a long press (LINE's own browser does not download).
 */
export function ImageViewer({
  images,
  index,
  onIndex,
  onClose,
  isTh,
}: {
  images: ViewerImage[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  isTh: boolean;
}) {
  const img = images[index];
  const [zoom, setZoom] = useState(1);
  const [note, setNote] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTap = useRef(0);
  const lastType = useRef('mouse');
  const prevZoom = useRef(1);

  // Keep the middle of the view in the middle when the zoom changes.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ratio = zoom / prevZoom.current;
    const cx = el.scrollLeft + el.clientWidth / 2;
    const cy = el.scrollTop + el.clientHeight / 2;
    el.scrollLeft = cx * ratio - el.clientWidth / 2;
    el.scrollTop = cy * ratio - el.clientHeight / 2;
    prevZoom.current = zoom;
  }, [zoom]);

  useEffect(() => {
    setZoom(1);
    prevZoom.current = 1;
    box.current?.scrollTo(0, 0);
  }, [index]);

  useEffect(() => {
    closeBtn.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < images.length - 1) onIndex(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
      if (e.key === '+' || e.key === '=') setZoom((z) => clamp(z + 0.5));
      if (e.key === '-') setZoom((z) => clamp(z - 0.5));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, images.length, onClose, onIndex]);

  const flash = (text: string) => {
    setNote(text);
    window.setTimeout(() => setNote(null), 2500);
  };

  const save = useCallback(async () => {
    const liff = getLiff();
    if (liff && liff.isInClient()) {
      liff.openWindow({ url: absolute(img.src), external: true });
      flash(isTh ? 'เปิดรูปในเบราว์เซอร์แล้ว กดค้างที่รูปเพื่อบันทึก' : 'Opened in your browser; long-press the image to save it');
      return;
    }
    const a = document.createElement('a');
    a.href = img.src;
    a.download = fileName(img.src);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [img, isTh]);

  const share = useCallback(async () => {
    const url = absolute(img.src);
    try {
      if (navigator.share) {
        try {
          const blob = await (await fetch(img.src)).blob();
          const file = new File([blob], fileName(img.src), { type: blob.type || 'image/jpeg' });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ files: [file], title: img.caption });
            return;
          }
        } catch {
          // fall back to sharing the link
        }
        await navigator.share({ title: img.caption, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      flash(isTh ? 'คัดลอกลิงก์รูปแล้ว' : 'Image link copied');
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') flash(isTh ? 'แชร์ไม่สำเร็จ' : 'Could not share');
    }
  }, [img, isTh]);

  function onPointerDown(e: React.PointerEvent) {
    lastType.current = e.pointerType;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
    } else if (e.pointerType !== 'mouse') {
      const now = Date.now();
      if (now - lastTap.current < 300) setZoom((z) => (z > 1 ? 1 : 2.5));
      lastTap.current = now;
    }
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      setZoom(clamp((pinch.current.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.dist));
    }
  }
  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  }

  return createPortal(
    <div className="iv" role="dialog" aria-modal="true" aria-label={img.caption}>
      <div className="iv-top">
        <span className="iv-title">
          {img.caption}
          {images.length > 1 && <small>{` ${index + 1}/${images.length}`}</small>}
        </span>
        <button ref={closeBtn} type="button" className="iv-icon" onClick={onClose} aria-label={isTh ? 'ปิด' : 'Close'}>
          <X size={24} />
        </button>
      </div>

      <div
        ref={box}
        className="iv-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => lastType.current === 'mouse' && setZoom((z) => (z > 1 ? 1 : 2.5))}
      >
        <img src={img.src} alt={img.caption} draggable={false} style={{ width: `${zoom * 100}%` }} />
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="iv-icon iv-prev"
            onClick={() => onIndex(index - 1)}
            disabled={index === 0}
            aria-label={isTh ? 'รูปก่อนหน้า' : 'Previous image'}
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            className="iv-icon iv-next"
            onClick={() => onIndex(index + 1)}
            disabled={index === images.length - 1}
            aria-label={isTh ? 'รูปถัดไป' : 'Next image'}
          >
            <ChevronRight size={26} />
          </button>
        </>
      )}

      {note && (
        <p className="iv-note" role="status">
          {note}
        </p>
      )}

      <div className="iv-bar">
        <button type="button" className="iv-icon" onClick={() => setZoom((z) => clamp(z - 0.5))} disabled={zoom <= MIN} aria-label={isTh ? 'ย่อ' : 'Zoom out'}>
          <Minus size={22} />
        </button>
        <span className="iv-zoom" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" className="iv-icon" onClick={() => setZoom((z) => clamp(z + 0.5))} disabled={zoom >= MAX} aria-label={isTh ? 'ขยาย' : 'Zoom in'}>
          <Plus size={22} />
        </button>
        <button type="button" className="iv-action" onClick={save}>
          <Download size={20} aria-hidden="true" /> {isTh ? 'บันทึก' : 'Save'}
        </button>
        <button type="button" className="iv-action" onClick={share}>
          <Share2 size={20} aria-hidden="true" /> {isTh ? 'แชร์' : 'Share'}
        </button>
      </div>
    </div>,
    document.body,
  );
}
