<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { playCatMeow, playCatPurr } from "../lib/sound";

const props = defineProps<{
  laserOn: boolean;
  patCount: number;
  summonNonce: number;
}>();

const emit = defineEmits<{
  (e: "pat"): void;
  (e: "secret-meow"): void;
}>();

const CAT_LINES = [
  "喵？摸头按次收小鱼干。",
  "半夜还在刷网页呀，记得喝口水。",
  "按键盘 L 可以掏出激光笔逗我～",
  "胡说八道挺好的，这里又没外人。",
  "尾巴摇得越快，说明光标离我越近。",
  "悄悄告诉你，连敲 meow 会掉猫爪雨。",
  "今天也在认真替 by107 看门！",
];

interface PawPrint {
  id: number;
  x: number;
  y: number;
  rot: number;
}

const catX = ref(typeof window !== "undefined" ? Math.max(40, window.innerWidth - 118) : 900);
const catVx = ref(0);
const facingLeft = ref(false);
const tucked = ref(false);
const sleepy = ref(false);
const pouncing = ref(false);
const squishing = ref(false);
const running = ref(false);
const nearCursor = ref(false);
const bubbleText = ref("");
const laserPos = ref({ x: -100, y: -100 });
const pawPrints = ref<PawPrint[]>([]);
const purrBurstKey = ref(0);
const returningHome = ref(false);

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
  if (props.laserOn || running.value) return "0.62s";
  if (nearCursor.value) return "1.15s";
  return "2.4s";
});

function showBubble(msg: string, ms = 3200) {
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
    showBubble("唔…差点打盹了！", 2200);
  }
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    if (!props.laserOn) sleepy.value = true;
  }, 24000);
}

function spawnPaw(x: number, y?: number) {
  const id = ++pawSeq;
  pawPrints.value.push({
    id,
    x,
    y: y ?? 14 + Math.random() * 14,
    rot: (Math.random() - 0.5) * 32,
  });
  if (pawPrints.value.length > 14) pawPrints.value.shift();
  window.setTimeout(() => {
    pawPrints.value = pawPrints.value.filter((p) => p.id !== id);
  }, 1900);
}

function pounceOnce() {
  pouncing.value = false;
  requestAnimationFrame(() => {
    pouncing.value = true;
    window.setTimeout(() => {
      pouncing.value = false;
    }, 460);
  });
}

function triggerCelebration(reason: string) {
  pounceOnce();
  playCatMeow();
  showBubble(reason, 4200);
  const w = window.innerWidth;
  for (let i = 0; i < 10; i++) {
    window.setTimeout(() => {
      spawnPaw(40 + Math.random() * (w - 80), 16 + Math.random() * 44);
    }, i * 95);
  }
}

function onPatCat() {
  if (tucked.value) {
    tucked.value = false;
    pounceOnce();
    playCatMeow();
    showBubble("探头！我又出来啦", 2200);
    return;
  }
  resetIdle();
  emit("pat");
  squishing.value = false;
  requestAnimationFrame(() => {
    squishing.value = true;
    window.setTimeout(() => {
      squishing.value = false;
    }, 420);
  });
  purrBurstKey.value++;
  const nextCount = props.patCount + 1;
  if (nextCount > 0 && nextCount % 7 === 0) {
    triggerCelebration(`第 ${nextCount} 次撸猫达成！撒一波小猫爪 🐾`);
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
  if (props.laserOn) {
    laserPos.value = { x: e.clientX, y: e.clientY };
  }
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
      triggerCelebration("暗号 meow 触发成功！黑猫正在全场巡游 🐾");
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
      catVx.value += Math.sign(dx) * Math.min(1.4, Math.abs(dx) * 0.035);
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
    const homeX = Math.max(40, window.innerWidth - 118);
    const dx = homeX - catX.value;
    if (Math.abs(dx) > 6) {
      facingLeft.value = dx < 0;
      catVx.value += Math.sign(dx) * Math.min(0.65, Math.abs(dx) * 0.02);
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
      showBubble("发现红点了！！冲呀！", 2400);
      playCatMeow();
    } else {
      running.value = false;
      showBubble("红点怎么不见了…我回角落趴会儿", 2200);
      returnTimer = window.setTimeout(() => {
        if (!props.laserOn) returningHome.value = true;
      }, 1500);
    }
  }
);

watch(
  () => props.summonNonce,
  () => {
    tucked.value = false;
    sleepy.value = false;
    pounceOnce();
    showBubble("在呢在呢，随时等你回来胡说八道～", 2600);
  }
);

onMounted(() => {
  lastPawX = catX.value;
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", onResize);
  resetIdle();
  raf = requestAnimationFrame(tick);
  window.setTimeout(() => {
    showBubble("喵，右下角有只黑猫，点我或按 L 试试看", 3800);
  }, 1500);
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
  <!-- Laser dot cursor -->
  <div
    v-if="laserOn && laserPos.x > 0"
    class="laser-cursor"
    :style="{ transform: `translate3d(${laserPos.x}px, ${laserPos.y}px, 0)` }"
    aria-hidden="true"
  />

  <!-- Fading ink paw prints along viewport bottom -->
  <div class="paw-layer" aria-hidden="true">
    <span
      v-for="p in pawPrints"
      :key="p.id"
      class="paw-print"
      :style="{ left: `${p.x}px`, bottom: `${p.y}px`, transform: `rotate(${p.rot}deg)` }"
    >
      🐾
    </span>
  </div>

  <!-- Living companion cat -->
  <div
    class="cat-anchor"
    :class="{
      tucked,
      sleepy,
      pouncing,
      squishing,
      running,
      'facing-left': facingLeft,
    }"
    :style="{
      transform: `translate3d(${catX}px, 0, 0)`,
      '--tail-speed': tailSpeed,
    }"
  >
    <Transition name="bubble-pop">
      <div
        v-if="bubbleText && !tucked"
        class="cat-bubble"
        :class="{ 'align-left': catX < 240 }"
      >
        {{ bubbleText }}
      </div>
    </Transition>

    <div v-if="sleepy && !tucked" class="zzz-stack" aria-hidden="true">
      <span>z</span><span>Z</span><span>z</span>
    </div>

    <div v-if="purrBurstKey > 0" :key="purrBurstKey" class="purr-ring" aria-hidden="true" />

    <button
      type="button"
      class="cat-actor"
      :title="tucked ? '点我把小黑猫叫出来' : '摸摸小黑猫（按 L 可用激光笔逗它）'"
      @click="onPatCat"
    >
      <img src="/assets/cat/cat-tail.png" alt="" class="cat-tail" aria-hidden="true" />
      <img src="/assets/cat/cat-body.png" alt="by107 小黑猫彩蛋" class="cat-body" />
    </button>

    <button
      v-if="!tucked"
      type="button"
      class="tuck-btn"
      title="先让黑猫躲进角落探头"
      aria-label="收起小黑猫到角落"
      @click.stop="tucked = true"
    >
      —
    </button>
  </div>
</template>

<style scoped>
.laser-cursor {
  position: fixed;
  top: -8px;
  left: -8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff 0%, #ff4866 42%, rgba(255, 72, 102, 0) 75%);
  box-shadow: 0 0 18px 4px rgba(255, 68, 102, 0.78);
  pointer-events: none;
  z-index: 120;
  will-change: transform;
}

.paw-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 54;
}

.paw-print {
  position: fixed;
  font-size: 16px;
  opacity: 0;
  filter: drop-shadow(0 2px 6px rgba(126, 182, 255, 0.35));
  animation: pawFade 1.85s ease-out forwards;
}

@keyframes pawFade {
  0% { opacity: 0; transform: scale(0.5); }
  15% { opacity: 0.72; transform: scale(1.05); }
  100% { opacity: 0; transform: translateY(-16px) scale(0.92); }
}

.cat-anchor {
  position: fixed;
  left: 0;
  bottom: 10px;
  z-index: 58;
  width: 84px;
  height: 76px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  will-change: transform;
  transition: bottom 0.38s var(--ease-spring);
}

.cat-anchor.tucked {
  bottom: -44px;
}

.cat-actor {
  position: relative;
  width: 78px;
  height: 72px;
  border: 0;
  background: transparent;
  padding: 0;
  display: block;
  transform-origin: bottom center;
  transition: transform 0.24s var(--ease-spring);
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.38));
}

.cat-anchor.facing-left .cat-actor {
  transform: scaleX(-1);
}

.cat-body {
  position: relative;
  z-index: 2;
  width: 66px;
  height: 62px;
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
  width: 28px;
  height: 40px;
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
  animation: catHopRun 0.24s ease-in-out infinite alternate;
}

@keyframes catHopRun {
  from { transform: translateY(0) rotate(-3deg); }
  to { transform: translateY(-7px) rotate(4deg); }
}

.cat-anchor.pouncing .cat-body {
  animation: catPounce 0.44s var(--ease-spring);
}

@keyframes catPounce {
  0% { transform: scale(1.08, 0.88) translateY(0); }
  40% { transform: scale(0.94, 1.1) translateY(-22px); }
  75% { transform: scale(1.06, 0.92) translateY(0); }
  100% { transform: scale(1, 1) translateY(0); }
}

.cat-anchor.squishing .cat-body {
  animation: catSquish 0.4s var(--ease-bounce);
}

@keyframes catSquish {
  0% { transform: scale(1, 1); }
  35% { transform: scale(1.16, 0.82); }
  70% { transform: scale(0.95, 1.07); }
  100% { transform: scale(1, 1); }
}

.cat-anchor.sleepy .cat-body {
  transform: scale(1.06, 0.9);
  filter: brightness(0.92);
}

.cat-bubble {
  position: absolute;
  bottom: 90px;
  right: -6px;
  width: max-content;
  max-width: 230px;
  padding: 8px 13px;
  border-radius: 14px;
  background: var(--surface-strong);
  border: 1px solid var(--border-strong);
  color: var(--ink-primary);
  font-size: 12.5px;
  line-height: 1.48;
  box-shadow: var(--shadow-float);
  backdrop-filter: blur(16px);
  pointer-events: none;
}

.cat-bubble.align-left {
  right: auto;
  left: -6px;
}

.purr-ring {
  position: absolute;
  left: 50%;
  bottom: 24px;
  width: 26px;
  height: 26px;
  margin-left: -13px;
  border-radius: 50%;
  border: 2px solid var(--accent-warm);
  pointer-events: none;
  animation: purrExpand 0.65s ease-out forwards;
}

@keyframes purrExpand {
  0% { transform: scale(0.8); opacity: 0.9; }
  100% { transform: scale(3.4); opacity: 0; }
}

.zzz-stack {
  position: absolute;
  bottom: 66px;
  right: 8px;
  display: flex;
  gap: 3px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-primary);
  pointer-events: none;
}

.zzz-stack span {
  animation: zzzFloat 2.4s ease-in-out infinite;
}

.zzz-stack span:nth-child(2) { animation-delay: 0.45s; font-size: 14px; }
.zzz-stack span:nth-child(3) { animation-delay: 0.9s; }

@keyframes zzzFloat {
  0%, 100% { opacity: 0.25; transform: translateY(4px); }
  50% { opacity: 0.95; transform: translateY(-6px); }
}

.tuck-btn {
  position: absolute;
  top: 2px;
  right: -8px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: var(--surface-strong);
  color: var(--ink-muted);
  font-size: 10px;
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.cat-anchor:hover .tuck-btn,
.tuck-btn:focus-visible {
  opacity: 1;
}

.bubble-pop-enter-active,
.bubble-pop-leave-active {
  transition: opacity 0.22s ease, transform 0.26s var(--ease-bounce);
}

.bubble-pop-enter-from,
.bubble-pop-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.92);
}
</style>
