import type {
  AdoptionRecord,
  GameState,
  IntroEvaluation,
  Locale,
  SaveSlot,
} from '../game/types';
import type { Progress, Settings } from '../storage';

export type ConfirmKind = 'newCampaign' | 'newEndless' | 'endlessFromResults' | 'endDay';

export type ModalState =
  | { type: 'confirm'; kind: ConfirmKind }
  | { type: 'shop' }
  | { type: 'settings' }
  | { type: 'help' }
  | { type: 'menu' }
  | {
      type: 'intro';
      visitorUid: string;
      animalUid: string;
      failure?: { evaluation: IntroEvaluation };
    }
  | { type: 'adoption'; record: AdoptionRecord }
  | { type: 'story'; animalUid: string };

export type ActiveModal =
  | ModalState
  | { type: 'briefing' }
  | { type: 'recap' };

export type Screen = 'title' | 'game';

export interface UIState {
  screen: Screen;
  slot: SaveSlot | null;
  game: GameState | null;
  selectedUid: string | null;
  modal: ModalState | null;
  modalOpener: string | null;
  titleCampaign: GameState | null;
  titleEndless: GameState | null;
  titleCorrupt: boolean;
}

export interface ViewModel {
  locale: Locale;
  settings: Settings;
  progress: Progress;
  ui: UIState;
  activeModal: ActiveModal | null;
  isFullscreen: boolean;
}

export type PendingFocus = { kind: 'key'; key: string } | { kind: 'modalDefault' } | { kind: 'none' };
