import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CircleCheck, FileText, Lightbulb, ListChecks, Package, UserRound } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import type { CarePlanDisplay, DisplayCard } from '../../utils/carePlanDisplay';
import type { CarePlan, ScreeningFormData } from '../../types/screening';
import { toHealthStatus } from '../../utils/toHealthStatus';
import { HealthStatusPanel } from '../results/status/HealthStatusPanel';
import { TIME_WINDOW_ORDER } from '../../types/screening';
import { HotlineCard, InfoTip } from '../kq';
import { PlanDetail, type DetailModel } from './PlanDetail';
import { PackageOverlapCard, PlanCard, ServiceRow, SummaryTiles } from './PlanParts';
import { cardIcon, toneOf, usePick } from './planHelpers';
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
  const [openId, setOpenId] = useState<string | null>(null);

  const allCards = useMemo(() => display.groups.flatMap((g) => g.cards), [display]);
  const models = useMemo(() => {
    const map = new Map<string, DetailModel>();
    allCards.forEach((c) => map.set(c.id, toModel(c)));
    display.elder.forEach((e) =>
      map.set(`elder-${e.id}`, {
        id: `elder-${e.id}`,
        icon: cardIcon('memory'),
        tone: 'soon',
        title: e.title,
        reasons: e.reasons,
        rows: e.rows,
        notes: e.notes,
        window: e.kind === 'memory_check' ? 'U2' : undefined,
      }),
    );
    return map;
  }, [allCards, display.elder]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [openId]);

  const open = openId ? models.get(openId) : undefined;
  const healthStatus = useMemo(
    () => toHealthStatus(plan, data, { language, assessedAt: new Date(plan.generatedAt) }),
    [plan, data, language],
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

  // Hotline shown whenever a counselor is recommended (C9: 2Q positive or ST-5 >= 8).
  const mentalFlag = plan.items.some((i) => i.triggeredBy.includes('CR-C9-2'));
  const certCard = allCards.find((c) => c.cardKey === 'cert');
  const date = new Date(plan.generatedAt).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const main = open ? (
    <PlanDetail model={open} onBack={() => setOpenId(null)} />
  ) : (
    <>
      <p className={styles.updated} aria-label={p.updated(date)}>
        <CalendarCheck size={16} aria-hidden="true" />
        {date}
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
                onOpen={() => setOpenId(card.id)}
              />
            ))}
          </div>
        </section>
      )}

      {display.elder.length > 0 && (
        <section className={styles.group} aria-label={p.elder}>
          <h2 className={styles.plainHead}>{p.elder}</h2>
          <div className={styles.cards}>
            {display.elder.map((e) => (
              <PlanCard
                key={e.id}
                icon={cardIcon('memory')}
                tone="soon"
                title={pick(e.title)}
                rows={e.rows}
                onOpen={() => setOpenId(`elder-${e.id}`)}
              />
            ))}
          </div>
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

  const showAside = allCards.length > 0 || display.packages.length > 0;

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
              <button type="button" className={styles.purpose} onClick={() => setOpenId(certCard.id)}>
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
                  <PackageOverlapCard key={pkg.code} pkg={pkg} />
                ))}
              </div>
            </section>
          )}
        </aside>
      )}
    </div>
  );
}
