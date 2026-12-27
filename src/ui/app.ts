import { AudioEngine } from '../audio';
import type { SfxName } from '../audio';
import {
  CARE_ACTIONS,
  UPGRADE_BY_ID,
} from '../game/content';
import {
  buyUpgrade,
  campaignResults,
  cloneState,
  confirmBriefing,
  continueAfterRecap,
  createCampaignState,
  createEndlessState,
  endDay,
  findAnimal,
  findVisitor,
  getCareConfig,
  meetVisitor,
  performCare,
} from '../game/engine';
import type {
  CareAction,
  GameState,
  Locale,
  SaveSlot,
  UpgradeId,
} from '../game/types';
import {
  createBrowserFullscreenAdapter,
  type FullscreenAdapter,
} from '../fullscreen';
import {
  detectLocale,
  escapeHtml,
  setLocale as setI18nLocale,
  tText,
  type MessageParams,
  type UiKey,
} from '../i18n';
import {
  TEXT_SCALES,
  getBrowserStorage,
  loadGame,
  loadProgress,
  loadSettings,
  saveGame,
  saveProgress,
  saveSettings,
  type Progress,
  type Settings,
  type StorageLike,
} from '../storage';
import { icon } from '../art/icons';
import { NEED_LABEL_KEYS, upgradeCopy } from './helpers';
import { renderGame } from './game-view';
import { renderModal } from './modal-views';
import { renderResults } from './results-view';
import { renderTitle } from './title-view';
import type {
  ActiveModal,
  ConfirmKind,
  ModalState,
  PendingFocus,
  UIState,
  ViewModel,
} from './types';

type ToastTone = 'default' | 'success' | 'warning';

const SFX_BY_CARE: Record<CareAction, SfxName> = {
  feed: 'feed',
  play: 'play',
  clean: 'clean',
  vet: 'vet',
};

const initialUI = (): UIState => ({
  screen: 'title',
  slot: null,
  game: null,
  selectedUid: null,
  modal: null,
  modalOpener: null,
  titleCampaign: null,
  titleEndless: null,
  titleCorrupt: false,
});

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return false;
}

export class App {
  private readonly root: HTMLElement;
  private readonly toastRoot: HTMLElement;
  private readonly live: HTMLElement;
  private readonly storage: StorageLike | null;

  private settings: Settings;
  private progress: Progress;
  private locale: Locale;
  private ui: UIState = initialUI();
  private isFullscreen = false;

  private readonly audio: AudioEngine;
  private readonly fullscreen: FullscreenAdapter;

  private pendingFocus: PendingFocus | null = null;
  private lastModalKey: string | null = null;
  private screenRoot: HTMLElement | null = null;
  private modalRoot: HTMLElement | null = null;

  private corruptNotified = false;
  private saveFailedNotified = false;

  constructor() {
    const root = document.getElementById('app');
    const toastRoot = document.getElementById('toast-root');
    const live = document.getElementById('live');
    if (!root || !toastRoot || !live) {
      throw new Error('The game could not find its mount points.');
    }
    this.root = root;
    this.toastRoot = toastRoot;
    this.live = live;

    this.storage = getBrowserStorage();
    this.settings = loadSettings(this.storage);
    this.progress = loadProgress(this.storage);
    this.locale = this.settings.locale ?? detectLocale();
    setI18nLocale(this.locale);
    this.applySettingsToDocument();

    this.audio = new AudioEngine({ sound: this.settings.sound, volume: this.settings.volume });
    this.fullscreen = createBrowserFullscreenAdapter();
    this.isFullscreen = this.fullscreen.isFullscreen();

    this.root.addEventListener('click', this.handleClick);
    this.root.addEventListener('input', this.handleInput);
    this.root.addEventListener('change', this.handleChange);
    document.addEventListener('keydown', this.handleKeydown);

    const unlock = (): void => this.audio.unlock();
    document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    document.addEventListener('keydown', unlock, { capture: true });

    this.fullscreen.onChange((fullscreen) => {
      this.isFullscreen = fullscreen;
      this.render();
    });

    this.refreshTitleData();
    this.updateDocumentMeta();
    this.render();
  }

  /* ---------------------------------------------------------------- */
  /* Settings, storage, and document                                   */
  /* ---------------------------------------------------------------- */

  private applySettingsToDocument(): void {
    document.documentElement.lang = this.locale;
    document.documentElement.style.setProperty('--text-scale', String(this.settings.textScale));
    document.documentElement.dataset.textScale =
      this.settings.textScale >= 1.25 ? 'xlarge' : this.settings.textScale > 1 ? 'large' : 'normal';
    document.documentElement.dataset.reducedMotion = this.settings.reducedMotion ? 'true' : 'false';
  }

  private updateDocumentMeta(): void {
    document.title = tText('meta.title');
    const meta = document.getElementById('meta-description');
    if (meta) meta.setAttribute('content', tText('meta.description'));
  }

  private persistSettings(): void {
    if (!saveSettings(this.settings, this.storage)) this.notifySaveFailure();
  }

  private persistProgress(): void {
    if (!saveProgress(this.progress, this.storage)) this.notifySaveFailure();
  }

  private persistGame(): void {
    if (!this.ui.slot || !this.ui.game) return;
    if (!saveGame(this.ui.slot, this.ui.game, this.storage)) this.notifySaveFailure();
  }

  private notifySaveFailure(): void {
    if (this.saveFailedNotified) return;
    this.saveFailedNotified = true;
    this.showToast('toast.saveFailed', {}, 'warning');
  }

  private refreshTitleData(): void {
    const campaign = loadGame('campaign', this.storage);
    const endless = loadGame('endless', this.storage);
    this.ui.titleCampaign = campaign.state;
    this.ui.titleEndless = endless.state;
    this.ui.titleCorrupt = campaign.corrupt || endless.corrupt;
    if (this.ui.titleCorrupt && !this.corruptNotified) {
      this.corruptNotified = true;
      this.showToast('toast.loadFailed', {}, 'warning');
    }
  }

  private unlockEndlessForResults(game: GameState): void {
    if (game.mode !== 'campaign' || game.phase !== 'results') return;
    const results = campaignResults(game);
    let changed = false;
    if (!this.progress.endlessUnlocked) {
      this.progress.endlessUnlocked = true;
      changed = true;
    }
    if (results.paws > this.progress.bestPaws) {
      this.progress.bestPaws = results.paws;
      changed = true;
    }
    if (changed) this.persistProgress();
  }

  /* ---------------------------------------------------------------- */
  /* Focus, modal state, and rendering                                 */
  /* ---------------------------------------------------------------- */

  private buildViewModel(activeModal: ActiveModal | null): ViewModel {
    return {
      locale: this.locale,
      settings: this.settings,
      progress: this.progress,
      ui: this.ui,
      activeModal,
      isFullscreen: this.isFullscreen,
    };
  }

  private resolveActiveModal(): ActiveModal | null {
    if (this.ui.screen === 'title') return this.ui.modal;
    const game = this.ui.game;
    if (!game) return null;
    if (game.phase === 'briefing') return { type: 'briefing' };
    if (game.phase === 'recap') return { type: 'recap' };
    if (game.phase === 'results') {
      return this.ui.modal && this.ui.modal.type === 'confirm' ? this.ui.modal : null;
    }
    return this.ui.modal;
  }

  private modalKey(modal: ActiveModal | null): string | null {
    if (!modal) return null;
    switch (modal.type) {
      case 'confirm':
        return `confirm:${modal.kind}`;
      case 'intro':
        return `intro:${modal.visitorUid}:${modal.animalUid}:${modal.failure ? 'failed' : 'fresh'}`;
      case 'adoption':
        return `adoption:${modal.record.animalUid}:${modal.record.day}`;
      case 'story':
        return `story:${modal.animalUid}`;
      default:
        return modal.type;
    }
  }

  private isDismissible(modal: ActiveModal): boolean {
    return modal.type !== 'briefing' && modal.type !== 'recap';
  }

  private activeFocusKey(): string | null {
    const active = document.activeElement;
    if (active instanceof HTMLElement && this.root.contains(active)) {
      return active.dataset.focusKey ?? null;
    }
    return null;
  }

  private findByFocusKey(key: string, withinModal: boolean): HTMLElement | null {
    const scope = withinModal ? this.modalRoot : this.screenRoot;
    if (!scope) return null;
    const candidates = Array.from(scope.querySelectorAll<HTMLElement>('[data-focus-key]'));
    const element = candidates.find((candidate) => candidate.dataset.focusKey === key);
    if (!element) return null;
    if ((element as HTMLButtonElement).disabled) return null;
    if (element.closest('[inert]')) return null;
    return element;
  }

  private getFocusable(container: HTMLElement): HTMLElement[] {
    const selector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((element) => {
      if (element.hasAttribute('disabled')) return false;
      if (element.getAttribute('aria-hidden') === 'true') return false;
      if (element.closest('[inert]')) return false;
      if (element.getClientRects().length === 0) return false;
      return element.tabIndex >= 0;
    });
  }

  private focusModalDefault(): HTMLElement | null {
    const modalRoot = this.modalRoot;
    if (!modalRoot) return null;
    const preferred = modalRoot.querySelector<HTMLElement>('[data-autofocus]');
    if (preferred && !preferred.hasAttribute('disabled')) return preferred;
    const focusables = this.getFocusable(modalRoot);
    if (focusables.length > 0) return focusables[0];
    return modalRoot.querySelector<HTMLElement>('.modal-card');
  }

  private render(): void {
    const previousFocus = this.activeFocusKey();
    const activeModal = this.resolveActiveModal();
    const newModalKey = this.modalKey(activeModal);
    const viewModel = this.buildViewModel(activeModal);

    let screenHtml: string;
    if (this.ui.screen === 'game' && this.ui.game) {
      screenHtml = this.ui.game.phase === 'results' ? renderResults(viewModel) : renderGame(viewModel);
    } else {
      screenHtml = renderTitle(viewModel);
    }
    const modalHtml = activeModal ? renderModal(viewModel) : '';
    const modalActive = Boolean(modalHtml);

    this.root.innerHTML = `
      <div id="screen-root" class="screen-root"${modalActive ? ' inert' : ''}>${screenHtml}</div>
      ${modalActive ? `<div id="modal-root">${modalHtml}</div>` : ''}
    `;
    this.screenRoot = this.root.querySelector<HTMLElement>('#screen-root');
    this.modalRoot = this.root.querySelector<HTMLElement>('#modal-root');

    const request = this.pendingFocus;
    this.pendingFocus = null;
    const modalChanged = newModalKey !== this.lastModalKey;
    let target: HTMLElement | null = null;

    if (request?.kind === 'key') {
      target = this.findByFocusKey(request.key, modalActive);
    } else if (request?.kind === 'modalDefault') {
      target = this.focusModalDefault();
    } else if (request === null) {
      if (modalActive && modalChanged) {
        target = this.focusModalDefault();
      } else if (previousFocus) {
        target = this.findByFocusKey(previousFocus, modalActive) ?? (modalActive ? this.focusModalDefault() : null);
      } else if (modalActive) {
        target = this.focusModalDefault();
      }
    }

    if (request?.kind === 'key' && !target && modalActive) {
      target = this.focusModalDefault();
    }
    if (modalActive && !target) {
      target = this.modalRoot?.querySelector<HTMLElement>('.modal-card') ?? null;
    }
    this.lastModalKey = newModalKey;
    if (target) {
      target.focus({ preventScroll: false });
    }
  }

  private openModal(modal: ModalState, openerKey?: string): void {
    const current = this.resolveActiveModal();
    const keepOpener =
      current !== null &&
      current.type !== 'confirm' &&
      current.type !== 'intro' &&
      current.type !== 'adoption' &&
      current.type !== 'story';
    if (!keepOpener) {
      this.ui.modalOpener = openerKey ?? this.activeFocusKey();
    }
    this.ui.modal = modal;
    this.pendingFocus = { kind: 'modalDefault' };
    this.audio.sfx('open');
    this.render();
  }

  private openConfirm(kind: ConfirmKind, openerKey?: string): void {
    this.openModal({ type: 'confirm', kind }, openerKey);
  }

  private closeActiveModal(): void {
    const active = this.resolveActiveModal();
    if (!active || !this.isDismissible(active)) return;
    const opener = this.ui.modalOpener;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.pendingFocus = opener ? { kind: 'key', key: opener } : { kind: 'none' };
    this.audio.sfx('click');
    this.render();
  }

  private trapFocus(event: KeyboardEvent): void {
    const modalRoot = this.modalRoot;
    if (!modalRoot) return;
    const focusables = this.getFocusable(modalRoot);
    const card = modalRoot.querySelector<HTMLElement>('.modal-card');
    if (focusables.length === 0) {
      event.preventDefault();
      card?.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (!modalRoot.contains(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Toasts and live announcements                                     */
  /* ---------------------------------------------------------------- */

  private pushToast(text: string, tone: ToastTone): void {
    while (this.toastRoot.children.length >= 3) {
      this.toastRoot.firstElementChild?.remove();
    }
    const toast = document.createElement('div');
    toast.className = `toast toast--${tone}`;
    toast.setAttribute('aria-hidden', 'true');
    const iconName = tone === 'success' ? 'heart' : tone === 'warning' ? 'warning' : 'leaf';
    toast.innerHTML = `<span class="toast__icon">${icon(iconName)}</span><span class="toast__text">${escapeHtml(text)}</span>`;
    this.toastRoot.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add('is-visible'));
    window.setTimeout(() => {
      toast.classList.remove('is-visible');
      window.setTimeout(() => toast.remove(), 280);
    }, 3400);
  }

  private announce(text: string): void {
    this.live.textContent = '';
    window.setTimeout(() => {
      this.live.textContent = text;
    }, 40);
  }

  private showToast(key: UiKey, params: MessageParams = {}, tone: ToastTone = 'default'): string {
    const text = tText(key, params);
    this.pushToast(text, tone);
    this.announce(text);
    return text;
  }

  /* ---------------------------------------------------------------- */
  /* Title actions                                                     */
  /* ---------------------------------------------------------------- */

  private makeSeed(): number {
    return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  }

  private startNewCampaign(): void {
    const game = createCampaignState(this.makeSeed());
    this.ui.screen = 'game';
    this.ui.slot = 'campaign';
    this.ui.game = game;
    this.ui.selectedUid = game.animals[0]?.uid ?? null;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.persistGame();
    this.audio.sfx('dayStart');
    this.pendingFocus = { kind: 'modalDefault' };
    this.render();
  }

  private startEndlessFresh(): void {
    const game = createEndlessState({ seed: this.makeSeed() });
    this.ui.screen = 'game';
    this.ui.slot = 'endless';
    this.ui.game = game;
    this.ui.selectedUid = game.animals[0]?.uid ?? null;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.persistGame();
    this.audio.sfx('dayStart');
    this.pendingFocus = { kind: 'modalDefault' };
    this.render();
  }

  private startEndlessFromCampaign(): void {
    const previous = this.ui.game;
    if (!previous) return;
    const game = createEndlessState({
      seed: this.makeSeed(),
      carry: { upgrades: previous.upgrades, coins: previous.coins, trust: previous.trust },
    });
    this.ui.screen = 'game';
    this.ui.slot = 'endless';
    this.ui.game = game;
    this.ui.selectedUid = game.animals[0]?.uid ?? null;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.persistGame();
    this.audio.sfx('dayStart');
    this.pendingFocus = { kind: 'modalDefault' };
    this.render();
  }

  private continueSlot(slot: SaveSlot): void {
    const loaded = loadGame(slot, this.storage);
    if (!loaded.state) {
      if (loaded.corrupt) this.showToast('toast.loadFailed', {}, 'warning');
      this.refreshTitleData();
      this.render();
      return;
    }
    const game = cloneState(loaded.state);
    this.ui.screen = 'game';
    this.ui.slot = slot;
    this.ui.game = game;
    this.ui.selectedUid = game.animals[0]?.uid ?? null;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    if (game.phase === 'results') {
      this.unlockEndlessForResults(game);
      this.pendingFocus = { kind: 'key', key: 'results-title' };
    } else if (game.phase === 'play') {
      this.pendingFocus = game.animals[0]
        ? { kind: 'key', key: `animal-${game.animals[0].uid}` }
        : { kind: 'key', key: 'end-day-btn' };
    } else {
      this.pendingFocus = { kind: 'modalDefault' };
    }
    this.audio.sfx('open');
    this.render();
  }

  private quitToTitle(): void {
    this.ui.screen = 'title';
    this.ui.slot = null;
    this.ui.game = null;
    this.ui.selectedUid = null;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.refreshTitleData();
    this.pendingFocus = { kind: 'key', key: 'title-campaign-primary' };
    this.audio.sfx('click');
    this.render();
  }

  private handleConfirm(kind: ConfirmKind): void {
    if (kind === 'newCampaign') {
      this.startNewCampaign();
    } else if (kind === 'newEndless') {
      this.startEndlessFresh();
    } else if (kind === 'endlessFromResults') {
      this.startEndlessFromCampaign();
    } else if (kind === 'endDay') {
      this.finalizeDay();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Core play actions                                                 */
  /* ---------------------------------------------------------------- */

  private selectAnimal(uid: string): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play' || this.ui.modal) return;
    if (!findAnimal(game, uid) || this.ui.selectedUid === uid) return;
    this.ui.selectedUid = uid;
    this.audio.sfx('select');
    this.render();
  }

  private doCare(action: CareAction): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play' || this.ui.modal) return;
    if (!CARE_ACTIONS.includes(action)) return;
    const uid = this.ui.selectedUid;
    if (!uid) return;
    const result = performCare(game, uid, action);
    if (!result.ok) return;
    this.ui.game = result.state;
    this.persistGame();
    const need = getCareConfig(result.state, action).need;
    const label = tText(NEED_LABEL_KEYS[need]);
    const toastKey: UiKey = result.newlyReady ? 'care.toastReady' : 'care.toast';
    this.showToast(
      toastKey,
      { name: result.animalName, label, gain: result.gain, value: result.statAfter },
      result.newlyReady ? 'success' : 'default',
    );
    this.audio.sfx(SFX_BY_CARE[action]);
    this.render();
  }

  private endDayRequest(): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play' || this.ui.modal) return;
    if (game.pipsLeft > 0 && game.animals.length > 0) {
      this.openConfirm('endDay', 'end-day-btn');
    } else {
      this.finalizeDay();
    }
  }

  private finalizeDay(): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play') return;
    const next = endDay(game);
    this.ui.game = next;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    if (this.ui.selectedUid && !findAnimal(next, this.ui.selectedUid)) {
      this.ui.selectedUid = next.animals[0]?.uid ?? null;
    }
    this.persistGame();
    this.audio.sfx('dayEnd');
    this.pendingFocus = { kind: 'modalDefault' };
    this.render();
  }

  private confirmBriefingAction(): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'briefing') return;
    const next = confirmBriefing(game);
    this.ui.game = next;
    if (this.ui.selectedUid && !findAnimal(next, this.ui.selectedUid)) {
      this.ui.selectedUid = next.animals[0]?.uid ?? null;
    }
    if (!this.ui.selectedUid && next.animals.length > 0) {
      this.ui.selectedUid = next.animals[0].uid;
    }
    this.persistGame();
    this.audio.sfx('open');
    this.pendingFocus = this.ui.selectedUid
      ? { kind: 'key', key: `animal-${this.ui.selectedUid}` }
      : { kind: 'key', key: 'end-day-btn' };
    this.render();
  }

  private recapContinue(): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'recap') return;
    const next = continueAfterRecap(game);
    this.ui.game = next;
    this.ui.modal = null;
    this.ui.modalOpener = null;
    if (next.phase === 'results') {
      this.unlockEndlessForResults(next);
      this.ui.selectedUid = null;
      this.persistGame();
      this.audio.sfx('perfect');
      this.pendingFocus = { kind: 'key', key: 'results-title' };
      this.render();
      return;
    }
    this.ui.selectedUid = next.animals[0]?.uid ?? null;
    this.persistGame();
    this.audio.sfx('dayStart');
    this.pendingFocus = { kind: 'modalDefault' };
    this.render();
  }

  private purchaseUpgrade(upgradeId: UpgradeId): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play') return;
    if (!(upgradeId in UPGRADE_BY_ID)) return;
    const result = buyUpgrade(game, upgradeId);
    if (!result.ok) return;
    this.ui.game = result.state;
    this.persistGame();
    this.audio.sfx('coin');
    const copy = upgradeCopy(upgradeId);
    this.showToast('shop.boughtToast', { name: copy.name }, 'success');
    this.pendingFocus = { kind: 'key', key: `upgrade-${upgradeId}` };
    this.render();
  }

  private openIntro(visitorUid: string): void {
    const game = this.ui.game;
    if (!game || game.phase !== 'play' || this.ui.modal) return;
    if (game.pipsLeft < 1) return;
    const animal = findAnimal(game, this.ui.selectedUid ?? '');
    const visitor = findVisitor(game, visitorUid);
    if (!animal || !visitor) return;
    this.ui.modal = { type: 'intro', visitorUid, animalUid: animal.uid };
    this.ui.modalOpener = this.activeFocusKey() ?? `meet-${visitorUid}`;
    this.pendingFocus = { kind: 'modalDefault' };
    this.audio.sfx('open');
    this.render();
  }

  private confirmIntro(): void {
    const modal = this.ui.modal;
    const game = this.ui.game;
    if (!modal || modal.type !== 'intro' || !game) return;
    const result = meetVisitor(game, modal.visitorUid, modal.animalUid);
    if (result.ok) {
      this.ui.game = result.state;
      const nextAnimal = result.state.animals[0];
      this.ui.selectedUid = nextAnimal?.uid ?? null;
      this.ui.modal = { type: 'adoption', record: result.adoption };
      this.ui.modalOpener = nextAnimal ? `animal-${nextAnimal.uid}` : 'end-day-btn';
      this.pendingFocus = { kind: 'modalDefault' };
      this.persistGame();
      this.audio.sfx(result.adoption.fit === 'perfect' ? 'perfect' : 'adopt');
      this.announce(
        `${tText(result.adoption.fit === 'perfect' ? 'intro.titlePerfect' : 'intro.titleGood')} ${tText('adopted.title', {
          animal: result.adoption.animalName,
          visitor: result.adoption.visitorName,
        })}`,
      );
      this.render();
      return;
    }
    if (result.reason === 'declined') {
      this.ui.game = result.state;
      this.ui.modal = {
        type: 'intro',
        visitorUid: modal.visitorUid,
        animalUid: modal.animalUid,
        failure: { evaluation: result.evaluation },
      };
      this.pendingFocus = { kind: 'modalDefault' };
      this.persistGame();
      this.audio.sfx('decline');
      this.announce(`${tText('intro.afterTitle')}. ${tText('intro.afterUsedPip')}`);
      this.render();
      return;
    }
    this.ui.modal = null;
    this.ui.modalOpener = null;
    this.render();
  }

  private dismissGuide(): void {
    this.settings.tutorialDismissed = true;
    this.persistSettings();
    this.audio.sfx('click');
    this.pendingFocus = this.ui.selectedUid
      ? { kind: 'key', key: `animal-${this.ui.selectedUid}` }
      : { kind: 'key', key: 'end-day-btn' };
    this.render();
  }

  /* ---------------------------------------------------------------- */
  /* Sound, language, accessibility                                    */
  /* ---------------------------------------------------------------- */

  private toggleSound(): void {
    const previousFocus = this.activeFocusKey();
    this.settings.sound = !this.settings.sound;
    this.audio.setEnabled(this.settings.sound);
    this.persistSettings();
    this.showToast(this.settings.sound ? 'toast.soundOn' : 'toast.soundOff', {}, 'default');
    this.pendingFocus = previousFocus ? { kind: 'key', key: previousFocus } : null;
    this.render();
  }

  private toggleMotion(): void {
    const previousFocus = this.activeFocusKey();
    this.settings.reducedMotion = !this.settings.reducedMotion;
    this.applySettingsToDocument();
    this.persistSettings();
    this.pendingFocus = previousFocus ? { kind: 'key', key: previousFocus } : null;
    this.render();
  }

  private setTextScale(scale: number): void {
    if (!(TEXT_SCALES as readonly number[]).includes(scale)) return;
    const previousFocus = this.activeFocusKey();
    this.settings.textScale = scale;
    this.applySettingsToDocument();
    this.persistSettings();
    this.pendingFocus = previousFocus ? { kind: 'key', key: previousFocus } : null;
    this.render();
  }

  private setLocaleChoice(locale: Locale): void {
    if (locale !== 'en' && locale !== 'fr') return;
    const previousFocus = this.activeFocusKey();
    if (locale === this.locale) {
      if (this.settings.locale !== locale) {
        this.settings.locale = locale;
        this.persistSettings();
      }
      return;
    }
    this.locale = locale;
    this.settings.locale = locale;
    setI18nLocale(locale);
    this.applySettingsToDocument();
    this.updateDocumentMeta();
    this.persistSettings();
    this.pendingFocus = previousFocus
      ? { kind: 'key', key: previousFocus }
      : { kind: 'none' };
    this.render();
  }

  private async toggleFullscreen(): Promise<void> {
    try {
      await this.fullscreen.toggle();
    } catch {
      this.showToast('toast.fullscreenUnavailable', {}, 'warning');
    }
  }

  /* ---------------------------------------------------------------- */
  /* Input handlers                                                    */
  /* ---------------------------------------------------------------- */

  private handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const actionElement = target.closest<HTMLElement>('[data-action]');
    if (!actionElement || !this.root.contains(actionElement)) return;
    const action = actionElement.dataset.action ?? '';
    if (action === 'modal-backdrop' && event.target !== actionElement) return;
    if (actionElement.getAttribute('aria-disabled') === 'true') return;

    switch (action) {
      case 'modal-backdrop':
        this.closeActiveModal();
        break;
      case 'modal-close':
        this.closeActiveModal();
        break;
      case 'open-modal': {
        const modalName = actionElement.dataset.modal;
        if (modalName === 'settings' || modalName === 'help' || modalName === 'shop' || modalName === 'menu') {
          this.openModal({ type: modalName }, actionElement.dataset.focusKey);
        }
        break;
      }
      case 'open-story': {
        const animalUid = actionElement.dataset.animalUid;
        if (animalUid && this.ui.game && findAnimal(this.ui.game, animalUid)) {
          this.openModal({ type: 'story', animalUid }, actionElement.dataset.focusKey);
        }
        break;
      }
      case 'toggle-sound':
        this.toggleSound();
        break;
      case 'toggle-fullscreen':
        void this.toggleFullscreen();
        break;
      case 'toggle-motion':
        this.toggleMotion();
        break;
      case 'set-text-scale':
        this.setTextScale(Number(actionElement.dataset.scale));
        break;
      case 'set-locale':
        this.setLocaleChoice(actionElement.dataset.locale as Locale);
        break;
      case 'title-new-campaign':
        if (this.ui.titleCampaign) this.openConfirm('newCampaign', actionElement.dataset.focusKey);
        else this.startNewCampaign();
        break;
      case 'continue-campaign':
        this.continueSlot('campaign');
        break;
      case 'title-new-endless':
        if (!this.progress.endlessUnlocked) break;
        if (this.ui.titleEndless) this.openConfirm('newEndless', actionElement.dataset.focusKey);
        else this.startEndlessFresh();
        break;
      case 'continue-endless':
        this.continueSlot('endless');
        break;
      case 'confirm-yes':
        this.handleConfirm((actionElement.dataset.kind ?? '') as ConfirmKind);
        break;
      case 'end-day':
        this.endDayRequest();
        break;
      case 'select-animal':
        this.selectAnimal(actionElement.dataset.uid ?? '');
        break;
      case 'care':
        this.doCare((actionElement.dataset.care ?? '') as CareAction);
        break;
      case 'open-intro':
        this.openIntro(actionElement.dataset.visitor ?? '');
        break;
      case 'intro-confirm':
        this.confirmIntro();
        break;
      case 'confirm-briefing':
        this.confirmBriefingAction();
        break;
      case 'recap-continue':
        this.recapContinue();
        break;
      case 'buy-upgrade':
        this.purchaseUpgrade((actionElement.dataset.upgrade ?? '') as UpgradeId);
        break;
      case 'dismiss-guide':
        this.dismissGuide();
        break;
      case 'quit-to-title':
        this.quitToTitle();
        break;
      case 'results-continue-endless': {
        const existing = loadGame('endless', this.storage);
        if (existing.state) this.openConfirm('endlessFromResults', actionElement.dataset.focusKey);
        else this.startEndlessFromCampaign();
        break;
      }
      case 'results-new-campaign':
        this.openConfirm('newCampaign', actionElement.dataset.focusKey);
        break;
      case 'results-back-title':
        this.quitToTitle();
        break;
      default:
        break;
    }
  };

  private handleInput = (event: Event): void => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.id === 'volume-range') {
      const value = Math.min(100, Math.max(0, Number(target.value) || 0));
      this.settings.volume = Math.round(value) / 100;
      this.audio.setVolume(this.settings.volume);
      const text = tText('settings.volumeValue', { value: Math.round(value) });
      const output = this.root.querySelector<HTMLOutputElement>('#volume-value');
      if (output) output.textContent = text;
      target.setAttribute('aria-valuetext', text);
    }
  };

  private handleChange = (event: Event): void => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.id === 'volume-range') {
      const value = Math.min(100, Math.max(0, Number(target.value) || 0));
      this.settings.volume = Math.round(value) / 100;
      this.audio.setVolume(this.settings.volume);
      this.persistSettings();
    }
  };

  private handleKeydown = (event: KeyboardEvent): void => {
    const activeModal = this.resolveActiveModal();
    if (event.key === 'Tab' && activeModal) {
      this.trapFocus(event);
      return;
    }
    if (event.key === 'Escape' && activeModal) {
      if (this.isDismissible(activeModal)) {
        event.preventDefault();
        this.closeActiveModal();
      }
      return;
    }
    if (isTypingTarget(event.target)) return;

    if (
      (event.key === 'f' || event.key === 'F') &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey &&
      !event.repeat
    ) {
      event.preventDefault();
      void this.toggleFullscreen();
      return;
    }

    if (
      !activeModal &&
      event.key >= '1' &&
      event.key <= '4' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.repeat
    ) {
      const game = this.ui.game;
      if (this.ui.screen === 'game' && game?.phase === 'play' && this.ui.selectedUid) {
        const action = CARE_ACTIONS[Number(event.key) - 1];
        if (action) {
          event.preventDefault();
          this.doCare(action);
        }
      }
    }
  };
}
