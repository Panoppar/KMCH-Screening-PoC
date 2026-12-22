import { useCallback, useEffect, useRef, useState } from 'react';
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
 * Image pop-up in the middle of the screen. Drag with a finger or the mouse to
 * move the picture; zoom with pinch, the mouse wheel, double-tap / double-click
 * or the +/- buttons; save and share. Inside LINE, "save" opens the image in the phone's browser,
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
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTap = useRef(0);

  /** Keeps the picture from being dragged out of the frame. */
  const fit = useCallback((zoom: number, x: number, y: number) => {
    const el = stage.current;
    const z = clamp(zoom);
    if (!el || z === 1) return { zoom: z, x: 0, y: 0 };
    const maxX = ((z - 1) * el.clientWidth) / 2;
    const maxY = ((z - 1) * el.clientHeight) / 2;
    return { zoom: z, x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) };
  }, []);

  /** Zoom keeping the point under the finger / cursor (or the centre) in place. */
  const zoomTo = useCallback(
    (next: number, at?: { x: number; y: number }) =>
      setView((v) => {
        const el = stage.current;
        const z = clamp(next);
        if (!el) return v;
        const r = el.getBoundingClientRect();
        const px = at ? at.x - r.left - r.width / 2 : 0;
        const py = at ? at.y - r.top - r.height / 2 : 0;
        const k = z / v.zoom;
        return fit(z, px - (px - v.x) * k, py - (py - v.y) * k);
      }),
    [fit],
  );

  useEffect(() => setView({ zoom: 1, x: 0, y: 0 }), [index]);

  useEffect(() => {
    closeBtn.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < images.length - 1) onIndex(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
      if (e.key === '+' || e.key === '=') zoomTo(view.zoom + 0.5);
      if (e.key === '-') zoomTo(view.zoom - 0.5);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, images.length, onClose, onIndex, zoomTo, view.zoom]);

  // Mouse wheel zooms (non-passive so the page behind does not scroll).
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setView((v) => {
        const r = el.getBoundingClientRect();
        const z = clamp(v.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
        const px = e.clientX - r.left - r.width / 2;
        const py = e.clientY - r.top - r.height / 2;
        const k = z / v.zoom;
        return fit(z, px - (px - v.x) * k, py - (py - v.y) * k);
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [fit]);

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
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: view.zoom };
      return;
    }
    setDragging(true);
    if (e.pointerType !== 'mouse') {
      const now = Date.now();
      if (now - lastTap.current < 300) zoomTo(view.zoom > 1 ? 1 : 2.5, { x: e.clientX, y: e.clientY });
      lastTap.current = now;
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      zoomTo((pinch.current.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.dist, mid);
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    setView((v) => fit(v.zoom, v.x + dx, v.y + dy));
  }

  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) setDragging(false);
  }

  return createPortal(
    <div className="iv-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="iv" role="dialog" aria-modal="true" aria-label={img.caption}>
        <div className="iv-top">
          <span className="iv-title">
            {img.caption}
            {images.length > 1 && <small>{` ${index + 1}/${images.length}`}</small>}
          </span>
          <button ref={closeBtn} type="button" className="iv-icon" onClick={onClose} aria-label={isTh ? 'ปิด' : 'Close'}>
            <X size={22} />
          </button>
        </div>

        <div
          ref={stage}
          className={`iv-stage${view.zoom > 1 ? ' zoomed' : ''}${dragging ? ' dragging' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(e) => zoomTo(view.zoom > 1 ? 1 : 2.5, { x: e.clientX, y: e.clientY })}
        >
          <img
            src={img.src}
            alt={img.caption}
            draggable={false}
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                className="iv-icon iv-prev"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onIndex(index - 1)}
                disabled={index === 0}
                aria-label={isTh ? 'รูปก่อนหน้า' : 'Previous image'}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className="iv-icon iv-next"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onIndex(index + 1)}
                disabled={index === images.length - 1}
                aria-label={isTh ? 'รูปถัดไป' : 'Next image'}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
          {note && (
            <p className="iv-note" role="status">
              {note}
            </p>
          )}
        </div>

        <p className="iv-hint">
          {isTh ? 'ลากเพื่อเลื่อนดู · ถ่างนิ้ว ล้อเมาส์ หรือแตะสองครั้งเพื่อซูม' : 'Drag to move · pinch, wheel or double-tap to zoom'}
        </p>

        <div className="iv-bar">
          <button type="button" className="iv-icon" onClick={() => zoomTo(view.zoom - 0.5)} disabled={view.zoom <= MIN} aria-label={isTh ? 'ย่อ' : 'Zoom out'}>
            <Minus size={20} />
          </button>
          <span className="iv-zoom" aria-live="polite">
            {Math.round(view.zoom * 100)}%
          </span>
          <button type="button" className="iv-icon" onClick={() => zoomTo(view.zoom + 0.5)} disabled={view.zoom >= MAX} aria-label={isTh ? 'ขยาย' : 'Zoom in'}>
            <Plus size={20} />
          </button>
          <span className="iv-spacer" />
          <button type="button" className="iv-action" onClick={save}>
            <Download size={18} aria-hidden="true" /> {isTh ? 'บันทึก' : 'Save'}
          </button>
          <button type="button" className="iv-action" onClick={share}>
            <Share2 size={18} aria-hidden="true" /> {isTh ? 'แชร์' : 'Share'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
