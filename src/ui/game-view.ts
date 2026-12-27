import {
  BALANCE,
  CAMPAIGN_DAYS,
  CARE_ACTIONS,
  NEEDS,
  NEED_THRESHOLDS,
} from '../game/content';
import {
  careAvailability,
  findAnimal,
  getCareConfig,
  getPipsMax,
  isReady,
} from '../game/engine';
import type { AnimalState, CareAction, NeedKey, VisitorState } from '../game/types';
import { brandMark } from '../art/icons';
import type { ViewModel } from './types';
import {
  CARE_NAME_KEYS,
  NEED_ICONS,
  NEED_LABEL_KEYS,
  animalBio,
  careDisabledReason,
  careMetaHtml,
  careMetaText,
  icon,
  t,
  tCount,
  tText,
  traitLabel,
  visitorAvatarHtml,
  visitorHome,
  visitorQuote,
  wantsLabel,
} from './helpers';
import { escapeHtml, formatMoney } from '../i18n';
import { petLookFor, petPortrait } from '../art/pets';

function actorName(value: string): string {
  return escapeHtml(value);
}

function careStatusHtml(
  state: Parameters<typeof careAvailability>[0],
  action: CareAction,
  reason: NonNullable<ReturnType<typeof careAvailability>>,
): string {
  if (reason === 'used') return t('care.used');
  if (reason === 'full') return t('care.full');
  return escapeHtml(careDisabledReason(state, action, reason));
}

function needMarkup(animal: AnimalState, key: NeedKey): string {
  const value = animal.stats[key];
  const threshold = NEED_THRESHOLDS[key];
  const met = value >= threshold;
  const label = t(NEED_LABEL_KEYS[key]);
  return `
    <span class="need need--${key}${met ? ' is-met' : ''}">
      <span class="need__top">
        <span class="need__label">${icon(NEED_ICONS[key])}<span>${label}</span></span>
        <span class="need__value">${value}</span>
      </span>
      <span class="need__bar" aria-hidden="true">
        <span class="need__fill" style="width:${value}%"></span>
        <span class="need__tick" style="left:${threshold}%"></span>
      </span>
    </span>`;
}

function renderAnimalCard(animal: AnimalState, selected: boolean, index: number): string {
  const ready = isReady(animal);
  const speciesLabel = t(animal.species === 'dog' ? 'common.dog' : 'common.cat');
  const introId = `animal-intro-${index}`;
  const aria = t('animal.selectAria', {
    name: animal.name,
    species: speciesLabel,
    ready: ready ? t('animal.readyAria') : t('animal.notReadyAria'),
    belly: animal.stats.belly,
    spirits: animal.stats.spirits,
    clean: animal.stats.clean,
    health: animal.stats.health,
  });
  const art = petPortrait({ species: animal.species, look: animal.look });
  const look = petLookFor(animal.species, animal.look);
  return `
    <article class="animal-tile">
      <button
        type="button"
        class="animal-card animal-card--${animal.species}${selected ? ' is-selected' : ''}${ready ? ' is-ready' : ''}"
        data-action="select-animal"
        data-uid="${escapeHtml(animal.uid)}"
        data-testid="animal-card"
        data-focus-key="animal-${escapeHtml(animal.uid)}"
        aria-pressed="${selected}"
        aria-label="${aria}"
        aria-describedby="${introId}"
      >
        <span class="animal-card__art" style="--pet-bg:${look.bg};--pet-accent:${look.accent}">
          ${art}
          ${ready ? `<span class="ready-stamp" aria-hidden="true">${icon('check')}<span>${t('common.ready')}</span></span>` : ''}
          ${selected ? `<span class="animal-card__selected-dot" aria-hidden="true">${icon('paw')}</span>` : ''}
        </span>
        <span class="animal-card__body">
          <span class="animal-card__heading">
            <span class="animal-card__name">${actorName(animal.name)}</span>
            <span class="species-chip species-chip--${animal.species}">${speciesLabel}</span>
          </span>
          <span class="trait-list">
            ${animal.traits.map((trait) => `<span class="trait-chip">${traitLabel(trait)}</span>`).join('')}
          </span>
          <span class="needs-grid">
            ${NEEDS.map((key) => needMarkup(animal, key)).join('')}
          </span>
        </span>
      </button>
      <p class="animal-intro" id="${introId}">${escapeHtml(animalBio(animal))}</p>
    </article>`;
}

function renderCareButton(
  vm: ViewModel,
  animal: AnimalState,
  action: CareAction,
  index: number,
): string {
  const game = vm.ui.game!;
  const config = getCareConfig(game, action);
  const failure = careAvailability(game, animal, action);
  const name = t(CARE_NAME_KEYS[action]);
  const description = t(
    action === 'feed'
      ? 'care.feed.desc'
      : action === 'play'
        ? 'care.play.desc'
        : action === 'clean'
          ? 'care.clean.desc'
          : 'care.vet.desc',
  );
  const metaHtml = careMetaHtml(game, action);
  const metaText = careMetaText(game, action);
  const statusHtml = failure ? careStatusHtml(game, action, failure) : '';
  const statusText = failure ? careDisabledReason(game, action, failure) : '';
  const visibleMeta = failure ? statusHtml : metaHtml;
  const aria = failure
    ? `${name}. ${statusText}.`
    : `${name}. ${metaText}. ${tText('care.shortcut', { key: index + 1 })}`;
  const title = failure ? `${description} ${statusText}` : description;
  return `
    <button
      type="button"
      class="care-btn care-btn--${action}${failure ? ' is-disabled' : ''}${failure === 'used' ? ' is-used' : ''}"
      data-action="care"
      data-care="${action}"
      data-focus-key="care-${action}"
      aria-disabled="${failure ? 'true' : 'false'}"
      aria-label="${escapeHtml(aria)}"
      title="${escapeHtml(title)}"
    >
      <span class="care-btn__icon">${icon(config.icon)}</span>
      <span class="care-btn__text">
        <span class="care-btn__name">${name}</span>
        <span class="care-btn__meta">${visibleMeta}</span>
      </span>
      <span class="care-btn__key" aria-hidden="true"><kbd>${index + 1}</kbd></span>
      ${failure === 'used' ? `<span class="care-btn__done" aria-hidden="true">${icon('check')}</span>` : ''}
    </button>`;
}

function renderGuide(vm: ViewModel, selected: AnimalState | undefined): string {
  const game = vm.ui.game!;
  const stepCareDone = game.animals.some((animal) => isReady(animal));
  const steps: Array<{ key: string; done: boolean; active: boolean }> = [
    { key: 'play.guideStepPick', done: Boolean(selected), active: false },
    {
      key: 'play.guideStepCare',
      done: stepCareDone,
      active: Boolean(selected) && !stepCareDone,
    },
    { key: 'play.guideStepMeet', done: false, active: stepCareDone },
  ];
  return `
    <section class="guide-banner" aria-label="${t('play.guideTitle')}">
      <div class="guide-banner__title">
        <span class="guide-banner__spark">${icon('sparkle')}</span>
        <span>${t('play.guideTitle')}</span>
      </div>
      <ol class="guide-steps">
        ${steps
          .map(
            (step, index) => `
          <li class="guide-step${step.done ? ' is-done' : ''}${step.active ? ' is-active' : ''}">
            <span class="guide-step__dot" aria-hidden="true">${step.done ? icon('check') : index + 1}</span>
            <span>${t(step.key as 'play.guideStepPick')}</span>
          </li>`,
          )
          .join('')}
      </ol>
      <div class="guide-banner__actions">
        <button type="button" class="text-link text-link--small" data-action="open-modal" data-modal="help" data-focus-key="guide-help">
          ${icon('help')}<span>${t('play.guideHowTo')}</span>
        </button>
        <button type="button" class="icon-btn icon-btn--small icon-btn--ghost" data-action="dismiss-guide" data-focus-key="guide-dismiss" aria-label="${t('play.guideDismissAria')}" title="${t('play.guideDismissAria')}">
          ${icon('close')}
        </button>
      </div>
    </section>`;
}

function renderTray(vm: ViewModel, selected: AnimalState | undefined): string {
  if (!selected) return '';
  const game = vm.ui.game!;
  const ready = isReady(selected);
  const hint =
    game.pipsLeft <= 0
      ? t('play.trayOutOfTime')
      : ready
        ? t('play.trayReady')
        : t('play.trayNotReady');
  const storyLabel = escapeHtml(tText('play.storyButtonAria', { name: selected.name }));
  return `
    <section class="action-tray${ready ? ' is-ready' : ''}" aria-label="${t('play.trayAria', { name: selected.name })}">
      <div class="tray-animal">
        <span class="tray-animal__portrait" aria-hidden="true">
          ${petPortrait({ species: selected.species, look: selected.look, showBackground: false })}
        </span>
        <div class="tray-animal__info">
          <span class="tray-kicker">${t('play.trayKicker')}</span>
          <div class="tray-name-row">
            <h3 class="tray-name">${actorName(selected.name)}</h3>
            <span class="species-chip species-chip--${selected.species}">${t(selected.species === 'dog' ? 'common.dog' : 'common.cat')}</span>
          </div>
          <div class="tray-meta">
            <p class="tray-hint">${hint}</p>
            <button
              type="button"
              class="tray-story-btn"
              data-action="open-story"
              data-animal-uid="${escapeHtml(selected.uid)}"
              data-focus-key="story-${escapeHtml(selected.uid)}"
              aria-haspopup="dialog"
              aria-label="${storyLabel}"
              title="${storyLabel}"
            >${icon('book')}<span>${t('play.storyButton')}</span></button>
          </div>
        </div>
      </div>
      <div class="care-actions">
        ${CARE_ACTIONS.map((action, index) => renderCareButton(vm, selected, action, index)).join('')}
      </div>
    </section>`;
}

function renderVisitorCard(vm: ViewModel, visitor: VisitorState, selected: AnimalState | undefined): string {
  const game = vm.ui.game!;
  const blocked = !selected || game.pipsLeft < 1;
  const meetLabel = !selected
    ? t('visitor.selectFirst')
    : game.pipsLeft < 1
      ? t('visitor.noTime')
      : t('visitor.meet', { name: selected.name });
  const meetAria =
    !selected
      ? t('visitor.selectFirst')
      : game.pipsLeft < 1
        ? t('visitor.noTime')
        : t('visitor.meetAria', { animal: selected.name, name: visitor.name });
  const uid = escapeHtml(visitor.uid);
  return `
    <article class="visitor-card" data-testid="visitor-card">
      <div class="visitor-card__head">
        <span class="visitor-avatar">${visitorAvatarHtml(visitor)}</span>
        <div class="visitor-card__id">
          <h3 class="visitor-name">${escapeHtml(visitor.name)}</h3>
          <p class="visitor-home">${icon('home')}<span>${escapeHtml(visitorHome(visitor))}</span></p>
        </div>
      </div>
      <p class="visitor-quote"><q>${escapeHtml(visitorQuote(visitor))}</q></p>
      <ul class="pref-list" aria-label="${t('visitor.prefsAria')}">
        <li class="pref pref--wants">
          <span class="pref__icon" aria-hidden="true">${icon('paw')}</span>
          <span class="pref__text">${wantsLabel(visitor.species)}</span>
        </li>
        <li class="pref pref--must">
          <span class="pref__icon" aria-hidden="true">${icon('check')}</span>
          <span class="pref__text"><span class="pref__label">${t('visitor.mustLabel')}</span><span class="pref__value">${traitLabel(visitor.must)}</span></span>
        </li>
        <li class="pref pref--bonus">
          <span class="pref__icon" aria-hidden="true">${icon('heart')}</span>
          <span class="pref__text"><span class="pref__label">${t('visitor.bonusLabel')}</span><span class="pref__value">${traitLabel(visitor.bonus)}</span></span>
        </li>
        ${
          visitor.avoid
            ? `<li class="pref pref--avoid">
                <span class="pref__icon" aria-hidden="true">${icon('x')}</span>
                <span class="pref__text"><span class="pref__label">${t('visitor.avoidLabel')}</span><span class="pref__value">${traitLabel(visitor.avoid)}</span></span>
              </li>`
            : ''
        }
      </ul>
      <button
        type="button"
        class="btn btn--meet${blocked ? ' is-disabled' : ''}"
        data-action="open-intro"
        data-visitor="${uid}"
        data-focus-key="meet-${uid}"
        aria-disabled="${blocked ? 'true' : 'false'}"
        aria-label="${meetAria}"
        title="${meetAria}"
      >
        <span class="btn--meet__label">${meetLabel}</span>
        ${
          !blocked
            ? `<span class="btn--meet__cost">${icon('clock')}<span>${t('visitor.meetCost')}</span></span>`
            : `<span class="btn--meet__cost">${icon(selected ? 'clock' : 'paw')}</span>`
        }
      </button>
    </article>`;
}

export function renderGame(vm: ViewModel): string {
  const game = vm.ui.game!;
  const { settings, isFullscreen } = vm;
  const selected = findAnimal(game, vm.ui.selectedUid ?? '') ?? game.animals[0];
  const maxPips = getPipsMax(game);
  const campaign = game.mode === 'campaign';
  const dayShort = campaign
    ? t('hud.dayShortCampaign', { day: game.day, total: CAMPAIGN_DAYS })
    : t('hud.dayShortEndless', { day: game.day });
  const dayAria = campaign
    ? t('hud.dayAriaCampaign', { day: game.day, total: CAMPAIGN_DAYS })
    : t('hud.dayAriaEndless', { day: game.day });
  const timeAria = t('hud.timeAria', { left: game.pipsLeft, max: maxPips });
  const coinsAria = t('hud.coinsAria', { amount: formatMoney(game.coins) });
  const trustAria = campaign
    ? t('hud.trustAriaCampaign', { trust: game.trust, goal: BALANCE.goalTrust })
    : t('hud.trustAriaEndless', { trust: game.trust });
  const adoptionsAria = campaign
    ? t('hud.adoptionsAriaCampaign', { count: game.adoptions.length, goal: BALANCE.goalAdoptions })
    : t('hud.adoptionsAriaEndless', { count: game.adoptions.length });
  const soundAria = settings.sound ? t('hud.soundOnAria') : t('hud.soundOffAria');
  const fullscreenAria = isFullscreen ? t('hud.fullscreenExit') : t('hud.fullscreenEnter');
  const showGuide =
    campaign &&
    game.day === 1 &&
    game.adoptions.length === 0 &&
    !settings.tutorialDismissed &&
    game.animals.length > 0;

  const pips = Array.from({ length: maxPips }, (_, index) =>
    `<span class="pip${index < game.pipsLeft ? ' is-full' : ''}"></span>`,
  ).join('');
  const visitorsMarkup = game.visitors.length
    ? game.visitors.map((visitor) => renderVisitorCard(vm, visitor, selected)).join('')
    : `<div class="visitor-empty"><span class="visitor-empty__icon">${icon('heart')}</span><p>${t('play.visitorsEmpty')}</p></div>`;
  const animalsMarkup = game.animals.length
    ? `<div class="animal-grid" role="group" aria-label="${t('play.animalGridAria')}">${game.animals
        .map((animal, index) => renderAnimalCard(animal, selected?.uid === animal.uid, index))
        .join('')}</div>`
    : `<div class="kennel-empty">
        <div class="kennel-empty__art" aria-hidden="true">${icon('bed')}</div>
        <h3>${t('play.kennelEmptyTitle')}</h3>
        <p>${t('play.kennelEmptyBody')}</p>
      </div>`;

  return `
  <div class="game-shell">
    <h1 class="sr-only">${t('brand.name')} — ${dayAria}</h1>
    <div class="game-frame">
      <header class="hud">
        <div class="hud__brand" aria-hidden="true">
          ${brandMark('hud__mark')}
          <span class="hud__brand-text">${t('brand.short')}</span>
        </div>

        <div class="hud__stats">
          <div class="pill pill--day" role="img" aria-label="${dayAria}" title="${dayAria}" data-testid="hud-day">
            <span class="pill__icon">${icon('calendar')}</span>
            <span class="pill__value">${dayShort}</span>
          </div>
          <div class="pill pill--time" role="img" aria-label="${timeAria}" title="${timeAria}" data-testid="hud-pips">
            <span class="pill__icon">${icon('clock')}</span>
            <span class="pips" aria-hidden="true">${pips}</span>
            <span class="pill__value pill__value--pips">${game.pipsLeft}/${maxPips}</span>
          </div>
          <div class="pill pill--coins" role="img" aria-label="${coinsAria}" title="${coinsAria}" data-testid="hud-coins">
            <span class="pill__icon pill__icon--coin">${icon('coin')}</span>
            <span class="pill__value">${formatMoney(game.coins)}</span>
          </div>
          <div class="pill pill--trust" role="img" aria-label="${trustAria}" title="${trustAria}" data-testid="hud-trust">
            <span class="pill__icon pill__icon--heart">${icon('heart')}</span>
            <span class="pill__value">${game.trust}</span>
            <span class="trust-meter" aria-hidden="true">
              <span class="trust-meter__fill" style="width:${game.trust}%"></span>
              ${campaign ? `<span class="trust-meter__goal" style="left:${BALANCE.goalTrust}%"></span>` : ''}
            </span>
          </div>
          <div class="pill pill--adoptions" role="img" aria-label="${adoptionsAria}" title="${adoptionsAria}" data-testid="hud-adoptions">
            <span class="pill__icon pill__icon--paw">${icon('paw')}</span>
            <span class="pill__value">${campaign ? `${game.adoptions.length}/${BALANCE.goalAdoptions}` : game.adoptions.length}</span>
          </div>
        </div>

        <div class="hud__actions">
          <button type="button" class="btn btn--shop" data-action="open-modal" data-modal="shop" data-focus-key="hud-shop" aria-label="${t('hud.shopAria')}" title="${t('hud.shopAria')}">
            ${icon('bag')}<span class="btn--shop__label">${t('hud.shop')}</span>
          </button>
          <button type="button" class="icon-btn" data-action="toggle-sound" data-focus-key="hud-sound" aria-label="${soundAria}" title="${soundAria}">
            ${icon(settings.sound ? 'soundOn' : 'soundOff')}
          </button>
          <button type="button" class="icon-btn" data-action="toggle-fullscreen" data-focus-key="hud-fullscreen" aria-label="${fullscreenAria}" title="${fullscreenAria}">
            ${icon(isFullscreen ? 'fullscreenExit' : 'fullscreenEnter')}
          </button>
          <button type="button" class="icon-btn" data-action="open-modal" data-modal="menu" data-focus-key="hud-menu" aria-label="${t('hud.menuAria')}" title="${t('hud.menuAria')}">
            ${icon('menu')}
          </button>
        </div>
      </header>

      <main class="play-grid">
        <section class="kennel-panel" aria-labelledby="kennels-title">
          <div class="panel-head">
            <div class="panel-head__title">
              <h2 id="kennels-title">${t('play.kennelsTitle')}</h2>
              <span class="count-chip" data-testid="animal-count">${tCount('play.animalsCount', game.animals.length)}</span>
            </div>
            <button type="button" class="btn btn--endday" data-action="end-day" data-focus-key="end-day-btn" data-testid="end-day-btn" aria-label="${t('play.endDayAria', { day: game.day })}">
              ${icon('moon')}<span>${t('play.endDay')}</span>
            </button>
          </div>

          ${showGuide ? renderGuide(vm, selected) : ''}
          ${animalsMarkup}
          ${renderTray(vm, selected)}
        </section>

        <aside class="visitor-panel" aria-labelledby="visitors-title">
          <div class="panel-head panel-head--visitors">
            <div class="panel-head__title">
              <h2 id="visitors-title">${t('play.visitorsTitle')}</h2>
              <span class="count-chip" data-testid="visitor-count">${tCount('play.visitorsCount', game.visitors.length)}</span>
            </div>
          </div>
          <div class="visitor-list" role="group" aria-label="${t('play.visitorsListAria')}">
            ${visitorsMarkup}
          </div>
        </aside>
      </main>
    </div>
  </div>`;
}
