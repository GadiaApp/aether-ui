import {
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  Placement,
  shift,
} from '@floating-ui/dom';

/** Pixels left between a box and the side of the screen */
const EDGE = 8;

export interface Nearness {
  placement: Placement;
  /** Tried in their order when there is no room at the first place */
  others: readonly Placement[];
  /** Pixels between the box and its anchor */
  gap: number;
  /** The anchor has left the screen, or the part that scrolls around it */
  gone?: () => void;
}

/**
 * Keeps a box next to its anchor while the page scrolls or changes, without leaving the screen. It
 * only covers the anchor when no side has enough room. The box has to be shown first. Returns what
 * stops it.
 */
export function keepNear(
  anchor: Element,
  box: HTMLElement,
  { placement, others, gap, gone }: Nearness,
) {
  let isOver = false;
  Object.assign(box.style, { position: 'fixed', inset: 'auto', margin: '0' });
  const place = async () => {
    const { x, y, middlewareData } = await computePosition(anchor, box, {
      strategy: 'fixed',
      placement,
      middleware: [
        offset(gap),
        flip({
          fallbackPlacements: [...others],
          crossAxis: false,
          padding: EDGE,
        }),
        shift({ crossAxis: true, padding: EDGE }),
        hide(),
      ],
    });
    if (isOver) return;
    Object.assign(box.style, { left: `${x}px`, top: `${y}px` });
    if (middlewareData.hide?.referenceHidden) gone?.();
  };
  const stop = autoUpdate(anchor, box, () => void place());
  return () => {
    isOver = true;
    stop();
  };
}

/** Beside what it is about, then under it or above */
export const BESIDE: Nearness = {
  placement: 'right-start',
  others: ['left-start', 'bottom-start', 'top-start'],
  gap: 8,
};
