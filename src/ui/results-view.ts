import { campaignResults } from '../game/engine';
import { brandMark } from '../art/icons';
import { petPortrait } from '../art/pets';
import { escapeHtml, formatMoney, t, tCount } from '../i18n';
import type { ViewModel } from './types';
import {
  fitLabel,
  icon,
  langSwitchHtml,
  letterBody,
} from './helpers';

export function renderResults(vm: ViewModel): string {
  const game = vm.ui.game!;
  const { locale, settings, isFullscreen } = vm;
  const results = campaignResults(game);
  const paws = results.paws;
  const titleKey = paws === 3 ? 'results.title3' : paws === 2 ? 'results.title2' : 'results.title1';
  const subtitleKey =
    paws === 3 ? 'results.subtitle3' : paws === 2 ? 'results.subtitle2' : 'results.subtitle1';
  const soundAria = settings.sound ? t('hud.soundOnAria') : t('hud.soundOffAria');
  const fullscreenAria = isFullscreen ? t('hud.fullscreenExit') : t('hud.fullscreenEnter');
  const pawsAria = tCount('results.pawsAria', paws);

  const medals = [0, 1, 2]
    .map(
      (index) =>
        `<span class="paw-medal${index < paws ? ' is-earned' : ''}" aria-hidden="true">${icon('paw')}</span>`,
    )
    .join('');

  const goalRow = (met: boolean, label: string, value: number, goal: number): string => {
    const width = Math.max(0, Math.min(100, Math.round((value / goal) * 100)));
    const statusText = t(met ? 'results.srMet' : 'results.srMissed');
    return `
      <li class="goal-row${met ? ' is-met' : ' is-missed'}">
        <span class="goal-row__mark" aria-hidden="true">${icon(met ? 'check' : 'x')}</span>
        <div class="goal-row__main">
          <span class="goal-row__label">${label}</span>
          <span class="goal-row__bar" aria-hidden="true"><span style="width:${width}%"></span></span>
        </div>
        <span class="goal-row__value">${t('results.goalValue', { value, goal })}<span class="sr-only"> — ${statusText}</span></span>
      </li>`;
  };

  const stats = [
    {
      key: 'results.statAdoptions',
      value: String(results.adoptions),
      iconName: 'paw' as const,
      tone: 'peach',
    },
    {
      key: 'results.statPerfect',
      value: String(results.perfectAdoptions),
      iconName: 'heart' as const,
      tone: 'rose',
    },
    {
      key: 'results.statTrust',
      value: String(results.trust),
      iconName: 'heartHands' as const,
      tone: 'sage',
    },
    {
      key: 'results.statFees',
      value: formatMoney(results.totalFees),
      iconName: 'coin' as const,
      tone: 'honey',
    },
  ]
    .map(
      (stat) => `
      <div class="stat-tile stat-tile--${stat.tone}">
        <span class="stat-tile__icon" aria-hidden="true">${icon(stat.iconName)}</span>
        <span class="stat-tile__value">${stat.value}</span>
        <span class="stat-tile__label">${t(stat.key as 'results.statAdoptions')}</span>
      </div>`,
    )
    .join('');

  const letters = game.adoptions.length
    ? `<div class="letters-grid">${game.adoptions
        .map(
          (adoption) => `
          <article class="letter-card">
            <div class="letter-card__top">
              <span class="letter-card__avatar" aria-hidden="true">${petPortrait({
                species: adoption.animalSpecies,
                look: adoption.animalLook,
              })}</span>
              <div class="letter-card__names">
                <span class="letter-card__animal">${escapeHtml(adoption.animalName)}</span>
                <span class="letter-card__family">${icon('heart')}<span>${escapeHtml(adoption.visitorName)}</span></span>
              </div>
              <span class="letter-card__stamp" aria-hidden="true">${icon('heart')}</span>
            </div>
            <p class="letter-card__greeting">${t('results.letterGreeting')}</p>
            <p class="letter-card__body">${escapeHtml(letterBody(adoption))}</p>
            <p class="letter-card__sign">${t('results.letterSign', { visitor: adoption.visitorName })}</p>
            <span class="fit-badge fit-badge--${adoption.fit}">${icon(adoption.fit === 'perfect' ? 'heart' : 'check')}<span>${fitLabel(adoption.fit)}</span></span>
          </article>`,
        )
        .join('')}</div>`
    : `<div class="letters-empty">${icon('heart')}<p>${t('results.noLetters')}</p></div>`;

  const confettiColors = ['#D97757', '#D98C92', '#E3AF4A', '#7FAE8F', '#8E80BA', '#5C92A9'];
  const confetti = Array.from({ length: 14 }, (_, index) => {
    const left = 3 + ((index * 37) % 94);
    const delay = (((index * 17) % 12) / 10).toFixed(1);
    const duration = (5 + ((index * 11) % 7)).toFixed(1);
    const size = 12 + ((index * 7) % 14);
    const iconName = index % 3 === 0 ? 'paw' : index % 3 === 1 ? 'heart' : 'sparkle';
    return `<span class="results-confetti__bit" style="left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;--bit-size:${size}px;color:${confettiColors[index % confettiColors.length]}">${icon(iconName)}</span>`;
  }).join('');

  return `
  <div class="results-screen" data-testid="results-screen" data-paws="${paws}">
    <div class="results-bg" aria-hidden="true">
      <span class="results-bg__blob results-bg__blob--one"></span>
      <span class="results-bg__blob results-bg__blob--two"></span>
    </div>
    <div class="results-confetti" aria-hidden="true">${confetti}</div>

    <header class="results-topbar">
      <div class="results-brand">
        ${brandMark('results-brand__mark')}
        <span class="results-brand__name">${t('brand.name')}</span>
      </div>
      <div class="results-topbar__actions">
        ${langSwitchHtml(locale, 'results')}
        <button type="button" class="icon-btn" data-action="toggle-sound" data-focus-key="results-sound" aria-label="${soundAria}" title="${soundAria}">
          ${icon(settings.sound ? 'soundOn' : 'soundOff')}
        </button>
        <button type="button" class="icon-btn" data-action="toggle-fullscreen" data-focus-key="results-fullscreen" aria-label="${fullscreenAria}" title="${fullscreenAria}">
          ${icon(isFullscreen ? 'fullscreenExit' : 'fullscreenEnter')}
        </button>
      </div>
    </header>

    <main class="results-main">
      <section class="results-hero">
        <p class="eyebrow eyebrow--center">${icon('sparkle')}<span>${t('results.kicker')}</span></p>
        <div class="paw-medals" role="img" aria-label="${pawsAria}" data-testid="paws-earned">
          ${medals}
        </div>
        <h1 class="results-title" id="results-title" tabindex="-1" data-focus-key="results-title">${t(titleKey)}</h1>
        <p class="results-subtitle">${t(subtitleKey)}</p>
      </section>

      <section class="results-panels">
        <div class="results-card results-card--goal">
          <h2 class="results-card__title">${icon('award')}<span>${t('results.goalTitle')}</span></h2>
          <ul class="goal-list">
            ${goalRow(results.metAdoptions, t('results.goalAdoptions', { goal: results.goalAdoptions }), results.adoptions, results.goalAdoptions)}
            ${goalRow(results.metTrust, t('results.goalTrust', { goal: results.goalTrust }), results.trust, results.goalTrust)}
          </ul>
        </div>
        <div class="results-card results-card--stats">
          <h2 class="results-card__title">${icon('paw')}<span>${t('results.statsTitle')}</span></h2>
          <div class="stats-grid">${stats}</div>
        </div>
      </section>

      <section class="results-letters">
        <div class="results-letters__head">
          <h2 class="results-card__title">${icon('heartHands')}<span>${t('results.lettersTitle')}</span></h2>
          <p class="results-letters__intro">${t('results.lettersIntro')}</p>
        </div>
        ${letters}
      </section>

      <section class="results-actions">
        <div class="results-cta">
          <button type="button" class="btn btn--primary btn--hero" data-action="results-continue-endless" data-focus-key="results-continue-endless">
            ${icon('sun')}<span>${t('results.continueEndless')}</span>${icon('arrowRight')}
          </button>
          <p class="results-cta__hint">${t('results.continueEndlessHint')}</p>
        </div>
        <div class="results-secondary-actions">
          <button type="button" class="btn btn--secondary" data-action="results-new-campaign" data-focus-key="results-new-campaign">
            ${icon('paw')}<span>${t('results.newCampaign')}</span>
          </button>
          <button type="button" class="btn btn--ghost" data-action="results-back-title" data-focus-key="results-back-title">
            ${icon('home')}<span>${t('results.backToTitle')}</span>
          </button>
        </div>
      </section>

      <footer class="results-footer">
        <span>${icon('leaf')}<span>${t('title.footer')}</span></span>
      </footer>
    </main>
  </div>`;
}
