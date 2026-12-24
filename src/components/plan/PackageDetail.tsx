import { useState } from 'react';
import { ArrowLeft, CalendarPlus, CircleCheck, Info, Package, Repeat, ZoomIn } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PackageDisplay } from 'kmch-screening-engine/utils/carePlanDisplay';
import { usePick } from './planHelpers';
import { LineContact } from './LineContact';
import { useBookPackage } from './BookingContext';
import { ImageViewer } from '../common/ImageViewer';
import styles from './Plan.module.css';

/** Full page for one suggested package: what it is for, every test, the hospital leaflet, booking. */
export function PackageDetail({ pkg, onBack }: { pkg: PackageDisplay; onBack: () => void }) {
  const { language, t } = useLanguage();
  const isTh = language === 'th';
  const pick = usePick();
  const p = t.results.plan;
  const book = useBookPackage();
  const [viewing, setViewing] = useState<number | null>(null);
  const inPlan = new Set(pkg.overlaps.map((o) => o.th));

  return (
    <div className={styles.detail}>
      <button type="button" className={styles.backBtn} onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" />
        {p.back}
      </button>

      <header className={styles.detailHead}>
        <span className={styles.pkgIcon} aria-hidden="true">
          <Package size={22} />
        </span>
        <h2 className={styles.detailTitle}>{pick(pkg.name)}</h2>
      </header>

      <div className={styles.detailBody}>
        <div className={styles.pkgDetailTop}>
          {pkg.price != null && (
            <span className={styles.pkgPrice}>
              <strong>{pkg.price.toLocaleString(isTh ? 'th-TH' : 'en-US')}</strong> {p.baht}
              {pkg.priceDraft && <small> · {p.draftPrice}</small>}
            </span>
          )}
          <span className={styles.pkgFreq}>
            <Repeat size={14} aria-hidden="true" />
            {pick(pkg.frequency)}
          </span>
        </div>

        {pkg.description && <p className={styles.pkgDesc}>{pick(pkg.description)}</p>}
        {pkg.ageNote && (
          <p className={styles.pkgAgeNote}>
            <Info size={16} aria-hidden="true" />
            <span>{pick(pkg.ageNote)}</span>
          </p>
        )}
        {pkg.reasons.length > 0 && (
          <p className={styles.pkgBrief}>
            <strong>{isTh ? 'เหมาะกับท่านเพราะ ' : 'Suggested because '}</strong>
            {pkg.reasons.map((r) => pick(r)).join(' · ')}
          </p>
        )}

        <h3 className={styles.subHead}>{isTh ? `รายการตรวจ (${pkg.items.length} รายการ)` : `Tests (${pkg.items.length})`}</h3>
        <ul className={styles.pkgItems}>
          {pkg.items.map((it) => (
            <li key={it.th}>
              <CircleCheck size={16} aria-hidden="true" />
              <span>{pick(it)}</span>
            </li>
          ))}
        </ul>
        {inPlan.size > 0 && (
          <p className={styles.note}>
            {isTh
              ? `มี ${inPlan.size} รายการที่อยู่ในแผนดูแลของท่านอยู่แล้ว ตรวจในแพ็กเกจนี้ได้ในครั้งเดียว`
              : `${inPlan.size} of these are already in your care plan and can be done in this package`}
          </p>
        )}

        {pkg.images.length > 0 && (
          <div className={styles.pkgImages}>
            {pkg.images.map((im, i) => (
              <figure key={im.src} className={styles.pkgPoster}>
                <button
                  type="button"
                  className={styles.pkgPosterBtn}
                  onClick={() => setViewing(i)}
                  aria-label={isTh ? `ดูรูป ${pick(im.caption)} แบบเต็มจอ` : `View ${pick(im.caption)} full screen`}
                >
                  <img src={im.src} alt={pick(im.caption)} loading="lazy" />
                  <span className={styles.pkgZoomHint} aria-hidden="true">
                    <ZoomIn size={16} /> {isTh ? 'แตะเพื่อขยาย' : 'Tap to zoom'}
                  </span>
                </button>
                <figcaption>{pick(im.caption)}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {viewing != null && (
          <ImageViewer
            images={pkg.images.map((im) => ({ src: im.src, caption: pick(im.caption) }))}
            index={viewing}
            onIndex={setViewing}
            onClose={() => setViewing(null)}
            isTh={isTh}
          />
        )}

        {pkg.bookable && book ? (
          <button type="button" className={clsx(styles.bookBtn, styles.pkgBook)} onClick={() => book(pkg.code)}>
            <CalendarPlus size={14} aria-hidden="true" />
            {isTh ? 'จองคิวแพ็กเกจนี้' : 'Book this package'}
          </button>
        ) : (
          <p className={styles.pkgClosed}>{isTh ? 'ยังไม่เปิดให้บริการ' : 'Not open for booking yet'}</p>
        )}
      </div>

      <LineContact />
    </div>
  );
}
