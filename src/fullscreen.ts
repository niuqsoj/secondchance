export interface FullscreenElementLike {
  requestFullscreen?: () => Promise<void> | void;
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export interface FullscreenDocumentLike extends EventTarget {
  fullscreenEnabled?: boolean;
  webkitFullscreenEnabled?: boolean;
  fullscreenElement?: Element | null;
  webkitFullscreenElement?: Element | null;
  documentElement: FullscreenElementLike;
  exitFullscreen?: () => Promise<void> | void;
  webkitExitFullscreen?: () => Promise<void> | void;
}

export interface FullscreenAdapter {
  isSupported(): boolean;
  isFullscreen(): boolean;
  request(): Promise<void>;
  exit(): Promise<void>;
  toggle(): Promise<void>;
  onChange(listener: (isFullscreen: boolean) => void): () => void;
}

/**
 * Small wrapper around the browser Fullscreen API with a webkit fallback.
 * The Fullscreen API only works from a user gesture, so callers always invoke
 * request()/toggle() directly from a click or keydown handler.
 */
export function createFullscreenAdapter(doc: FullscreenDocumentLike): FullscreenAdapter {
  function isSupported(): boolean {
    const root = doc.documentElement;
    const hasRequest =
      typeof root.requestFullscreen === 'function' || typeof root.webkitRequestFullscreen === 'function';
    if (!hasRequest) return false;
    if (doc.fullscreenEnabled === false) return false;
    if (doc.webkitFullscreenEnabled === false && doc.fullscreenEnabled !== true) return false;
    return true;
  }

  function isFullscreen(): boolean {
    return Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null);
  }

  async function request(): Promise<void> {
    if (isFullscreen()) return;
    const root = doc.documentElement;
    if (typeof root.requestFullscreen === 'function') {
      await root.requestFullscreen();
      return;
    }
    if (typeof root.webkitRequestFullscreen === 'function') {
      await root.webkitRequestFullscreen();
      return;
    }
    throw new Error('Fullscreen is not supported');
  }

  async function exit(): Promise<void> {
    if (!isFullscreen()) return;
    if (typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
      return;
    }
    if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
      return;
    }
    throw new Error('Fullscreen is not supported');
  }

  async function toggle(): Promise<void> {
    if (isFullscreen()) await exit();
    else await request();
  }

  function onChange(listener: (fullscreen: boolean) => void): () => void {
    const handler = (): void => listener(isFullscreen());
    doc.addEventListener('fullscreenchange', handler);
    doc.addEventListener('webkitfullscreenchange', handler);
    return () => {
      doc.removeEventListener('fullscreenchange', handler);
      doc.removeEventListener('webkitfullscreenchange', handler);
    };
  }

  return { isSupported, isFullscreen, request, exit, toggle, onChange };
}

export function createBrowserFullscreenAdapter(): FullscreenAdapter {
  return createFullscreenAdapter(document as unknown as FullscreenDocumentLike);
}
