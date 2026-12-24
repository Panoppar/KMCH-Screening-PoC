import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CircleCheck, FileText, Lightbulb, ListChecks, Package, UserRound } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from 'kmch-screening-engine/data/serviceCatalog';
import type { CarePlanDisplay, DisplayCard } from 'kmch-screening-engine/utils/carePlanDisplay';
import type { CarePlan, ScreeningFormData } from 'kmch-screening-engine/types/screening';
import { toHealthStatus } from '../../utils/toHealthStatus';
import { HealthStatusPanel } from '../results/status/HealthStatusPanel';
import { TIME_WINDOW_ORDER } from 'kmch-screening-engine/types/screening';
import { HotlineCard, InfoTip } from '../kq';
import { PlanDetail, type DetailModel } from './PlanDetail';
import { PackageDetail } from './PackageDetail';
import { LineContact } from './LineContact';
import { PackageOverlapCard, PlanCard, ServiceRow, SummaryTiles } from './PlanParts';
import { cardIcon, toneOf, usePick } from './planHelpers';
import { useOptionalLineSession } from '../../line/LineGate';
import styles from './Plan.module.css';

function toModel(card: DisplayCard): DetailModel {
  return {
    id: card.id,
    icon: cardIcon(card.cardKey),
    tone: toneOf(card.window),
    title: card.title,
    reasons: card.reasons,
    rows: card.rows,
    notes: [],
    window: card.window,
  };
}

function ServiceLine({ card }: { card: DisplayCard }) {
  const pick = usePick();
  return <ServiceRow icon={cardIcon(card.cardKey)} name={pick(card.title)} tone={toneOf(card.window)} />;
}

export interface PlanScreenProps {
  plan: CarePlan;
  display: CarePlanDisplay;
  data: ScreeningFormData;
}

/**
 * R2 + R3 + R4 for the service user. Display only: grouping, wording, cost and
 * availability all come from `display` (carePlanDisplay.ts); nothing is scored here.
 * Desktop: plan on the left, services and optional programmes on the right.
 */
export function PlanScreen({ plan, display, data }: PlanScreenProps) {
  const { language, t } = useLanguage();
  const pick = usePick();
  const p = t.results.plan;
  const line = useOptionalLineSession();
  const [openId, setOpenId] = useState<string | null>(null);
  const [openPkg, setOpenPkg] = useState<string | null>(null);

  const allCards = useMemo(() => display.groups.flatMap((g) => g.cards), [display]);
  const models = useMemo(() => {
    const map = new Map<string, DetailModel>();
    allCards.forEach((c) => map.set(c.id, toModel(c)));
    return map;
  }, [allCards]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [openId, openPkg]);

  const open = openId ? models.get(openId) : undefined;
  const openPackage = openPkg
    ? [...display.packages, ...display.otherPackages].find((x) => x.code === openPkg)
    : undefined;
  const healthStatus = useMemo(
    () =>
      toHealthStatus(plan, data, {
        language,
        assessedAt: new Date(plan.generatedAt),
        profile: line ? { displayName: line.displayName, pictureUrl: line.pictureUrl } : undefined,
      }),
    [plan, data, language, line],
  );
  // One list of services, most urgent first; each card carries its own time window.
  const orderedCards = useMemo(
    () => [...allCards].sort((a, b) => TIME_WINDOW_ORDER.indexOf(a.window) - TIME_WINDOW_ORDER.indexOf(b.window)),
    [allCards],
  );

  const counts: [number, number, number] = [0, 0, 0];
  for (const c of allCards) {
    const tone = toneOf(c.window);
    counts[tone === 'soon' ? 0 : tone === 'later' ? 1 : 2] += 1;
  }

  // Hotline shown whenever a counselor is recommended (C9: ST-5 >= 8).
  const mentalFlag = plan.items.some((i) => i.triggeredBy.includes('CR-C9-2'));
  const certCard = allCards.find((c) => c.cardKey === 'cert');
  const date = new Date(plan.generatedAt).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Invitation to come back on time (screenings are yearly).
  const next = new Date(plan.generatedAt);
  next.setFullYear(next.getFullYear() + 1);
  const nextRound = next.toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', { month: 'long', year: 'numeric' });

  const main = openPackage ? (
    <PackageDetail pkg={openPackage} onBack={() => setOpenPkg(null)} />
  ) : open ? (
    <PlanDetail model={open} onBack={() => setOpenId(null)} />
  ) : (
    <>
      <p className={styles.updated} aria-label={p.updated(date)}>
        <CalendarCheck size={16} aria-hidden="true" />
        {date}
      </p>
      <p className={styles.invite}>
        <CalendarCheck size={18} aria-hidden="true" />
        <span>
          {language === 'th'
            ? `ควรคัดกรองตามรอบ เพื่อติดตามผลสุขภาพของท่าน · ครั้งถัดไปภายใน ${nextRound}`
            : `Come back for your regular screening to follow your health · next by ${nextRound}`}
        </span>
      </p>
      <HealthStatusPanel data={healthStatus} />
      <SummaryTiles counts={counts} />

      {plan.hasRedFlag && (
        <div className={styles.notice} role="status">
          <span className={styles.noticeIcon} aria-hidden="true">
            <UserRound size={22} />
          </span>
          <strong>{p.staffNow}</strong>
        </div>
      )}
      {mentalFlag && <HotlineCard title={t.onboarding.question.hotline} hours={t.onboarding.question.hotlineHours} />}

      {display.isEmpty && (
        <p className={styles.empty}>
          <CircleCheck size={36} aria-hidden="true" />
          {p.empty}
        </p>
      )}

      {orderedCards.length > 0 && (
        <section className={styles.group} aria-labelledby="plan-main-services">
          <h2 id="plan-main-services" className={styles.plainHead}>
            {p.services}
          </h2>
          <div className={styles.cards}>
            {orderedCards.map((card) => (
              <PlanCard
                key={card.id}
                icon={cardIcon(card.cardKey)}
                tone={toneOf(card.window)}
                title={pick(card.title)}
                when={TIME_WINDOW_LABELS[card.window][language]}
                rows={card.rows}
                onOpen={() => {
                  setOpenPkg(null);
                  setOpenId(card.id);
                }}
              />
            ))}
          </div>
          {/* Services cannot be booked here yet: ask in LINE instead. */}
          <LineContact />
        </section>
      )}


      {display.advice.length > 0 && (
        <section className={styles.group} aria-label={p.tips}>
          <h2 className={styles.plainHead}>{p.tips}</h2>
          <ul className={styles.tips}>
            {display.advice.map((a) => (
              <li key={a.key}>
                <Lightbulb size={18} aria-hidden="true" />
                <span>{pick(a.text)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  const showAside = allCards.length > 0 || display.packages.length > 0 || display.otherPackages.length > 0;

  return (
    <div className={styles.layout}>
      <div className={styles.main}>{main}</div>

      {showAside && (
        <aside className={styles.aside}>
          {allCards.length > 0 && (
            <section className={styles.asideBlock} aria-labelledby="plan-services">
              <h2 id="plan-services" className={styles.asideTitle}>
                <ListChecks size={20} aria-hidden="true" />
                {p.services}
              </h2>
              <ul className={styles.serviceList}>
                {allCards.map((c) => (
                  <ServiceLine key={c.id} card={c} />
                ))}
              </ul>
            </section>
          )}

          {certCard && (
            <section className={styles.asideBlock} aria-labelledby="plan-purpose">
              <h2 id="plan-purpose" className={styles.asideTitle}>
                <FileText size={20} aria-hidden="true" />
                {p.purpose}
              </h2>
              <button type="button" className={styles.purpose} onClick={() => {
                  setOpenPkg(null);
                  setOpenId(certCard.id);
                }}>
                <span className={styles.purposeIcon} aria-hidden="true">
                  {cardIcon('cert')}
                </span>
                <span>
                  <strong>{pick(certCard.title)}</strong>
                  {certCard.reasons.length > 0 && (
                    <span className={styles.purposeWhy}>{certCard.reasons.map((r) => pick(r)).join(' · ')}</span>
                  )}
                </span>
              </button>
            </section>
          )}

          {display.packages.length > 0 && (
            <section className={styles.asideBlock} aria-labelledby="plan-options">
              <div className={styles.asideHead}>
                <h2 id="plan-options" className={styles.asideTitle}>
                  <Package size={20} aria-hidden="true" />
                  {p.options}
                </h2>
                <InfoTip label={language === 'th' ? 'ข้อมูลเพิ่มเติม' : 'More information'}>{p.optionsHint}</InfoTip>
              </div>
              <div className={styles.pkgList}>
                {display.packages.map((pkg) => (
                  <PackageOverlapCard
                    key={pkg.code}
                    pkg={pkg}
                    onOpen={() => {
                      setOpenId(null);
                      setOpenPkg(pkg.code);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {display.otherPackages.length > 0 && (
            <section className={styles.asideBlock} aria-labelledby="plan-other-packages">
              <h2 id="plan-other-packages" className={styles.asideTitle}>
                <Package size={20} aria-hidden="true" />
                {language === 'th' ? 'บริการอื่นของโรงพยาบาลที่จองได้' : 'Other hospital services you can book'}
              </h2>
              <p className={styles.asideHint}>
                {language === 'th'
                  ? 'ท่านเลือกจองได้ตามความต้องการ โปรแกรมของช่วงอายุอื่นบางรายการอาจไม่จำเป็นสำหรับท่าน'
                  : 'Book whatever you need; a programme for another age group may include tests you do not need.'}
              </p>
              <div className={styles.pkgList}>
                {display.otherPackages.map((pkg) => (
                  <PackageOverlapCard
                    key={pkg.code}
                    pkg={pkg}
                    onOpen={() => {
                      setOpenId(null);
                      setOpenPkg(pkg.code);
                    }}
                  />
                ))}
              </div>
            </section>
          )}
        </aside>
      )}
    </div>
  );
}
