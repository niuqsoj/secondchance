import { CAMPAIGN_DAYS } from '../game/content';
import { shelterScene } from '../art/scene';
import { brandMark } from '../art/icons';
import type { ViewModel } from './types';
import { icon, langSwitchHtml, t } from './helpers';

export function renderTitle(vm: ViewModel): string {
  const { ui, settings, progress, locale, isFullscreen } = vm;
  const campaign = ui.titleCampaign;
  const endless = ui.titleEndless;
  const campaignIsResults = campaign?.phase === 'results';

  const campaignLabel = campaign
    ? t(campaignIsResults ? 'title.viewResults' : 'title.continueCampaign')
    : t('title.startCampaign');
  const campaignMeta = campaign
    ? t('title.campaignMetaContinue', {
        day: campaignIsResults ? CAMPAIGN_DAYS : campaign.day,
        total: CAMPAIGN_DAYS,
        count: campaign.adoptions.length,
      })
    : t('title.campaignMetaNew');
  const campaignAction = campaign ? 'continue-campaign' : 'title-new-campaign';
  const campaignIcon = campaignIsResults ? 'award' : 'paw';

  const soundAria = settings.sound ? t('title.soundOnAria') : t('title.soundOffAria');
  const fullscreenAria = isFullscreen ? t('title.fullscreenExit') : t('title.fullscreenEnter');

  let endlessMarkup = '';
  if (progress.endlessUnlocked) {
    const endlessLabel = endless ? t('title.continueEndless') : t('title.startEndless');
    const endlessMeta = endless
      ? t('title.endlessMetaContinue', { day: endless.day, count: endless.adoptions.length })
      : t('title.endlessMetaNew');
    const endlessAction = endless ? 'continue-endless' : 'title-new-endless';
    endlessMarkup = `
      <button type="button" class="hero-btn hero-btn--secondary" data-action="${endlessAction}" data-focus-key="title-endless-primary">
        <span class="hero-btn__icon">${icon(endless ? 'sun' : 'leaf')}</span>
        <span class="hero-btn__text">
          <span class="hero-btn__label">${endlessLabel}</span>
          <span class="hero-btn__meta">${endlessMeta}</span>
        </span>
        <span class="hero-btn__arrow">${icon('arrowRight')}</span>
      </button>
      ${endless ? `<button type="button" class="quiet-link" data-action="title-new-endless" data-focus-key="title-new-endless">${icon('paw')}<span>${t('title.newEndless')}</span></button>` : ''}
    `;
  } else {
    endlessMarkup = `
      <div class="hero-btn hero-btn--locked" role="group" aria-label="${t('title.startEndless')}" aria-disabled="true">
        <span class="hero-btn__icon">${icon('lock')}</span>
        <span class="hero-btn__text">
          <span class="hero-btn__label">${t('title.startEndless')}</span>
          <span class="hero-btn__meta">${t('title.endlessLocked')}</span>
        </span>
        <span class="hero-btn__arrow">${icon('sparkle')}</span>
      </div>
    `;
  }

  return `
  <div class="title-screen">
    <div class="title-glow title-glow--one" aria-hidden="true"></div>
    <div class="title-glow title-glow--two" aria-hidden="true"></div>

    <header class="title-topbar">
      <div class="title-brand">
        ${brandMark('title-brand__mark')}
        <span class="title-brand__text">
          <span class="title-brand__kicker">${t('brand.name')}</span>
        </span>
      </div>
      <div class="title-topbar__actions">
        ${langSwitchHtml(locale, 'title')}
        <button type="button" class="icon-btn" data-action="toggle-sound" data-focus-key="title-sound" aria-label="${soundAria}" title="${soundAria}">
          ${icon(settings.sound ? 'soundOn' : 'soundOff')}
        </button>
        <button type="button" class="icon-btn" data-action="toggle-fullscreen" data-focus-key="title-fullscreen" aria-label="${fullscreenAria}" title="${fullscreenAria}">
          ${icon(isFullscreen ? 'fullscreenExit' : 'fullscreenEnter')}
        </button>
        <button type="button" class="icon-btn" data-action="open-modal" data-modal="settings" data-focus-key="title-settings" aria-label="${t('title.settingsAria')}" title="${t('title.settingsAria')}">
          ${icon('settings')}
        </button>
      </div>
    </header>

    <main class="title-hero">
      <section class="title-copy">
        <p class="eyebrow">${icon('paw')}<span>${t('title.eyebrow')}</span></p>
        <h1 class="title-heading">
          <span class="title-heading__top">${t('title.h1a')}</span>
          <em class="title-heading__bottom">${t('title.h1b')}</em>
        </h1>
        <p class="title-lead">${t('title.lead')}</p>

        <div class="title-actions">
          <button type="button" class="hero-btn hero-btn--primary" data-action="${campaignAction}" data-focus-key="title-campaign-primary">
            <span class="hero-btn__icon">${icon(campaignIcon)}</span>
            <span class="hero-btn__text">
              <span class="hero-btn__label">${campaignLabel}</span>
              <span class="hero-btn__meta">${campaignMeta}</span>
            </span>
            <span class="hero-btn__arrow">${icon('arrowRight')}</span>
          </button>
          ${campaign ? `<button type="button" class="quiet-link quiet-link--indent" data-action="title-new-campaign" data-focus-key="title-new-campaign">${icon('paw')}<span>${t('title.newCampaign')}</span></button>` : ''}
          ${endlessMarkup}
          <button type="button" class="text-link" data-action="open-modal" data-modal="help" data-focus-key="title-help">
            ${icon('help')}<span>${t('title.howToPlay')}</span>
          </button>
        </div>
      </section>

      <section class="title-art" aria-label="${t('brand.name')}">
        <div class="title-art__sun" aria-hidden="true"></div>
        <div class="title-art__frame">
          ${shelterScene(t('brand.name'), t('title.sceneDesc'))}
        </div>
        <div class="title-art__badge" aria-hidden="true">
          ${icon('heart')}<span>${t('title.footer')}</span>
        </div>
      </section>
    </main>

    <footer class="title-footer">
      <span class="title-footer__note">${icon('leaf')}<span>${t('title.footer')}</span></span>
      <span class="title-footer__meta">${t('brand.name')}</span>
    </footer>
  </div>`;
}
