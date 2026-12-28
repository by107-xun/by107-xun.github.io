<script setup lang="ts">
import { computed, ref } from "vue";
import type { RamblingItem } from "../lib/content";
import { renderMarkdown } from "../lib/markdown";
import { playSoftChime } from "../lib/sound";

const props = defineProps<{
  ramblings: RamblingItem[];
  moods: string[];
  composerOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "update:composerOpen", val: boolean): void;
  (e: "paw-react", x: number, y: number): void;
}>();

const STORAGE_LOCAL_RAMBLES = "by107.localRamblings.v1";
const STORAGE_PAWS = "by107.pawReactions.v1";

const activeMood = ref("全部");
const highlightedId = ref("");

const localRamblings = ref<RamblingItem[]>(loadLocalRamblings());
const pawCounts = ref<Record<string, number>>(loadPaws());

// Composer state
const draftMood = ref("随便说说");
const draftTag = ref("深夜");
const draftText = ref("");
const copiedHint = ref("");

function loadLocalRamblings(): RamblingItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOCAL_RAMBLES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RamblingItem[];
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

const allRamblings = computed(() => [...localRamblings.value, ...props.ramblings]);

const filteredRamblings = computed(() => {
  if (activeMood.value === "全部") return allRamblings.value;
  return allRamblings.value.filter((r) => r.mood === activeMood.value);
});

function countByMood(mood: string): number {
  if (mood === "全部") return allRamblings.value.length;
  return allRamblings.value.filter((r) => r.mood === mood).length;
}

function pickRandom() {
  const list = filteredRamblings.value;
  if (!list.length) return;
  const pick = list[Math.floor(Math.random() * list.length)];
  highlightedId.value = pick.id;
  playSoftChime(659.25);
  const el = document.getElementById(`ramble-${pick.id}`);
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => {
    if (highlightedId.value === pick.id) highlightedId.value = "";
  }, 2400);
}

function addPaw(id: string, ev: MouseEvent) {
  pawCounts.value = {
    ...pawCounts.value,
    [id]: (pawCounts.value[id] ?? 0) + 1,
  };
  try {
    localStorage.setItem(STORAGE_PAWS, JSON.stringify(pawCounts.value));
  } catch { /* noop */ }
  playSoftChime(740);
  emit("paw-react", ev.clientX, ev.clientY);
}

function onCardPointer(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  el.style.setProperty("--mx", `${x.toFixed(1)}%`);
  el.style.setProperty("--my", `${y.toFixed(1)}%`);
}

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function buildMarkdownSnippet(): string {
  const id = `r-${String(allRamblings.value.length + 1).padStart(3, "0")}`;
  const cleanTag = draftTag.value.trim() || "碎片";
  const body = draftText.value.trim();
  return `---\nid: ${id}\ndate: ${nowStamp()}\nmood: ${draftMood.value}\ntag: ${cleanTag}\n---\n${body}\n`;
}

function previewLocally() {
  const body = draftText.value.trim();
  if (!body) return;
  const item: RamblingItem = {
    id: `local-${Date.now()}`,
    date: `${nowStamp()} · 本地预览`,
    mood: draftMood.value,
    tag: draftTag.value.trim() || "碎片",
    body,
    html: renderMarkdown(body),
  };
  localRamblings.value = [item, ...localRamblings.value];
  try {
    localStorage.setItem(STORAGE_LOCAL_RAMBLES, JSON.stringify(localRamblings.value));
  } catch { /* noop */ }
  playSoftChime(587.33);
}

async function copyMarkdown() {
  if (!draftText.value.trim()) return;
  try {
    await navigator.clipboard.writeText(buildMarkdownSnippet());
    copiedHint.value = "已复制 Markdown，粘贴到 content/ramblings.md 顶部推送即可上线";
    window.setTimeout(() => { copiedHint.value = ""; }, 3800);
  } catch {
    copiedHint.value = "浏览器限制了自动复制，可先点「本地预览」再手动复制";
  }
}

function removeLocal(id: string) {
  localRamblings.value = localRamblings.value.filter((x) => x.id !== id);
  try {
    localStorage.setItem(STORAGE_LOCAL_RAMBLES, JSON.stringify(localRamblings.value));
  } catch { /* noop */ }
}
</script>

<template>
  <section id="ramblings" class="section-block">
    <div class="wrap ramble-layout">
      <aside class="ramble-rail">
        <div class="section-eyebrow">
          <span class="pulse-dot" />
          RAMBLINGS STREAM
        </div>
        <h2 class="section-title">碎碎念</h2>
        <p class="section-lead">
          不用起标题、不用讲逻辑。半夜冒出的念头、改代码时的吐槽、或者纯粹想胡说两句，按时间往下排。
        </p>

        <div class="mood-list" role="tablist" aria-label="按心情筛选碎碎念">
          <button
            v-for="m in moods"
            :key="m"
            type="button"
            class="mood-pill"
            :class="{ on: activeMood === m }"
            role="tab"
            :aria-selected="activeMood === m"
            @click="activeMood = m"
          >
            <span>{{ m }}</span>
            <span class="mood-count">{{ countByMood(m) }}</span>
          </button>
        </div>

        <div class="rail-actions">
          <button type="button" class="pill-btn" @click="pickRandom">
            随机抽一句 ↻
          </button>
          <button
            type="button"
            class="pill-btn primary"
            @click="emit('update:composerOpen', !composerOpen)"
          >
            {{ composerOpen ? "收起草稿箱" : "随手写一条 ＋" }}
          </button>
        </div>
      </aside>

      <div class="ramble-column">
        <Transition name="composer-drop">
          <div v-if="composerOpen" class="kinetic-card composer-card">
            <div class="composer-head">
              <span class="composer-title">碎碎念草稿器（本地即看 + 一键生成 Markdown）</span>
              <button
                type="button"
                class="close-mini"
                @click="emit('update:composerOpen', false)"
              >
                收起
              </button>
            </div>
            <div class="composer-meta">
              <select v-model="draftMood" class="meta-input" aria-label="心情分类">
                <option value="随便说说">随便说说</option>
                <option value="深夜脑洞">深夜脑洞</option>
                <option value="造物吐槽">造物吐槽</option>
                <option value="日常碎片">日常碎片</option>
              </select>
              <input
                v-model="draftTag"
                type="text"
                maxlength="16"
                placeholder="标签（如：深夜 / 灵感）"
                class="meta-input"
              />
            </div>
            <textarea
              v-model="draftText"
              rows="3"
              class="composer-textarea"
              placeholder="想到什么就直接写吧，支持 **加粗**、`代码` 和 [链接](https://...)…"
            />
            <div class="composer-foot">
              <span v-if="copiedHint" class="copied-hint">{{ copiedHint }}</span>
              <span v-else class="composer-tip">纯静态站点，复制片段贴入 <code>content/ramblings.md</code> 推送即同步全网</span>
              <div class="composer-btns">
                <button type="button" class="pill-btn" :disabled="!draftText.trim()" @click="previewLocally">
                  先放页面预览
                </button>
                <button type="button" class="pill-btn primary" :disabled="!draftText.trim()" @click="copyMarkdown">
                  复制 Markdown
                </button>
              </div>
            </div>
          </div>
        </Transition>

        <TransitionGroup name="stream-list" tag="div" class="ramble-stream">
          <article
            v-for="item in filteredRamblings"
            :id="`ramble-${item.id}`"
            :key="item.id"
            class="kinetic-card ramble-card"
            :class="{
              highlighted: highlightedId === item.id,
              'is-local': item.id.startsWith('local-'),
            }"
            @pointermove="onCardPointer"
          >
            <div class="ramble-meta">
              <div class="meta-left">
                <span class="mood-badge">{{ item.mood }}</span>
                <span class="tag-chip">#{{ item.tag }}</span>
              </div>
              <time class="ramble-time">{{ item.date }}</time>
            </div>

            <div class="ramble-body prose" v-html="item.html" />

            <div class="ramble-foot">
              <button
                type="button"
                class="paw-btn"
                :class="{ active: (pawCounts[item.id] ?? 0) > 0 }"
                @click="addPaw(item.id, $event)"
              >
                <span class="paw-ic" aria-hidden="true">🐾</span>
                <span>共鸣</span>
                <span v-if="(pawCounts[item.id] ?? 0) > 0" class="paw-num">
                  {{ pawCounts[item.id] }}
                </span>
              </button>

              <button
                v-if="item.id.startsWith('local-')"
                type="button"
                class="del-local-btn"
                @click="removeLocal(item.id)"
              >
                删掉本地预览
              </button>
            </div>
          </article>
        </TransitionGroup>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ramble-layout {
  display: grid;
  grid-template-columns: minmax(250px, 320px) minmax(0, 1fr);
  gap: clamp(28px, 5vw, 56px);
  align-items: start;
}

.ramble-rail {
  position: sticky;
  top: 96px;
}

.mood-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 24px 0 20px;
}

.mood-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--surface);
  color: var(--ink-secondary);
  font-size: 13px;
  transition: all 0.24s var(--ease-spring);
}

.mood-pill:hover {
  border-color: var(--border-strong);
  color: var(--ink-primary);
  transform: translateY(-1px);
}

.mood-pill.on {
  background: var(--accent-soft);
  border-color: var(--border-strong);
  color: var(--accent-primary);
  font-weight: 600;
}

.mood-count {
  font-family: var(--font-mono);
  font-size: 11.5px;
  opacity: 0.72;
}

.rail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ramble-column {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ramble-stream {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-left: 22px;
}

.ramble-stream::before {
  content: "";
  position: absolute;
  left: 5px;
  top: 16px;
  bottom: 16px;
  width: 1px;
  background: linear-gradient(
    to bottom,
    var(--accent-primary),
    var(--border-subtle) 35%,
    var(--border-subtle) 85%,
    transparent
  );
}

.ramble-card {
  padding: 22px 24px 18px;
  overflow: visible;
}

.ramble-card::after {
  content: "";
  position: absolute;
  left: -21px;
  top: 28px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--bg-void);
  border: 2px solid var(--accent-primary);
  transition: transform 0.28s var(--ease-bounce), background-color 0.25s ease;
}

.ramble-card:hover::after {
  transform: scale(1.35);
  background: var(--accent-warm);
  border-color: var(--accent-warm);
}

.ramble-card.highlighted {
  border-color: var(--accent-warm);
  box-shadow: 0 0 0 1px var(--accent-warm), var(--shadow-card);
  transform: translateX(6px);
}

.ramble-card.is-local {
  border-style: dashed;
}

.ramble-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mood-badge {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-primary);
  background: var(--accent-soft);
  padding: 3px 10px;
  border-radius: 999px;
}

.tag-chip {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-muted);
}

.ramble-time {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}

.ramble-body {
  font-size: 15.5px;
  line-height: 1.82;
}

.ramble-body :deep(p:last-child) {
  margin-bottom: 0;
}

.ramble-foot {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.paw-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--ink-muted);
  font-size: 12.5px;
  transition: all 0.22s var(--ease-bounce);
}

.paw-btn:hover {
  border-color: var(--accent-warm);
  color: var(--accent-warm);
  transform: scale(1.04);
}

.paw-btn.active {
  background: var(--accent-warm-soft);
  border-color: rgba(242, 197, 124, 0.36);
  color: var(--accent-warm);
}

.paw-num {
  font-family: var(--font-mono);
  font-weight: 600;
}

.del-local-btn {
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-size: 12px;
}

.del-local-btn:hover {
  color: var(--ink-primary);
}

/* Composer */
.composer-card {
  padding: 20px 22px;
  border-color: var(--border-strong);
}

.composer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.composer-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-primary);
}

.close-mini {
  border: 0;
  background: transparent;
  color: var(--ink-muted);
  font-size: 12.5px;
}

.composer-meta {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 10px;
  margin-bottom: 10px;
}

.meta-input,
.composer-textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-elevated);
  color: var(--ink-primary);
  font-family: inherit;
  font-size: 14px;
  padding: 9px 12px;
}

.composer-textarea {
  resize: vertical;
  min-height: 84px;
  line-height: 1.65;
}

.composer-foot {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.composer-tip,
.copied-hint {
  font-size: 12px;
  color: var(--ink-muted);
}

.copied-hint {
  color: var(--accent-warm);
}

.composer-tip code {
  font-family: var(--font-mono);
  color: var(--accent-primary);
  background: var(--accent-soft);
  padding: 2px 6px;
  margin: 0 3px;
  border-radius: 5px;
}

.composer-btns {
  display: flex;
  gap: 8px;
}

.composer-btns button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* Vue transitions */
.stream-list-enter-active,
.stream-list-leave-active {
  transition: all 0.36s var(--ease-spring);
}

.stream-list-enter-from,
.stream-list-leave-to {
  opacity: 0;
  transform: translateY(14px);
}

.composer-drop-enter-active,
.composer-drop-leave-active {
  transition: all 0.32s var(--ease-spring);
}

.composer-drop-enter-from,
.composer-drop-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

@media (max-width: 900px) {
  .ramble-layout {
    grid-template-columns: 1fr;
  }
  .ramble-rail {
    position: static;
  }
  .ramble-stream {
    padding-left: 16px;
  }
  .ramble-card::after {
    left: -15px;
  }
}
</style>
