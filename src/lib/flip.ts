/**
 * Shared-element FLIP helper (Keynote Magic Move / PPT Smooth Morph).
 * Captures the source element's screen geometry before a view swap and glides
 * the destination title smoothly from that exact origin using interruptible WAAPI.
 */

interface SharedRectSnapshot {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
  capturedAt: number;
}

let pending: SharedRectSnapshot | null = null;

export function captureSharedMorph(key: string, el: HTMLElement | null): void {
  if (!el || typeof window === "undefined") return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const cs = getComputedStyle(el);
  pending = {
    key,
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    fontSize: parseFloat(cs.fontSize) || 32,
    capturedAt: performance.now(),
  };
}

export function playSharedMorphLanding(key: string, el: HTMLElement | null): void {
  if (!el || !pending) return;
  if (pending.key !== key || performance.now() - pending.capturedAt > 500) {
    pending = null;
    return;
  }

  const from = pending;
  pending = null;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const to = el.getBoundingClientRect();
  if (to.width <= 0 || to.height <= 0) return;

  const toFs = parseFloat(getComputedStyle(el).fontSize) || from.fontSize;
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  const scale = Math.max(0.45, Math.min(2.2, from.fontSize / toFs));

  // Cancel any prior in-flight animation for instant interruptibility
  el.getAnimations().forEach((a) => a.cancel());

  el.animate(
    [
      {
        transformOrigin: "top left",
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
        opacity: 0.72,
      },
      {
        transformOrigin: "top left",
        transform: "translate3d(0, 0, 0) scale(1)",
        opacity: 1,
      },
    ],
    {
      duration: 460,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "none",
    },
  );
}
