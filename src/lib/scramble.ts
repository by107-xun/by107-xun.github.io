import { ref, watch, type Ref } from "vue";

const GLYPHS = "0123456789ABCDEF/:#*+-";

/**
 * Arknights: Endfield inspired rapid tactical readout scramble.
 * Resolves over ~170ms with exponential lock-in so coordinates & stage codes feel live.
 */
export function useScramble(source: Ref<string>, durationMs = 175): Ref<string> {
  const display = ref(source.value);
  let rafId = 0;

  function run(target: string) {
    if (typeof window === "undefined") {
      display.value = target;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      display.value = target;
      return;
    }
    window.cancelAnimationFrame(rafId);
    const start = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const locked = Math.floor(p * p * target.length);
      let out = "";
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (i < locked || ch === " " || ch === "/" || ch === "·" || ch === "-") {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      display.value = out;
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        display.value = target;
      }
    };

    rafId = window.requestAnimationFrame(step);
  }

  watch(source, (next) => run(next));
  return display;
}
