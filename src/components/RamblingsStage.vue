<script setup lang="ts">
import { computed, ref } from "vue";
import type { RamblingItem } from "../lib/content";
import { renderMarkdown } from "../lib/markdown";
import { useScramble } from "../lib/scramble";
import { playTacticalClick } from "../lib/sound";

const props = defineProps<{
  ramblings: RamblingItem[];
  moods: string[];
}>();

const emit = defineEmits<{
  (e: "paw-react", x: number, y: number): void;
}>();

const STORAGE_LOCAL = "by107.localRamblings.v1";
const STORAGE_PAWS = "by107.pawReactions.v1";

const activeMood = ref("全部");
const composerOpen = ref(false);
const highlightedId = ref("");
const localRamblings = ref<RamblingItem[]>(loadLocal());
const pawCounts = ref<Record<string, number>>(loadPaws());

const draftMood = ref("随记");
const draftTag = ref("深夜");
const draftText = ref("");
const copiedHint = ref("");

function loadLocal(): RamblingItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOCAL);
    const parsed = raw ? (JSON.parse(raw) as RamblingItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadPaws(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_PAWS);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

const allItems = computed(() => [...localRamblings.value, ...props.ramblings]);

const filtered = computed(() => {
  if (activeMood.value === "全部") return allItems.value;
  return allItems.value.filter((r) => r.mood === activeMood.value);
});

const rawKicker = computed(
  () => `01 // RAMBLINGS · ${activeMood.value} (${String(filtered.value.length).padStart(2, "0")})`,
);
const scrambledKicker = useScramble(rawKicker, 155);

function countMood(m: string): number {
  if (m === "全部") return allItems.value.length;
  return allItems.value.filter((r) => r.mood === m).length;
}

function selectMood(m: string) {
  activeMood.value = m;
  playTacticalClick(740);
}

function pickRandom() {
  const list = filtered.value;
  if (!list.length) return;
  const pick = list[Math.floor(Math.random() * list.length)];
  highlightedId.value = pick.id;
  playTacticalClick(900);
  document.getElementById(`log-${pick.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => {
    if (highlightedId.value === pick.id) highlightedId.value = "";
  }, 2200);
}

function addPaw(id: string, ev: MouseEvent) {
  pawCounts.value = { ...pawCounts.value, [id]: (pawCounts.value[id] ?? 0) + 1 };
  try { localStorage.setItem(STORAGE_PAWS, JSON.stringify(pawCounts.value)); } catch { /* noop */ }
  playTacticalClick(960);
  emit("paw-react", ev.clientX, ev.clientY);
}

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function previewLocally() {
  const body = draftText.value.trim();
  if (!body) return;
  const item: RamblingItem = {
    id: `local-${Date.now()}`,
    date: `${nowStamp()} · LOCAL`,
    mood: draftMood.value,
    tag: draftTag.value.trim() || "随记",
    body,
    html: renderMarkdown(body),
  };
  localRamblings.value = [item, ...localRamblings.value];
  try { localStorage.setItem(STORAGE_LOCAL, JSON.stringify(localRamblings.value)); } catch { /* noop */ }
  playTacticalClick(880);
}

async function copyMarkdown() {
  const body = draftText.value.trim();
  if (!body) return;
  const id = `r-${String(allItems.value.length + 1).padStart(3, "0")}`;
  const md = `---\nid: ${id}\ndate: ${nowStamp()}\nmood: ${draftMood.value}\ntag: ${draftTag.value.trim() || "随记"}\n---\n${body}\n`;
  try {
    await navigator.clipboard.writeText(md);
    copiedHint.value = "已复制，贴进 content/ramblings.md 即可";
    window.setTimeout(() => { copiedHint.value = ""; }, 3200);
  } catch {
    copiedHint.value = "复制受限，请先预览后手动复制";
  }
}

function removeLocal(id: string) {
  localRamblings.value = localRamblings.value.filter((x) => x.id !== id);
  try { localStorage.setItem(STORAGE_LOCAL, JSON.stringify(localRamblings.value)); } catch { /* noop */ }
}
</script>

<template>
  <section class="stage-view">
    <div class="stage-wrap">
      <header class="stage-head stagger-in">
        <div>
          <div class="stage-kicker mono">{{ scrambledKicker }}</div>
          <h1 class="stage-h1">碎碎念</h1>
        </div>

        <div class="head-controls">
          <div class="filter-bar" role="tablist">
            <button
              v-for="m in moods"
              :key="m"
              type="button"
              class="filter-tab"
              :class="{ active: activeMood === m }"
              role="tab"
              :aria-selected="activeMood === m"
              @click="selectMood(m)"
            >
              <span>{{ m }}</span>
              <span class="mono tab-num">{{ countMood(m) }}</span>
            </button>
          </div>

          <div class="head-btns">
            <button type="button" class="tac-btn" @click="pickRandom">随机</button>
            <button type="button" class="tac-btn accent" @click="composerOpen = !composerOpen">
              {{ composerOpen ? "收起" : "+ 记一句" }}
            </button>
          </div>
        </div>
      </header>

      <Transition name="panel-drop">
        <div v-if="composerOpen" class="draft-panel">
          <div class="draft-top">
            <select v-model="draftMood" class="draft-field" aria-label="分类">
              <option value="随记">随记</option>
              <option value="深夜">深夜</option>
              <option value="造物">造物</option>
            </select>
            <input v-model="draftTag" type="text" maxlength="16" placeholder="标签" class="draft-field" />
          </div>
          <textarea
            v-model="draftText"
            rows="3"
            class="draft-area"
            placeholder="随便写点什么…"
          />
          <div class="draft-foot">
            <span class="draft-hint mono">{{ copiedHint || "content/ramblings.md" }}</span>
            <div class="draft-btns">
              <button type="button" class="tac-btn" :disabled="!draftText.trim()" @click="previewLocally">
                本地预览
              </button>
              <button type="button" class="tac-btn accent" :disabled="!draftText.trim()" @click="copyMarkdown">
                复制 Markdown
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <div class="log-track">
        <article
          v-for="(item, idx) in filtered"
          :id="`log-${item.id}`"
          :key="item.id"
          class="log-item stagger-in"
          :class="{ hit: highlightedId === item.id, local: item.id.startsWith('local-') }"
          :style="{ animationDelay: `${Math.min(idx, 6) * 45}ms` }"
        >
          <div class="log-rail">
            <span class="log-node" />
            <span class="log-index mono">
              LOG-{{ String(filtered.length - idx).padStart(2, "0") }}
            </span>
          </div>

          <!-- Subtle Endfield 3D perspective card snapping flat on hover -->
          <div class="log-card">
            <div class="log-meta">
              <div class="log-tags">
                <span class="mood-tag">{{ item.mood }}</span>
                <span class="hash-tag mono">#{{ item.tag }}</span>
              </div>
              <time class="log-date mono">{{ item.date }}</time>
            </div>

            <div class="log-body prose" v-html="item.html" />

            <div class="log-foot">
              <button
                type="button"
                class="ack-btn mono"
                :class="{ on: (pawCounts[item.id] ?? 0) > 0 }"
                @click="addPaw(item.id, $event)"
              >
                <span>+1</span>
                <span v-if="(pawCounts[item.id] ?? 0) > 0">[{{ pawCounts[item.id] }}]</span>
              </button>

              <button
                v-if="item.id.startsWith('local-')"
                type="button"
                class="del-btn mono"
                @click="removeLocal(item.id)"
              >
                DEL
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage-view {
  min-height: 100vh;
  padding: 84px clamp(20px, 5vw, 64px) 110px;
}

.stage-wrap {
  width: min(1020px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line-strong);
  margin-bottom: 32px;
}

.stage-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin-bottom: 6px;
}

.stage-h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3rem);
  font-weight: 900;
  line-height: 1;
}

.head-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-bar {
  display: flex;
  border: 1px solid var(--line-strong);
  background: var(--surface-solid);
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border: 0;
  background: transparent;
  color: var(--ink-dim);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.14s ease;
}

.filter-tab + .filter-tab {
  border-left: 1px solid var(--line);
}

.filter-tab:hover {
  color: var(--ink);
}

.filter-tab.active {
  background: var(--contrast);
  color: var(--contrast-ink);
  font-weight: 700;
}

.tab-num {
  font-size: 10.5px;
  opacity: 0.68;
}

.head-btns {
  display: flex;
  gap: 8px;
}

.draft-panel {
  border: 1px solid var(--accent);
  background: var(--surface-solid);
  padding: 18px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-soft);
}

.draft-top {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 10px;
  margin-bottom: 10px;
}

.draft-field,
.draft-area {
  width: 100%;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink);
  font-family: inherit;
  font-size: 14px;
  padding: 8px 11px;
}

.draft-area {
  resize: vertical;
  min-height: 78px;
  line-height: 1.7;
}

.draft-foot {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.draft-hint {
  font-size: 11.5px;
  color: var(--ink-dim);
}

.draft-btns {
  display: flex;
  gap: 8px;
}

.log-track {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.log-item {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.log-rail {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 18px;
}

.log-node {
  width: 8px;
  height: 8px;
  background: var(--line-strong);
  transform: rotate(45deg);
  flex: none;
  transition: background-color 0.18s ease, transform 0.22s var(--ease-overshoot);
}

.log-item:hover .log-node,
.log-item.hit .log-node {
  background: var(--accent);
  transform: rotate(45deg) scale(1.28);
}

.log-index {
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--ink-dim);
}

.log-card {
  border: 1px solid var(--line);
  border-left: 2px solid var(--line-strong);
  background: var(--surface);
  backdrop-filter: blur(6px);
  padding: 18px 22px 14px;
  transform-origin: left center;
  transform: perspective(1200px) rotateY(-1.2deg);
  transition:
    transform 0.26s var(--ease-overshoot),
    border-left-color 0.16s ease,
    box-shadow 0.2s ease,
    background-color 0.16s ease;
}

.log-item:hover .log-card {
  transform: perspective(1200px) rotateY(0deg) translateX(6px);
  border-left-color: var(--accent);
  background: var(--surface-hover);
  box-shadow: var(--shadow-soft);
}

.log-item.hit .log-card {
  border-color: var(--accent);
  border-left-width: 3px;
}

.log-item.local .log-card {
  border-style: dashed;
}

.log-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.log-tags {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mood-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  background: var(--contrast);
  color: var(--contrast-ink);
}

.hash-tag {
  font-size: 11.5px;
  color: var(--ink-dim);
}

.log-date {
  font-size: 11px;
  color: var(--ink-dim);
}

.log-body {
  font-size: 15px;
  line-height: 1.82;
}

.log-foot {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ack-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink-dim);
  font-size: 11.5px;
  font-weight: 600;
  transition: all 0.18s var(--ease-overshoot);
}

.ack-btn:hover,
.ack-btn.on {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  transform: scale(1.05);
}

.del-btn {
  border: 0;
  background: transparent;
  color: var(--ink-dim);
  font-size: 11px;
}

.del-btn:hover {
  color: var(--accent);
}

.panel-drop-enter-active {
  transition: opacity 0.2s ease, transform 0.26s var(--ease-overshoot);
}
.panel-drop-leave-active {
  transition: opacity 0.12s ease, transform 0.14s var(--ease-exit);
}
.panel-drop-enter-from,
.panel-drop-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 720px) {
  .log-item {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .log-rail {
    padding-top: 0;
  }
  .log-card {
    transform: none;
  }
}
</style>
