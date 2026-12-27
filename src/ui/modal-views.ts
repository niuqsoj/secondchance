import {
  BALANCE,
  CAMPAIGN_DAYS,
  NEEDS,
  UPGRADES,
} from '../game/content';
import {
  evaluateIntro,
  findAnimal,
  findVisitor,
  getPipsMax,
  isReady,
  upgradeAvailability,
} from '../game/engine';
import type { AnimalState, CareAction, IntroEvaluation, NeedKey } from '../game/types';
import type { IconName } from '../art/icons';
import { petPortrait } from '../art/pets';
import { escapeHtml, formatMoney, t, tCount, tText } from '../i18n';
import type { UiKey } from '../i18n';
import type { ActiveModal, ConfirmKind, ModalState, ViewModel } from './types';
import {
  NEED_ICONS,
  NEED_LABEL_KEYS,
  animalBio,
  animalStory,
  diaryEntry,
  fitLabel,
  icon,
  langSwitchHtml,
  speciesName,
  traitLabel,
  upgradeCopy,
  visitorAvatarHtml,
  visitorHome,
  visitorQuote,
  wantsLabel,
} from './helpers';

function closeButton(focusKey = 'modal-close'): string {
  return `<button type="button" class="icon-btn modal-close" data-action="modal-close" data-focus-key="${focusKey}" aria-label="${t('common.closeDialog')}" title="${t('common.close')}">${icon('close')}</button>`;
}

function modalFrame(
  type: string,
  size: 'sm' | 'md' | 'lg' | 'celebration',
  dismissible: boolean,
  content: string,
): string {
  const backdrop = dismissible ? ' data-action="modal-backdrop"' : '';
  return `
    <div class="modal-overlay modal-overlay--${type}"${backdrop}>
      <div class="modal-card modal-card--${size} modal-card--${type}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        ${content}
      </div>
    </div>`;
}

interface HeaderOptions {
  eyebrow?: string;
  title: string;
  iconName?: IconName;
  dismissible: boolean;
  closeKey?: string;
}

function modalHeader(options: HeaderOptions): string {
  return `
    <header class="modal-head">
      <div class="modal-head__main">
        ${options.iconName ? `<span class="modal-head__icon" aria-hidden="true">${icon(options.iconName)}</span>` : ''}
        <div class="modal-head__titles">
          ${options.eyebrow ? `<p class="modal-kicker">${options.eyebrow}</p>` : ''}
          <h2 class="modal-title" id="modal-title">${options.title}</h2>
        </div>
      </div>
      ${options.dismissible ? closeButton(options.closeKey) : ''}
    </header>`;
}

/* ------------------------------------------------------------------ */
/* Morning briefing                                                    */
/* ------------------------------------------------------------------ */

function renderBriefing(vm: ViewModel): string {
  const game = vm.ui.game!;
  const campaign = game.mode === 'campaign';
  const diary = diaryEntry(game);
  const dayLabel = campaign
    ? t('briefing.dayCampaign', { day: game.day, total: CAMPAIGN_DAYS })
    : t('briefing.dayEndless', { day: game.day });
  const isWelcome = campaign && game.day === 1;
  const arrivals = game.dayArrivals
    .map((uid) => findAnimal(game, uid))
    .filter((animal): animal is AnimalState => Boolean(animal));
  const arrivalsMarkup = arrivals.length
    ? `<ul class="arrival-list">${arrivals
        .map(
          (animal) => `
          <li class="arrival-chip">
            <span class="arrival-chip__art" aria-hidden="true">${petPortrait({ species: animal.species, look: animal.look })}</span>
            <span class="arrival-chip__name">${escapeHtml(animal.name)}</span>
          </li>`,
        )
        .join('')}</ul>`
    : `<p class="tile-empty">${t('briefing.arrivalsNone')}</p>`;

  const goalMarkup = campaign
    ? `<div class="briefing-goal">
        <span class="briefing-goal__icon" aria-hidden="true">${icon('award')}</span>
        <div>
          <h3>${t('briefing.goalTitle')}</h3>
          <p>${t('briefing.goalBody', {
            adoptions: BALANCE.goalAdoptions,
            trust: BALANCE.goalTrust,
            total: CAMPAIGN_DAYS,
          })}</p>
          <p class="briefing-goal__progress">${t('briefing.progress', {
            adoptions: game.adoptions.length,
            trust: game.trust,
          })}</p>
        </div>
      </div>`
    : `<div class="briefing-goal briefing-goal--endless">
        <span class="briefing-goal__icon" aria-hidden="true">${icon('sun')}</span>
        <div><h3>${t('briefing.endlessTitle')}</h3><p>${t('briefing.endlessBody')}</p></div>
      </div>`;

  const header = modalHeader({
    eyebrow: t(isWelcome ? 'briefing.kickerWelcome' : 'briefing.kickerMorning'),
    title: escapeHtml(diary.title),
    iconName: isWelcome ? 'sun' : 'leaf',
    dismissible: false,
  });

  const content = `
    ${header}
    <div class="modal-body briefing-body">
      <div class="briefing-dayline">${icon('calendar')}<span>${dayLabel}</span></div>
      <div class="diary-card">
        <span class="diary-card__label">${t('briefing.diaryLabel')}</span>
        <p class="diary-card__note">${escapeHtml(diary.note)}</p>
      </div>
      <div class="briefing-tiles">
        <div class="briefing-tile briefing-tile--grant">
          <span class="tile-icon" aria-hidden="true">${icon('coin')}</span>
          <div>
            <span class="tile-label">${t('briefing.grantLabel')}</span>
            <strong class="tile-value">${formatMoney(game.grantToday, { signed: true })}</strong>
          </div>
        </div>
        <div class="briefing-tile briefing-tile--arrivals">
          <span class="tile-icon" aria-hidden="true">${icon('paw')}</span>
          <div class="tile-content">
            <span class="tile-label">${t('briefing.arrivalsTitle')}</span>
            ${arrivalsMarkup}
          </div>
        </div>
      </div>
      <p class="briefing-visitors">${icon('users')}<span>${tCount('briefing.visitors', game.visitors.length)}</span></p>
      ${goalMarkup}
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--primary btn--wide" data-action="confirm-briefing" data-autofocus data-focus-key="briefing-cta">
        ${icon('sun')}<span>${t('briefing.cta')}</span>
      </button>
    </footer>`;

  return modalFrame('briefing', 'lg', false, content);
}

/* ------------------------------------------------------------------ */
/* Evening recap                                                       */
/* ------------------------------------------------------------------ */

function renderRecap(vm: ViewModel): string {
  const game = vm.ui.game!;
  const summary = game.daySummary;
  if (!summary) return '';
  const campaign = game.mode === 'campaign';
  const isLastDay = campaign && game.day >= CAMPAIGN_DAYS;
  const dayLabel = campaign
    ? t('briefing.dayCampaign', { day: game.day, total: CAMPAIGN_DAYS })
    : t('briefing.dayEndless', { day: game.day });

  const adoptionsMarkup = summary.adoptions.length
    ? `<ul class="recap-adoptions">${summary.adoptions
        .map(
          (adoption) => `
          <li class="adoption-row">
            <span class="adoption-row__avatar" aria-hidden="true">${petPortrait({
              species: adoption.animalSpecies,
              look: adoption.animalLook,
            })}</span>
            <span class="adoption-row__main">
              <span class="adoption-row__names"><strong>${escapeHtml(adoption.animalName)}</strong><span class="arrow" aria-hidden="true">→</span><span>${escapeHtml(adoption.visitorName)}</span></span>
              <span class="fit-badge fit-badge--${adoption.fit}">${icon(adoption.fit === 'perfect' ? 'heart' : 'check')}<span>${fitLabel(adoption.fit)}</span></span>
            </span>
            <span class="adoption-row__rewards">
              <span class="reward-chip">${formatMoney(adoption.fee, { signed: true })}</span>
              <span class="reward-chip reward-chip--trust">${icon('heart')}<span>${t('recap.trustChip', { trust: adoption.trustGain })}</span></span>
            </span>
          </li>`,
        )
        .join('')}</ul>`
    : `<p class="recap-empty">${icon('heart')}<span>${t('recap.noAdoptions')}</span></p>`;

  const unmatchedMarkup =
    summary.visitorsUnmatched > 0
      ? `<p class="recap-unmatched">${icon('info')}<span>${tCount('recap.unmatched', summary.visitorsUnmatched)}</span></p>`
      : '';

  const cozy = game.upgrades.includes('cozyKennels');
  const overnightMarkup = summary.overnight.length
    ? `<ul class="overnight-list">${summary.overnight
        .map((entry) => {
          const changed = NEEDS.filter((key) => entry.before[key] !== entry.after[key]);
          const chips = changed
            .map(
              (key) =>
                `<span class="delta-chip delta-chip--${key}">${icon(NEED_ICONS[key])}<span>${t(NEED_LABEL_KEYS[key])} ${entry.before[key]} → ${entry.after[key]}</span></span>`,
            )
            .join('');
          const neglect = entry.neglected
            ? `<p class="neglect-row">${icon('warning')}<span><strong>${t('recap.neglectChip')}</strong> · ${t('recap.neglectEffect', {
                health: entry.healthLoss,
                trust: BALANCE.neglectTrustPenalty,
              })}</span></p>`
            : '';
          return `<li class="overnight-row${entry.neglected ? ' is-neglected' : ''}">
            <span class="overnight-row__avatar" aria-hidden="true">${petPortrait({ species: entry.species, look: entry.look })}</span>
            <div class="overnight-row__main">
              <span class="overnight-row__name">${escapeHtml(entry.name)}</span>
              <div class="delta-chips">${chips}</div>
              ${neglect}
            </div>
          </li>`;
        })
        .join('')}</ul>`
    : `<p class="recap-empty">${icon('bed')}<span>${t('recap.overnightEmpty')}</span></p>`;

  const careSpentMarkup =
    summary.careSpent > 0
      ? `<dd class="ledger__minus">${formatMoney(-summary.careSpent, { signed: true })}</dd>`
      : `<dd>${formatMoney(0)}</dd>`;

  const ctaLabel = isLastDay
    ? t('recap.ctaResults')
    : t('recap.ctaNext', { day: game.day + 1 });

  const content = `
    ${modalHeader({
      eyebrow: t('recap.kicker'),
      title: dayLabel,
      iconName: 'moon',
      dismissible: false,
    })}
    <div class="modal-body recap-body">
      <section class="recap-section">
        <h3 class="section-title">${icon('heartHands')}<span>${t('recap.adoptionsTitle')}</span></h3>
        ${adoptionsMarkup}
        ${unmatchedMarkup}
      </section>

      <div class="recap-two-col">
        <section class="recap-card recap-card--funds">
          <h3 class="section-title">${icon('coin')}<span>${t('recap.fundsTitle')}</span></h3>
          <dl class="ledger">
            <div><dt>${t('recap.grant')}</dt><dd class="ledger__plus">${formatMoney(summary.grant, { signed: true })}</dd></div>
            <div><dt>${t('recap.adoptionFees')}</dt><dd class="${summary.adoptionFees > 0 ? 'ledger__plus' : ''}">${formatMoney(summary.adoptionFees, { signed: true })}</dd></div>
            <div><dt>${t('recap.careSpent')}</dt>${careSpentMarkup}</div>
          </dl>
          <p class="ledger__total">${t('recap.fundsNow', { amount: formatMoney(game.coins) })}</p>
        </section>

        <section class="recap-card recap-card--overnight">
          <h3 class="section-title">${icon('moon')}<span>${t('recap.overnightTitle')}</span></h3>
          <p class="recap-note">${t(cozy ? 'recap.overnightNoteCozy' : 'recap.overnightNote')}</p>
          ${overnightMarkup}
          <p class="recap-trust">${icon('heart')}<span>${t('recap.trustAfter', { trust: summary.trustEnd })}</span></p>
        </section>
      </div>
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--primary btn--wide" data-action="recap-continue" data-autofocus data-focus-key="recap-cta">
        ${icon(isLastDay ? 'award' : 'sun')}<span>${ctaLabel}</span>
      </button>
    </footer>`;

  return modalFrame('recap', 'lg', false, content);
}

/* ------------------------------------------------------------------ */
/* Adoption introduction preview                                       */
/* ------------------------------------------------------------------ */

function checkRow(
  kind: 'ok' | 'no' | 'optional',
  labelHtml: string,
  srText: string,
): string {
  const iconName: IconName = kind === 'ok' ? 'check' : kind === 'no' ? 'x' : 'dots';
  return `<li class="check-row check-row--${kind}">
    <span class="check-row__mark" aria-hidden="true">${icon(iconName)}</span>
    <span class="check-row__text">${labelHtml}</span>
    <span class="sr-only">${escapeHtml(srText)}</span>
  </li>`;
}

function renderIntro(vm: ViewModel, modal: Extract<ModalState, { type: 'intro' }>): string {
  const game = vm.ui.game!;
  const visitor = findVisitor(game, modal.visitorUid);
  const animal = findAnimal(game, modal.animalUid);
  if (!visitor || !animal) return '';
  const failed = Boolean(modal.failure);
  const evaluation: IntroEvaluation | null =
    modal.failure?.evaluation ?? evaluateIntro(game, visitor.uid, animal.uid);
  if (!evaluation) return '';
  const animalReady = isReady(animal);
  const hasPips = game.pipsLeft >= 1;
  const canAdopt = !failed && evaluation.willAdopt && hasPips;

  let title: string;
  let iconName: IconName = 'heart';
  if (failed) {
    title = t('intro.afterTitle');
    iconName = 'info';
  } else if (evaluation.willAdopt) {
    title = t(evaluation.fit === 'perfect' ? 'intro.titlePerfect' : 'intro.titleGood');
    iconName = evaluation.fit === 'perfect' ? 'heart' : 'heartHands';
  } else if (!evaluation.traitsOk) {
    title = t('intro.titleNotFit');
    iconName = 'info';
  } else {
    title = t('intro.titleAlmost');
    iconName = 'info';
  }

  const okText = tText('intro.srOk');
  const noText = tText('intro.srNo');
  const optionalText = tText('intro.srOptional');

  const speciesLabel = `${wantsLabel(visitor.species)}<span class="check-row__detail">${t('intro.speciesDetail', {
    animal: animal.name,
    species: speciesName(animal.species).toLowerCase(),
  })}</span>`;

  const wishRows = [
    checkRow(evaluation.speciesOk ? 'ok' : 'no', speciesLabel, evaluation.speciesOk ? okText : noText),
    checkRow(
      evaluation.mustOk ? 'ok' : 'no',
      `<span class="check-row__tag">${t('visitor.mustLabel')}</span><span class="check-row__trait">${traitLabel(visitor.must)}</span>`,
      evaluation.mustOk ? okText : noText,
    ),
    checkRow(
      evaluation.bonusOk ? 'ok' : 'optional',
      `<span class="check-row__tag">${t('visitor.bonusLabel')}</span><span class="check-row__trait">${traitLabel(visitor.bonus)}</span>`,
      evaluation.bonusOk ? okText : optionalText,
    ),
  ];
  if (visitor.avoid) {
    wishRows.push(
      checkRow(
        evaluation.avoidOk ? 'ok' : 'no',
        `<span class="check-row__tag">${t('visitor.avoidLabel')}</span><span class="check-row__trait">${traitLabel(visitor.avoid)}</span>`,
        evaluation.avoidOk ? okText : noText,
      ),
    );
  }

  const readyRows = evaluation.needChecks
    .map((check) =>
      checkRow(
        check.ok ? 'ok' : 'no',
        `<span class="check-row__tag">${t(NEED_LABEL_KEYS[check.key as NeedKey])}</span><span class="check-row__value">${check.value} / ${check.threshold}</span>`,
        check.ok ? okText : noText,
      ),
    )
    .join('');

  const profiles = `
    <div class="intro-profiles">
      <div class="intro-profile intro-profile--animal">
        <div class="intro-profile__art">${petPortrait({ species: animal.species, look: animal.look })}</div>
        <div class="intro-profile__info">
          <h3>${escapeHtml(animal.name)}</h3>
          <p class="intro-profile__meta">${speciesName(animal.species)} · ${animal.traits.map((trait) => traitLabel(trait)).join(' · ')}</p>
          <span class="status-chip${animalReady ? ' is-ready' : ''}">${icon(animalReady ? 'check' : 'clock')}<span>${t(animalReady ? 'intro.animalReady' : 'intro.animalNotReady')}</span></span>
        </div>
      </div>
      <span class="intro-profiles__link" aria-hidden="true">${icon('heart')}</span>
      <div class="intro-profile intro-profile--visitor">
        <span class="visitor-avatar visitor-avatar--lg">${visitorAvatarHtml(visitor)}</span>
        <div class="intro-profile__info">
          <h3>${escapeHtml(visitor.name)}</h3>
          <p class="intro-profile__meta">${escapeHtml(visitorHome(visitor))}</p>
          <p class="intro-profile__quote"><q>${escapeHtml(visitorQuote(visitor))}</q></p>
        </div>
      </div>
    </div>`;

  const bio = `
    <div class="intro-stories">
      <p class="intro-bio">
        <span class="intro-bio__label">${icon('paw')}<span>${t('intro.about', { name: animal.name })}</span></span>
        <span class="intro-bio__text">${escapeHtml(animalBio(animal))}</span>
      </p>
      <p class="intro-bio intro-bio--story">
        <span class="intro-bio__label">${icon('book')}<span>${t('intro.story', { name: animal.name })}</span></span>
        <span class="intro-bio__text">${escapeHtml(animalStory(animal))}</span>
      </p>
    </div>`;

  const checks = `
    <div class="intro-checks">
      <section class="check-card">
        <h3 class="check-card__title">${t('intro.wishesTitle', { name: visitor.name })}</h3>
        <ul class="check-list">${wishRows.join('')}</ul>
      </section>
      <section class="check-card">
        <h3 class="check-card__title">${t('intro.readyTitle')}</h3>
        <ul class="check-list check-list--needs">${readyRows}</ul>
      </section>
    </div>`;

  let outcome = '';
  let footer = '';

  if (failed) {
    outcome = `
      <div class="outcome-banner outcome-banner--declined" role="status">
        <span class="outcome-banner__icon" aria-hidden="true">${icon('info')}</span>
        <div>
          <h3>${t('intro.afterTitle')}</h3>
          <p>${t('intro.afterBody', { visitor: visitor.name, animal: animal.name })}</p>
          <p class="outcome-banner__note">${t('intro.afterUsedPip')}${hasPips ? '' : ` ${t('intro.afterNoPips')}`}</p>
        </div>
      </div>`;
    footer = `
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-autofocus data-focus-key="intro-back">
        ${icon('arrowLeft')}<span>${t('intro.afterBack')}</span>
      </button>`;
  } else if (canAdopt) {
    outcome = `
      <div class="outcome-banner outcome-banner--success" role="status">
        <span class="outcome-banner__icon" aria-hidden="true">${icon('heart')}</span>
        <div>
          <h3>${t(evaluation.fit === 'perfect' ? 'intro.successPerfect' : 'intro.successGood', {
            animal: animal.name,
            visitor: visitor.name,
          })}</h3>
          <div class="outcome-rewards">
            <span class="reward-chip">${icon('coin')}<span>${t('intro.rewardFee', {
              amount: formatMoney(evaluation.fee, { signed: true }),
            })}</span></span>
            <span class="reward-chip reward-chip--trust">${icon('heart')}<span>${t('intro.rewardTrust', {
              trust: evaluation.trustGain,
            })}</span></span>
          </div>
        </div>
      </div>`;
    footer = `
      <p class="intro-pips-note">${icon('clock')}<span>${t('intro.pipsLeft', {
        left: game.pipsLeft,
        max: getPipsMax(game),
      })}</span></p>
      <div class="modal-foot__row">
        <button type="button" class="btn btn--ghost" data-action="modal-close" data-focus-key="intro-cancel">${t('intro.actionKeepLooking')}</button>
        <button type="button" class="btn btn--primary btn--grow" data-action="intro-confirm" data-autofocus data-focus-key="intro-confirm">
          ${icon('heartHands')}<span>${t('intro.actionAdopt')}</span>
          <span class="btn__cost">${icon('clock')}${t('intro.cost')}</span>
        </button>
      </div>`;
  } else if (hasPips) {
    outcome = `
      <div class="outcome-banner outcome-banner--warn" role="status">
        <span class="outcome-banner__icon" aria-hidden="true">${icon('info')}</span>
        <p>${t('intro.failBanner')}</p>
      </div>`;
    footer = `
      <p class="intro-pips-note">${icon('clock')}<span>${t('intro.pipsLeft', {
        left: game.pipsLeft,
        max: getPipsMax(game),
      })}</span></p>
      <div class="modal-foot__row">
        <button type="button" class="btn btn--ghost" data-action="modal-close" data-autofocus data-focus-key="intro-cancel">${t('intro.actionKeepLooking')}</button>
        <button type="button" class="btn btn--soft-warn btn--grow" data-action="intro-confirm" data-focus-key="intro-confirm">
          ${icon('heartHands')}<span>${t('intro.actionTry')}</span>
          <span class="btn__cost">${icon('clock')}${t('intro.cost')}</span>
        </button>
      </div>`;
  } else {
    outcome = `
      <div class="outcome-banner outcome-banner--declined" role="status">
        <span class="outcome-banner__icon" aria-hidden="true">${icon('clock')}</span>
        <p>${t('intro.afterNoPips')}</p>
      </div>`;
    footer = `
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-autofocus data-focus-key="intro-cancel">
        ${icon('arrowLeft')}<span>${t('intro.actionKeepLooking')}</span>
      </button>`;
  }

  const content = `
    ${modalHeader({ eyebrow: t('intro.kicker'), title, iconName, dismissible: true })}
    <div class="modal-body intro-body">
      ${profiles}
      ${bio}
      ${checks}
      ${outcome}
    </div>
    <footer class="modal-foot">${footer}</footer>`;

  return modalFrame('intro', 'lg', true, content);
}

/* ------------------------------------------------------------------ */
/* Animal story                                                        */
/* ------------------------------------------------------------------ */

function renderStory(vm: ViewModel, modal: Extract<ModalState, { type: 'story' }>): string {
  const game = vm.ui.game;
  const animal = game ? findAnimal(game, modal.animalUid) : undefined;
  if (!animal) return '';
  const meta = [speciesName(animal.species), ...animal.traits.map((trait) => traitLabel(trait))].join(' · ');
  const content = `
    ${modalHeader({
      eyebrow: t('story.kicker'),
      title: t('story.title', { name: animal.name }),
      iconName: 'book',
      dismissible: true,
    })}
    <div class="modal-body story-body">
      <div class="story-profile">
        <div class="story-profile__art">
          ${petPortrait({ species: animal.species, look: animal.look })}
        </div>
        <div class="story-profile__copy">
          <p class="story-profile__meta">${meta}</p>
          <p class="story-text">${escapeHtml(animalStory(animal))}</p>
        </div>
      </div>
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-autofocus data-focus-key="story-back">
        ${icon('arrowLeft')}<span>${t('intro.afterBack')}</span>
      </button>
    </footer>`;
  return modalFrame('story', 'md', true, content);
}

/* ------------------------------------------------------------------ */
/* Adoption celebration                                                */
/* ------------------------------------------------------------------ */

function renderAdoption(vm: ViewModel, modal: Extract<ModalState, { type: 'adoption' }>): string {
  void vm;
  const record = modal.record;
  const colors = ['#D97757', '#D98C92', '#E3AF4A', '#7FAE8F', '#8E80BA', '#5C92A9'];
  const hearts = Array.from({ length: 18 }, (_, index) => {
    const left = 6 + ((index * 29) % 88);
    const delay = (((index * 13) % 10) / 10).toFixed(1);
    const duration = (2.5 + ((index * 7) % 9) / 10).toFixed(1);
    const size = 12 + ((index * 5) % 16);
    const rotation = -35 + ((index * 47) % 70);
    return `<span class="heart-confetti__bit" style="left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;--heart-size:${size}px;--heart-rot:${rotation}deg;color:${colors[index % colors.length]}">${icon('heart')}</span>`;
  }).join('');

  const content = `
    <div class="celebrate">
      <div class="heart-confetti" aria-hidden="true">${hearts}</div>
      ${closeButton()}
      <div class="celebrate__art">
        ${petPortrait({ species: record.animalSpecies, look: record.animalLook, label: record.animalName })}
      </div>
      <p class="modal-kicker">${t('adopted.kicker')}</p>
      <h2 id="modal-title" class="celebrate__title">${t('adopted.title', {
        animal: record.animalName,
        visitor: record.visitorName,
      })}</h2>
      <p class="celebrate__sub">${t(record.fit === 'perfect' ? 'adopted.subtitlePerfect' : 'adopted.subtitleGood')}</p>
      <div class="celebrate__chips">
        <span class="fit-badge fit-badge--${record.fit}">${icon(record.fit === 'perfect' ? 'heart' : 'check')}<span>${fitLabel(record.fit)}</span></span>
        <span class="reward-chip">${icon('coin')}<span>${formatMoney(record.fee, { signed: true })}</span></span>
        <span class="reward-chip reward-chip--trust">${icon('heart')}<span>${t('recap.trustChip', { trust: record.trustGain })}</span></span>
      </div>
      <p class="celebrate__note">${t('adopted.note')}</p>
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-autofocus data-focus-key="adoption-cta">
        ${icon('home')}<span>${t('adopted.cta')}</span>
      </button>
    </div>`;

  return modalFrame('adoption', 'celebration', true, content);
}

/* ------------------------------------------------------------------ */
/* Shop                                                                */
/* ------------------------------------------------------------------ */

function renderShop(vm: ViewModel): string {
  const game = vm.ui.game!;
  const fundsAria = t('hud.coinsAria', { amount: formatMoney(game.coins) });

  const cards = UPGRADES.map((upgrade) => {
    const copy = upgradeCopy(upgrade.id);
    const availability = upgradeAvailability(game, upgrade.id);
    let actionMarkup = '';
    if (!availability.owned) {
      let buttonContent = `${icon('bag')}<span>${t('shop.buy')}</span>`;
      if (availability.reason === 'trust') {
        buttonContent = `${icon('lock')}<span>${t('shop.trustLocked', { trust: upgrade.trustRequired })}</span>`;
      } else if (availability.reason === 'coins') {
        buttonContent = `${icon('coin')}<span>${t('shop.needMore', {
          amount: formatMoney(Math.max(0, upgrade.price - game.coins)),
        })}</span>`;
      }
      actionMarkup = `<button type="button" class="btn btn--buy${availability.canBuy ? '' : ' is-disabled'}" data-action="buy-upgrade" data-upgrade="${upgrade.id}" data-focus-key="buy-${upgrade.id}" aria-disabled="${!availability.canBuy}">${buttonContent}</button>`;
    }
    return `
      <article class="upgrade-card${availability.owned ? ' is-owned' : ''}${availability.canBuy ? '' : ' is-locked'}" tabindex="-1" data-focus-key="upgrade-${upgrade.id}">
        <div class="upgrade-card__top">
          <span class="upgrade-card__icon" aria-hidden="true">${icon(upgrade.icon)}</span>
          <div class="upgrade-card__copy">
            <h3>${copy.name}</h3>
            <p>${copy.description}</p>
          </div>
        </div>
        <div class="upgrade-card__foot">
          ${availability.owned ? `<span class="upgrade-card__owned">${icon('check')}<span>${t('shop.owned')}</span></span>` : `<span class="upgrade-card__price">${formatMoney(upgrade.price)}</span>`}
          ${actionMarkup}
        </div>
      </article>`;
  }).join('');

  const content = `
    ${modalHeader({ title: t('shop.title'), iconName: 'bag', dismissible: true })}
    <div class="modal-body shop-body">
      <div class="shop-top">
        <p class="modal-lede">${t('shop.subtitle')}</p>
        <div class="pill pill--coins shop-funds" role="img" aria-label="${fundsAria}" title="${fundsAria}">
          <span class="pill__icon pill__icon--coin">${icon('coin')}</span>
          <span class="pill__value">${formatMoney(game.coins)}</span>
        </div>
      </div>
      <div class="upgrade-grid">${cards}</div>
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--secondary btn--wide" data-action="modal-close" data-focus-key="shop-back">
        ${icon('arrowLeft')}<span>${t('shop.back')}</span>
      </button>
    </footer>`;
  return modalFrame('shop', 'lg', true, content);
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

function renderSettings(vm: ViewModel): string {
  const { settings, locale, isFullscreen } = vm;
  const volumePercent = Math.round(settings.volume * 100);
  const volumeText = t('settings.volumeValue', { value: volumePercent });

  const textButton = (scale: number, labelKey: UiKey, keySuffix: string): string => {
    const active = settings.textScale === scale;
    return `<button type="button" class="seg-btn${active ? ' is-active' : ''}" data-action="set-text-scale" data-scale="${scale}" data-focus-key="settings-text-${keySuffix}" aria-pressed="${active}">${t(labelKey)}</button>`;
  };

  const switches = `
    <div class="settings-list">
      <div class="setting-row">
        <div class="setting-row__copy">
          <span class="setting-label">${t('settings.language')}</span>
          <span class="setting-desc">${t('settings.languageDesc')}</span>
        </div>
        <div class="setting-row__control">${langSwitchHtml(locale, 'settings')}</div>
      </div>

      <div class="setting-row">
        <div class="setting-row__copy">
          <span class="setting-label">${t('settings.textSize')}</span>
          <span class="setting-desc">${t('settings.textSizeDesc')}</span>
        </div>
        <div class="setting-row__control">
          <div class="segmented segmented--wrap" role="group" aria-label="${t('settings.textSize')}">
            ${textButton(1, 'settings.textNormal', 'normal')}
            ${textButton(1.12, 'settings.textLarge', 'large')}
            ${textButton(1.25, 'settings.textXLarge', 'xlarge')}
          </div>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-row__copy">
          <span class="setting-label" id="sound-label">${t('settings.sound')}</span>
          <span class="setting-desc">${t('settings.soundDesc')}</span>
        </div>
        <div class="setting-row__control">
          <button type="button" class="switch${settings.sound ? ' is-on' : ''}" role="switch" aria-checked="${settings.sound}" aria-label="${t('settings.sound')}" data-action="toggle-sound" data-focus-key="settings-sound">
            <span class="switch__thumb" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <div class="setting-row setting-row--volume">
        <label class="setting-label" for="volume-range">${t('settings.volume')}</label>
        <div class="setting-row__control setting-row__control--volume">
          <input type="range" id="volume-range" class="range" min="0" max="100" step="5" value="${volumePercent}" aria-label="${t('settings.volumeAria')}" aria-valuetext="${volumeText}" data-focus-key="settings-volume" />
          <output id="volume-value" class="range-value" for="volume-range">${volumeText}</output>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-row__copy">
          <span class="setting-label">${t('settings.motion')}</span>
          <span class="setting-desc">${t('settings.motionDesc')}</span>
        </div>
        <div class="setting-row__control">
          <button type="button" class="switch${settings.reducedMotion ? ' is-on' : ''}" role="switch" aria-checked="${settings.reducedMotion}" aria-label="${t('settings.motion')}" data-action="toggle-motion" data-focus-key="settings-motion">
            <span class="switch__thumb" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-row__copy">
          <span class="setting-label">${t('settings.fullscreen')}</span>
          <span class="setting-desc">${t('settings.fullscreenDesc')}</span>
        </div>
        <div class="setting-row__control">
          <button type="button" class="btn btn--secondary btn--small" data-action="toggle-fullscreen" data-focus-key="settings-fullscreen">
            ${icon(isFullscreen ? 'fullscreenExit' : 'fullscreenEnter')}<span>${isFullscreen ? t('hud.fullscreenExit') : t('hud.fullscreenEnter')}</span>
          </button>
        </div>
      </div>
    </div>`;

  const content = `
    ${modalHeader({ title: t('settings.title'), iconName: 'settings', dismissible: true })}
    <div class="modal-body settings-body">
      <p class="modal-lede">${t('settings.subtitle')}</p>
      ${switches}
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-focus-key="settings-done">${t('common.done')}</button>
    </footer>`;
  return modalFrame('settings', 'md', true, content);
}

/* ------------------------------------------------------------------ */
/* Help                                                                */
/* ------------------------------------------------------------------ */

function renderHelp(vm: ViewModel): string {
  void vm;
  const careItems: Array<{ action: CareAction; iconName: IconName; cost?: number }> = [
    { action: 'feed', iconName: 'bowl', cost: 4 },
    { action: 'play', iconName: 'ball' },
    { action: 'clean', iconName: 'sparkle' },
    { action: 'vet', iconName: 'stethoscope', cost: 18 },
  ];

  const content = `
    ${modalHeader({ eyebrow: t('help.kicker'), title: t('help.title'), iconName: 'help', dismissible: true })}
    <div class="modal-body help-body">
      <p class="modal-lede">${t('help.intro')}</p>
      <div class="help-sections">
        <section class="help-section">
          <h3>${icon('award')}<span>${t('help.goalTitle')}</span></h3>
          <p>${t('help.goalBody', { grant: formatMoney(BALANCE.dailyGrant) })}</p>
        </section>
        <section class="help-section">
          <h3>${icon('sun')}<span>${t('help.dayTitle')}</span></h3>
          <p>${t('help.dayBody', { pips: BALANCE.basePips })}</p>
          <ul class="help-care-list">
            ${careItems
              .map(
                (item) => `<li>${icon(item.iconName)}<span>${t(
                  `help.care.${item.action}` as UiKey,
                  item.cost ? { cost: formatMoney(item.cost) } : {},
                )}</span></li>`,
              )
              .join('')}
          </ul>
        </section>
        <section class="help-section">
          <h3>${icon('heartHands')}<span>${t('help.matchTitle')}</span></h3>
          <p>${t('help.matchBody')}</p>
        </section>
        <section class="help-section">
          <h3>${icon('moon')}<span>${t('help.overnightTitle')}</span></h3>
          <p>${t('help.overnightBody')}</p>
        </section>
        <section class="help-section">
          <h3>${icon('settings')}<span>${t('help.controlsTitle')}</span></h3>
          <p>${t('help.controlsBody')}</p>
        </section>
      </div>
    </div>
    <footer class="modal-foot">
      <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-focus-key="help-done">${t('help.cta')}</button>
    </footer>`;
  return modalFrame('help', 'lg', true, content);
}

/* ------------------------------------------------------------------ */
/* Pause menu                                                          */
/* ------------------------------------------------------------------ */

function renderMenu(vm: ViewModel): string {
  void vm;
  const content = `
    ${modalHeader({ title: t('menu.title'), iconName: 'paw', dismissible: true })}
    <div class="modal-body menu-body">
      <p class="modal-lede">${t('menu.subtitle')}</p>
      <div class="menu-actions">
        <button type="button" class="btn btn--primary btn--wide" data-action="modal-close" data-autofocus data-focus-key="menu-resume">${icon('arrowLeft')}<span>${t('menu.resume')}</span></button>
        <button type="button" class="btn btn--secondary btn--wide" data-action="open-modal" data-modal="help" data-focus-key="menu-help">${icon('help')}<span>${t('menu.help')}</span></button>
        <button type="button" class="btn btn--secondary btn--wide" data-action="open-modal" data-modal="settings" data-focus-key="menu-settings">${icon('settings')}<span>${t('menu.settings')}</span></button>
        <button type="button" class="btn btn--ghost btn--wide" data-action="quit-to-title" data-focus-key="menu-quit">${icon('home')}<span>${t('menu.quit')}</span></button>
      </div>
    </div>`;
  return modalFrame('menu', 'sm', true, content);
}

/* ------------------------------------------------------------------ */
/* Confirmations                                                       */
/* ------------------------------------------------------------------ */

type ConfirmConfig = {
  titleKey: UiKey;
  bodyKey: UiKey;
  ctaKey: UiKey;
  iconName: IconName;
};

const CONFIRM_CONFIG: Record<ConfirmKind, ConfirmConfig> = {
  newCampaign: {
    titleKey: 'confirm.newCampaign.title',
    bodyKey: 'confirm.newCampaign.body',
    ctaKey: 'confirm.newCampaign.cta',
    iconName: 'paw',
  },
  newEndless: {
    titleKey: 'confirm.newEndless.title',
    bodyKey: 'confirm.newEndless.body',
    ctaKey: 'confirm.newEndless.cta',
    iconName: 'sun',
  },
  endlessFromResults: {
    titleKey: 'confirm.endlessFromResults.title',
    bodyKey: 'confirm.endlessFromResults.body',
    ctaKey: 'confirm.endlessFromResults.cta',
    iconName: 'heart',
  },
  endDay: {
    titleKey: 'confirm.endDay.title',
    bodyKey: 'confirm.endDay.body',
    ctaKey: 'confirm.endDay.cta',
    iconName: 'moon',
  },
};

function renderConfirm(vm: ViewModel, modal: Extract<ModalState, { type: 'confirm' }>): string {
  const config = CONFIRM_CONFIG[modal.kind];
  const game = vm.ui.game;
  const body =
    modal.kind === 'endDay'
      ? t(config.bodyKey, { count: game?.pipsLeft ?? 0 })
      : t(config.bodyKey);
  const content = `
    ${modalHeader({ title: t(config.titleKey), iconName: config.iconName, dismissible: true })}
    <div class="modal-body confirm-body">
      <p>${body}</p>
    </div>
    <footer class="modal-foot">
      <div class="modal-foot__row">
        <button type="button" class="btn btn--ghost btn--grow" data-action="modal-close" data-autofocus data-focus-key="confirm-cancel">${t('common.cancel')}</button>
        <button type="button" class="btn btn--primary btn--grow" data-action="confirm-yes" data-kind="${modal.kind}" data-focus-key="confirm-yes">
          ${icon(config.iconName)}<span>${t(config.ctaKey)}</span>
        </button>
      </div>
    </footer>`;
  return modalFrame('confirm', 'sm', true, content);
}

/* ------------------------------------------------------------------ */

export function renderModal(vm: ViewModel): string {
  const modal: ActiveModal | null = vm.activeModal;
  if (!modal) return '';
  switch (modal.type) {
    case 'briefing':
      return renderBriefing(vm);
    case 'recap':
      return renderRecap(vm);
    case 'intro':
      return renderIntro(vm, modal);
    case 'adoption':
      return renderAdoption(vm, modal);
    case 'story':
      return renderStory(vm, modal);
    case 'shop':
      return renderShop(vm);
    case 'settings':
      return renderSettings(vm);
    case 'help':
      return renderHelp(vm);
    case 'menu':
      return renderMenu(vm);
    case 'confirm':
      return renderConfirm(vm, modal);
    default:
      return '';
  }
}
