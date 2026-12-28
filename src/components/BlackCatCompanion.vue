<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { playCatMeow, playCatPurr } from "../lib/sound";

const props = defineProps<{
  laserOn: boolean;
  patCount: number;
}>();

const emit = defineEmits<{
  (e: "pat"): void;
  (e: "secret-meow"): void;
}>();

const CAT_LINES = [
  "喵。",
  "按 L 掏激光笔。",
  "敲 meow 试试。",
  "别熬太晚。",
  "尾巴摇得挺累的。",
  "小鱼干呢？",
];

interface PawPrint {
  id: number;
  x: number;
  y: number;
  rot: number;
}

function getDefaultHomeX(): number {
  if (typeof window === "undefined") return 900;
  return Math.max(40, window.innerWidth - 114);
}

const catX = ref(getDefaultHomeX());
const catVx = ref(0);
const facingLeft = ref(false);
const tucked = ref(false);
const sleepy = ref(false);
const pouncing = ref(false);
const squishing = ref(false);
const running = ref(false);
const nearCursor = ref(false);
const returningHome = ref(false);
const bubbleText = ref("");
const laserPos = ref({ x: -100, y: -100 });
const pawPrints = ref<PawPrint[]>([]);
const purrBurstKey = ref(0);

let raf = 0;
let idleTimer = 0;
let bubbleTimer = 0;
let returnTimer = 0;
let pawSeq = 0;
let lastPawX = 0;
let keyBuffer = "";
const mouse = { x: -999, y: -999 };

const tailSpeed = computed(() => {
  if (sleepy.value) return "4.8s";
  if (props.laserOn || running.value) return "0.6s";
  if (nearCursor.value) return "1.1s";
  return "2.4s";
});

function showBubble(msg: string, ms = 2600) {
  bubbleText.value = msg;
  window.clearTimeout(bubbleTimer);
  bubbleTimer = window.setTimeout(() => {
    bubbleText.value = "";
  }, ms);
}

function resetIdle() {
  if (sleepy.value) {
    sleepy.value = false;
    pounceOnce();
  }
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (!props.laserOn) sleepy.value = true;
  }, 26000);
}

function spawnPaw(x: number, y?: number) {
  const id = ++pawSeq;
  pawPrints.value.push({
    id,
    x,
    y: y ?? 14 + Math.random() * 14,
    rot: (Math.random() - 0.5) * 30,
  });
  if (pawPrints.value.length > 14) pawPrints.value.shift();
  window.setTimeout(() => {
    pawPrints.value = pawPrints.value.filter((p) => p.id !== id);
  }, 1800);
}

function pounceOnce() {
  pouncing.value = false;
  requestAnimationFrame(() => {
    pouncing.value = true;
    window.setTimeout(() => {
      pouncing.value = false;
    }, 440);
  });
}

function triggerCelebration(reason: string) {
  pounceOnce();
  playCatMeow();
  showBubble(reason, 3600);
  const w = window.innerWidth;
  for (let i = 0; i < 10; i++) {
    window.setTimeout(() => {
      spawnPaw(40 + Math.random() * (w - 80), 16 + Math.random() * 40);
    }, i * 90);
  }
}

function onPatCat() {
  if (tucked.value) {
    tucked.value = false;
    pounceOnce();
    playCatMeow();
    return;
  }
  resetIdle();
  emit("pat");
  squishing.value = false;
  requestAnimationFrame(() => {
    squishing.value = true;
    window.setTimeout(() => {
      squishing.value = false;
    }, 400);
  });
  purrBurstKey.value++;
  const nextCount = props.patCount + 1;
  if (nextCount > 0 && nextCount % 7 === 0) {
    triggerCelebration(`PAT × ${nextCount} // 喵！`);
    emit("secret-meow");
  } else {
    if (nextCount % 3 === 0) playCatMeow();
    else playCatPurr();
    showBubble(CAT_LINES[nextCount % CAT_LINES.length]);
  }
}

function onPointerMove(e: PointerEvent) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (props.laserOn) laserPos.value = { x: e.clientX, y: e.clientY };
  const dist = Math.hypot(e.clientX - (catX.value + 38), e.clientY - (window.innerHeight - 44));
  nearCursor.value = dist < 170;
  resetIdle();
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.key.length === 1) {
    keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-6);
    if (keyBuffer.endsWith("meow")) {
      keyBuffer = "";
      tucked.value = false;
      triggerCelebration("CODE: MEOW // 解锁");
      emit("secret-meow");
    }
  }
}

function onResize() {
  const maxX = Math.max(24, window.innerWidth - 96);
  if (catX.value > maxX) catX.value = maxX;
}

function tick() {
  raf = requestAnimationFrame(tick);
  if (document.hidden || tucked.value) return;

  const minX = 20;
  const maxX = Math.max(40, window.innerWidth - 96);

  if (props.laserOn && laserPos.value.x > 0) {
    const targetX = Math.min(maxX, Math.max(minX, laserPos.value.x - 38));
    const dx = targetX - catX.value;
    if (Math.abs(dx) > 10) {
      facingLeft.value = dx < 0;
      catVx.value += Math.sign(dx) * Math.min(1.45, Math.abs(dx) * 0.036);
      catVx.value *= 0.86;
      catX.value = Math.min(maxX, Math.max(minX, catX.value + catVx.value));
      running.value = Math.abs(catVx.value) > 0.7;
      if (Math.abs(catX.value - lastPawX) > 48) {
        lastPawX = catX.value;
        spawnPaw(catX.value + 32);
      }
    } else {
      catVx.value *= 0.7;
      if (running.value) {
        running.value = false;
        pounceOnce();
        playCatPurr();
      }
    }
  } else if (returningHome.value) {
    const homeX = getDefaultHomeX();
    const dx = homeX - catX.value;
    if (Math.abs(dx) > 6) {
      facingLeft.value = dx < 0;
      catVx.value += Math.sign(dx) * Math.min(0.7, Math.abs(dx) * 0.022);
      catVx.value *= 0.88;
      catX.value = Math.min(maxX, Math.max(minX, catX.value + catVx.value));
      running.value = Math.abs(catVx.value) > 0.6;
    } else {
      catVx.value = 0;
      facingLeft.value = false;
      running.value = false;
      returningHome.value = false;
    }
  } else {
    catVx.value *= 0.82;
    running.value = false;
    if (nearCursor.value && mouse.x > 0) {
      facingLeft.value = mouse.x < catX.value + 38;
    }
  }
}

watch(
  () => props.laserOn,
  (on) => {
    window.clearTimeout(returnTimer);
    if (on) {
      returningHome.value = false;
      tucked.value = false;
      sleepy.value = false;
      showBubble("发现红点！", 2000);
      playCatMeow();
    } else {
      running.value = false;
      returnTimer = window.setTimeout(() => {
        if (!props.laserOn) returningHome.value = true;
      }, 1200);
    }
  }
);

onMounted(() => {
  lastPawX = catX.value;
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", onResize);
  resetIdle();
  raf = requestAnimationFrame(tick);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  window.clearTimeout(idleTimer);
  window.clearTimeout(bubbleTimer);
  window.clearTimeout(returnTimer);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("resize", onResize);
});
</script>

<template>
  <div
    v-if="laserOn && laserPos.x > 0"
    class="laser-cursor"
    :style="{ transform: `translate3d(${laserPos.x}px, ${laserPos.y}px, 0)` }"
    aria-hidden="true"
  />

  <div class="paw-layer" aria-hidden="true">
    <span
      v-for="p in pawPrints"
      :key="p.id"
      class="paw-print"
      :style="{ left: `${p.x}px`, bottom: `${p.y}px`, transform: `rotate(${p.rot}deg)` }"
    >
      ✦
    </span>
  </div>

  <div
    class="cat-anchor"
    :class="{ tucked, sleepy, pouncing, squishing, running, 'facing-left': facingLeft }"
    :style="{ transform: `translate3d(${catX}px, 0, 0)`, '--tail-speed': tailSpeed }"
  >
    <Transition name="bubble-pop">
      <div
        v-if="bubbleText && !tucked"
        class="cat-bubble"
        :class="{ 'align-left': catX < 240 }"
      >
        <span class="bubble-inner">{{ bubbleText }}</span>
      </div>
    </Transition>

    <div v-if="sleepy && !tucked" class="zzz-stack mono" aria-hidden="true">
      <span>z</span><span>Z</span><span>z</span>
    </div>

    <div v-if="purrBurstKey > 0" :key="purrBurstKey" class="purr-ring" aria-hidden="true" />

    <button
      type="button"
      class="cat-actor"
      :title="tucked ? '叫出黑猫' : 'CAT-07（按 L 逗猫）'"
      @click="onPatCat"
    >
      <img src="/assets/cat/cat-tail.png" alt="" class="cat-tail" aria-hidden="true" />
      <img src="/assets/cat/cat-body.png" alt="CAT-07 小黑猫" class="cat-body" />
    </button>

    <button
      v-if="!tucked"
      type="button"
      class="tuck-btn mono"
      title="收起黑猫"
      aria-label="收起黑猫"
      @click.stop="tucked = true"
    >
      -
    </button>
  </div>
</template>

<style scoped>
.laser-cursor {
  position: fixed;
  top: -7px;
  left: -7px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff 0%, #e61e2a 45%, rgba(230, 30, 42, 0) 78%);
  box-shadow: 0 0 18px 4px rgba(230, 30, 42, 0.85);
  pointer-events: none;
  z-index: 190;
  will-change: transform;
}

.paw-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 64;
}

.paw-print {
  position: fixed;
  font-size: 13px;
  color: var(--crimson);
  opacity: 0;
  animation: pawFade 1.7s ease-out forwards;
}

@keyframes pawFade {
  0% { opacity: 0; transform: scale(0.5); }
  15% { opacity: 0.9; transform: scale(1.1); }
  100% { opacity: 0; transform: translateY(-16px) scale(0.8); }
}

.cat-anchor {
  position: fixed;
  left: 0;
  bottom: 27px;
  z-index: 68;
  width: 82px;
  height: 74px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  will-change: transform;
  transition: bottom 0.34s var(--ease-snap);
}

.cat-anchor.tucked {
  bottom: -26px;
}

.cat-actor {
  position: relative;
  width: 76px;
  height: 70px;
  border: 0;
  background: transparent;
  padding: 0;
  display: block;
  transform-origin: bottom center;
  transition: transform 0.22s var(--ease-snap);
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.42));
}

.cat-anchor.facing-left .cat-actor {
  transform: scaleX(-1);
}

.cat-body {
  position: relative;
  z-index: 2;
  width: 64px;
  height: 60px;
  object-fit: contain;
  display: block;
  user-select: none;
  -webkit-user-drag: none;
  animation: catBreathe 3.8s ease-in-out infinite;
  transform-origin: bottom center;
}

.cat-tail {
  position: absolute;
  right: 2px;
  bottom: 10px;
  z-index: 1;
  width: 26px;
  height: 38px;
  object-fit: contain;
  transform-origin: 20% 85%;
  animation: tailWag var(--tail-speed, 2.4s) ease-in-out infinite;
  user-select: none;
  -webkit-user-drag: none;
}

@keyframes tailWag {
  0%, 100% { transform: rotate(-10deg); }
  50% { transform: rotate(16deg); }
}

@keyframes catBreathe {
  0%, 100% { transform: scale(1, 1); }
  50% { transform: scale(1.02, 0.975); }
}

.cat-anchor.running .cat-body {
  animation: catHop 0.22s ease-in-out infinite alternate;
}

@keyframes catHop {
  from { transform: translateY(0) rotate(-3deg); }
  to { transform: translateY(-7px) rotate(4deg); }
}

.cat-anchor.pouncing .cat-body {
  animation: catPounce 0.42s var(--ease-snap);
}

@keyframes catPounce {
  0% { transform: scale(1.08, 0.88) translateY(0); }
  40% { transform: scale(0.94, 1.1) translateY(-20px); }
  75% { transform: scale(1.06, 0.92) translateY(0); }
  100% { transform: scale(1, 1) translateY(0); }
}

.cat-anchor.squishing .cat-body {
  animation: catSquish 0.38s var(--ease-snap);
}

@keyframes catSquish {
  0% { transform: scale(1, 1); }
  35% { transform: scale(1.16, 0.82); }
  70% { transform: scale(0.95, 1.07); }
  100% { transform: scale(1, 1); }
}

.cat-anchor.sleepy .cat-body {
  transform: scale(1.06, 0.9);
}

/* P5R stark comic-cut speech bubble */
.cat-bubble {
  position: absolute;
  bottom: 86px;
  right: -4px;
  width: max-content;
  max-width: 210px;
  padding: 7px 13px;
  background: var(--contrast);
  color: var(--contrast-ink);
  border-left: 4px solid var(--crimson);
  transform: skewX(-10deg);
  font-size: 12.5px;
  font-weight: 700;
  box-shadow: var(--shadow-hard);
  pointer-events: none;
}

.cat-bubble.align-left {
  right: auto;
  left: -4px;
}

.bubble-inner {
  display: inline-block;
  transform: skewX(10deg);
}

.purr-ring {
  position: absolute;
  left: 50%;
  bottom: 24px;
  width: 24px;
  height: 24px;
  margin-left: -12px;
  border: 2px solid var(--crimson);
  transform: rotate(45deg);
  pointer-events: none;
  animation: purrExpand 0.55s ease-out forwards;
}

@keyframes purrExpand {
  0% { transform: rotate(45deg) scale(0.7); opacity: 0.95; }
  100% { transform: rotate(45deg) scale(3); opacity: 0; }
}

.zzz-stack {
  position: absolute;
  bottom: 66px;
  right: 8px;
  display: flex;
  gap: 3px;
  font-size: 11px;
  color: var(--ink-dim);
  pointer-events: none;
}

.zzz-stack span {
  animation: zzzFloat 2.2s ease-in-out infinite;
}

.zzz-stack span:nth-child(2) { animation-delay: 0.4s; font-size: 13px; }
.zzz-stack span:nth-child(3) { animation-delay: 0.8s; }

@keyframes zzzFloat {
  0%, 100% { opacity: 0.2; transform: translateY(3px); }
  50% { opacity: 0.95; transform: translateY(-5px); }
}

.tuck-btn {
  position: absolute;
  top: 2px;
  right: -8px;
  width: 18px;
  height: 18px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink-dim);
  font-size: 11px;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.16s ease;
}

.cat-anchor:hover .tuck-btn,
.tuck-btn:focus-visible {
  opacity: 1;
}

.bubble-pop-enter-active,
.bubble-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.22s var(--ease-snap);
}

.bubble-pop-enter-from,
.bubble-pop-leave-to {
  opacity: 0;
  transform: skewX(-10deg) translateY(8px);
}
</style>
