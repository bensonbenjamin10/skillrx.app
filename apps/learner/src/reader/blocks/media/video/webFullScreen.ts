/**
 * Full screen on the web, by whatever the browser has (review M1). Most browsers take the player's box (our foot comes
 * along); older Safari takes it by `webkitRequestFullscreen`; iPhone Safari has neither and can only put the video
 * element itself full screen (`webkitEnterFullscreen`), where iOS shows its own controls: accepted there. Where there is
 * no way at all the foot shows no button. Nothing here throws.
 */
export interface FullDoc {
  fullscreenEnabled?: boolean;
  webkitFullscreenEnabled?: boolean;
  fullscreenElement?: unknown;
  webkitFullscreenElement?: unknown;
  exitFullscreen?: () => Promise<void> | void;
  webkitExitFullscreen?: () => void;
}
export interface FullBox {
  requestFullscreen?: () => Promise<void> | void;
  webkitRequestFullscreen?: () => void;
}
export interface FullVideo {
  webkitEnterFullscreen?: () => void;
}

const boxWay = (doc: FullDoc, box: FullBox | null): boolean =>
  !!box && ((!!doc.fullscreenEnabled && typeof box.requestFullscreen === 'function') || (!!doc.webkitFullscreenEnabled && typeof box.webkitRequestFullscreen === 'function'));

/** Whether this browser can put the clip full screen at all. */
export const canFullScreen = (doc: FullDoc, box: FullBox | null, video: FullVideo | null): boolean => boxWay(doc, box) || typeof video?.webkitEnterFullscreen === 'function';

const quiet = (run: () => Promise<void> | void): void => {
  try {
    const p = run();
    if (p && typeof p.catch === 'function') p.catch(() => undefined);
  } catch {
    // A browser that refuses (no user gesture, no metadata yet) leaves the clip as it is.
  }
};

/** Full screen on, or off when it is on. */
export function toggleFullScreen(doc: FullDoc, box: FullBox | null, video: FullVideo | null): void {
  if (doc.fullscreenElement || doc.webkitFullscreenElement) {
    if (typeof doc.exitFullscreen === 'function') quiet(() => doc.exitFullscreen?.());
    else if (typeof doc.webkitExitFullscreen === 'function') quiet(() => doc.webkitExitFullscreen?.());
    return;
  }
  if (box && doc.fullscreenEnabled && typeof box.requestFullscreen === 'function') quiet(() => box.requestFullscreen?.());
  else if (box && doc.webkitFullscreenEnabled && typeof box.webkitRequestFullscreen === 'function') quiet(() => box.webkitRequestFullscreen?.());
  else if (typeof video?.webkitEnterFullscreen === 'function') quiet(() => video.webkitEnterFullscreen?.());
}
