import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import type { CarePlanDisplay, DisplayCard } from '../../utils/carePlanDisplay';
import type { CarePlan } from '../../types/screening';
import { HotlineCard } from '../kq';
import { PlanDetail, type DetailModel } from './PlanDetail';
import { PackageOverlapCard, PlanCard, ServiceRow, SummaryTiles, TimeGroupHeader } from './PlanParts';
import { cardIcon, toneOf, usePick, useCardCost } from './planHelpers';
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
  const { language } = useLanguage();
  const pick = usePick();
  const cost = useCardCost(card.rows);
  return (
    <ServiceRow
      icon={cardIcon(card.cardKey)}
      name={pick(card.title)}
      windowLabel={TIME_WINDOW_LABELS[card.window][language]}
      tone={toneOf(card.window)}
      cost={cost}
    />
  );
}

export interface PlanScreenProps {
  plan: CarePlan;
  display: CarePlanDisplay;
}

/**
 * R2 + R3 + R4 for the service user. Display only: grouping, wording, cost and
 * availability all come from `display` (carePlanDisplay.ts); nothing is scored here.
 * Desktop: plan on the left, services and optional programmes on the right.
 */
export function PlanScreen({ plan, display }: PlanScreenProps) {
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

  const counts: [number, number, number] = [0, 0, 0];
  for (const c of allCards) {
    const tone = toneOf(c.window);
    counts[tone === 'soon' ? 0 : tone === 'later' ? 1 : 2] += 1;
  }

  const mentalFlag = plan.redFlags.some((f) => f.code === 'self_harm_ideation');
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
      <p className={styles.updated}>{p.updated(date)}</p>
      <SummaryTiles counts={counts} />

      {plan.hasRedFlag && (
        <div className={styles.notice} role="status">
          <strong>{p.staffNow}</strong>
          <span>{p.staffNotified}</span>
        </div>
      )}
      {mentalFlag && <HotlineCard title={t.onboarding.question.hotline} hours={t.onboarding.question.hotlineHours} />}

      {display.isEmpty && <p className={styles.empty}>{p.empty}</p>}

      {display.groups.map((group) => (
        <section key={group.window} className={styles.group} aria-label={TIME_WINDOW_LABELS[group.window][language]}>
          <TimeGroupHeader
            window={group.window}
            label={TIME_WINDOW_LABELS[group.window][language]}
            count={group.cards.length}
          />
          <div className={styles.cards}>
            {group.cards.map((card) => (
              <PlanCard
                key={card.id}
                icon={cardIcon(card.cardKey)}
                tone={toneOf(card.window)}
                title={pick(card.title)}
                where={card.rows[0] ? pick(card.rows[0].where) : undefined}
                rows={card.rows}
                onOpen={() => setOpenId(card.id)}
              />
            ))}
          </div>
        </section>
      ))}

      {display.elder.length > 0 && (
        <section className={styles.group} aria-label={p.elder}>
          <h3 className={styles.plainHead}>{p.elder}</h3>
          <div className={styles.cards}>
            {display.elder.map((e) => (
              <PlanCard
                key={e.id}
                icon={cardIcon('memory')}
                tone="soon"
                title={pick(e.title)}
                where={e.rows[0] ? pick(e.rows[0].where) : undefined}
                rows={e.rows}
                onOpen={() => setOpenId(`elder-${e.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {display.advice.length > 0 && (
        <section className={styles.group} aria-label={p.tips}>
          <h3 className={styles.plainHead}>{p.tips}</h3>
          <ul className={styles.tips}>
            {display.advice.map((a) => (
              <li key={a.key}>{pick(a.text)}</li>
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
              <h2 id="plan-options" className={styles.asideTitle}>
                {p.options}
              </h2>
              <p className={styles.optionsHint}>{p.optionsHint}</p>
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
