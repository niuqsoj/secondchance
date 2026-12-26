import { describe, expect, it, vi } from 'vitest';
import {
  createFullscreenAdapter,
  type FullscreenDocumentLike,
  type FullscreenElementLike,
} from '../src/fullscreen';

interface FakeOptions {
  standard?: boolean;
  webkit?: boolean;
  enabled?: boolean | undefined;
  webkitEnabled?: boolean | undefined;
  rejectRequest?: boolean;
}

function makeFakeDocument(options: FakeOptions = {}) {
  const state = { active: false, requests: 0, exits: 0 };
  const doc = new EventTarget() as EventTarget & FullscreenDocumentLike;
  const root = {} as FullscreenElementLike;
  if (options.standard !== false) {
    root.requestFullscreen = async () => {
      state.requests += 1;
      if (options.rejectRequest) throw new Error('Denied by browser');
      state.active = true;
      doc.fullscreenElement = {} as Element;
      doc.dispatchEvent(new Event('fullscreenchange'));
    };
  }
  if (options.webkit) {
    root.webkitRequestFullscreen = () => {
      state.requests += 1;
      state.active = true;
      doc.webkitFullscreenElement = {} as Element;
      doc.dispatchEvent(new Event('webkitfullscreenchange'));
    };
  }
  doc.documentElement = root;
  if ('enabled' in options) doc.fullscreenEnabled = options.enabled;
  if ('webkitEnabled' in options) doc.webkitFullscreenEnabled = options.webkitEnabled;
  doc.fullscreenElement = null;
  if (options.standard !== false || options.webkit) {
    doc.exitFullscreen = async () => {
      state.exits += 1;
      state.active = false;
      doc.fullscreenElement = null;
      doc.webkitFullscreenElement = null;
      doc.dispatchEvent(new Event('fullscreenchange'));
    };
  }
  return { doc, state };
}

describe('fullscreen adapter', () => {
  it('detects support and requests fullscreen through the standard API', async () => {
    const { doc, state } = makeFakeDocument({ enabled: true });
    const adapter = createFullscreenAdapter(doc);
    expect(adapter.isSupported()).toBe(true);
    expect(adapter.isFullscreen()).toBe(false);

    await adapter.request();
    expect(state.requests).toBe(1);
    expect(state.active).toBe(true);
    expect(adapter.isFullscreen()).toBe(true);

    await adapter.request(); // already fullscreen: no duplicate request
    expect(state.requests).toBe(1);
  });

  it('toggles out with exitFullscreen and reports state changes to listeners', async () => {
    const { doc, state } = makeFakeDocument({ enabled: true });
    const adapter = createFullscreenAdapter(doc);
    const changes: boolean[] = [];
    const unsubscribe = adapter.onChange((value) => changes.push(value));

    await adapter.toggle();
    expect(adapter.isFullscreen()).toBe(true);
    await adapter.toggle();
    expect(adapter.isFullscreen()).toBe(false);
    expect(state.requests).toBe(1);
    expect(state.exits).toBe(1);
    expect(changes).toEqual([true, false]);

    await adapter.exit(); // already out: no-op
    expect(state.exits).toBe(1);

    unsubscribe();
    await adapter.request();
    expect(changes).toEqual([true, false]);
  });

  it('propagates request rejections so the UI can show a gentle message', async () => {
    const { doc, state } = makeFakeDocument({ enabled: true, rejectRequest: true });
    const adapter = createFullscreenAdapter(doc);
    await expect(adapter.request()).rejects.toThrow('Denied by browser');
    expect(adapter.isFullscreen()).toBe(false);
    expect(state.requests).toBe(1);
  });

  it('falls back to webkit-prefixed methods and events', async () => {
    const { doc, state } = makeFakeDocument({ standard: false, webkit: true });
    const adapter = createFullscreenAdapter(doc);
    expect(adapter.isSupported()).toBe(true);
    const changes: boolean[] = [];
    adapter.onChange((value) => changes.push(value));

    await adapter.request();
    expect(adapter.isFullscreen()).toBe(true);
    expect(state.requests).toBe(1);
    await adapter.exit();
    expect(adapter.isFullscreen()).toBe(false);
    expect(state.exits).toBe(1);
    expect(changes).toEqual([true, false]);
  });

  it('reports unsupported browsers without throwing during detection', async () => {
    const unsupported = makeFakeDocument({ standard: false, webkit: false });
    const adapter = createFullscreenAdapter(unsupported.doc);
    expect(adapter.isSupported()).toBe(false);
    expect(adapter.isFullscreen()).toBe(false);
    await expect(adapter.toggle()).rejects.toThrow('Fullscreen is not supported');

    const disabled = makeFakeDocument({ enabled: false });
    expect(createFullscreenAdapter(disabled.doc).isSupported()).toBe(false);

    const webkitDisabled = makeFakeDocument({ webkit: true, webkitEnabled: false });
    expect(createFullscreenAdapter(webkitDisabled.doc).isSupported()).toBe(false);
  });

  it('stays in sync when the browser exits fullscreen on its own (Esc)', async () => {
    const { doc } = makeFakeDocument({ enabled: true });
    const adapter = createFullscreenAdapter(doc);
    const listener = vi.fn();
    adapter.onChange(listener);
    await adapter.request();
    expect(listener).toHaveBeenLastCalledWith(true);

    // Simulate the browser handling Esc directly.
    doc.fullscreenElement = null;
    doc.dispatchEvent(new Event('fullscreenchange'));
    expect(adapter.isFullscreen()).toBe(false);
    expect(listener).toHaveBeenLastCalledWith(false);
  });
});
