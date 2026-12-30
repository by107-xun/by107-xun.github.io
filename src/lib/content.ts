import ramblingsRaw from "../../content/ramblings.md?raw";
import nowRaw from "../../content/now.md?raw";
import worksData from "../../content/works.json";
import { estimateReadingMinutes, renderMarkdown } from "./markdown";
import type { SilkMode } from "./silkParticles";

export interface EssayMovement {
  stage: SilkMode;
  label: string;
}

export interface RamblingItem {
  id: string;
  date: string;
  mood: string;
  tag: string;
  body: string;
  html: string;
}

export interface EssayItem {
  slug: string;
  title: string;
  date: string;
  tag: string;
  summary: string;
  art: string;
  movements: EssayMovement[];
  readMinutes: number;
  body: string;
  html: string;
}

export interface WorkImage {
  src: string;
  caption: string;
}

export interface WorkItem {
  id: string;
  code?: string;
  featured: boolean;
  name: string;
  subtitle: string;
  status: string;
  year: string;
  description: string;
  highlights: string[];
  repoUrl: string;
  images: WorkImage[];
}

export interface NowSection {
  title: string;
  items: string[];
  itemsHtml: string[];
}

export interface NowProfile {
  updated: string;
  handle: string;
  tagline: string;
  status: string;
  github: string;
  sections: NowSection[];
}

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) return { meta: {}, body: normalized };
  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key) meta[key] = val;
  }
  return { meta, body: match[2].trim() };
}

function loadRamblings(): RamblingItem[] {
  const normalized = ramblingsRaw.replace(/\r\n/g, "\n").trim();
  const blocks = normalized.split(/(?:^|\n)---\n/).filter((b) => b.trim().length > 0);
  const items: RamblingItem[] = [];

  for (let i = 0; i < blocks.length; i += 2) {
    const headerBlock = blocks[i];
    const bodyBlock = blocks[i + 1];
    if (!headerBlock || bodyBlock === undefined) continue;
    const meta: Record<string, string> = {};
    for (const line of headerBlock.split("\n")) {
      const idx = line.indexOf(":");
      if (idx <= 0) continue;
      meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
    const body = bodyBlock.trim();
    if (!body) continue;
    items.push({
      id: meta.id || `r-${items.length + 1}`,
      date: meta.date || "",
      mood: meta.mood || "随便说说",
      tag: meta.tag || "碎片",
      body,
      html: renderMarkdown(body),
    });
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

function extractEssayMovements(body: string): EssayMovement[] {
  const movements: EssayMovement[] = [];
  const re = /^<!--\s*stage:([a-z0-9-]+):([^>]+?)\s*-->$/gim;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    movements.push({
      stage: m[1].trim() as SilkMode,
      label: m[2].trim(),
    });
  }
  return movements;
}

function loadEssays(): EssayItem[] {
  const modules = import.meta.glob("../../content/essays/*.md", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;

  const essays: EssayItem[] = [];
  for (const [filepath, raw] of Object.entries(modules)) {
    const slug = filepath.split("/").pop()?.replace(/\.md$/i, "") || "essay";
    const { meta, body } = parseFrontmatter(raw);
    const movements = extractEssayMovements(body);
    essays.push({
      slug,
      title: meta.title || slug,
      date: meta.date || "",
      tag: meta.tag || "杂记",
      summary: meta.summary || body.replace(/<!--[\s\S]*?-->/g, "").trim().slice(0, 88),
      art: meta.art || "",
      movements,
      readMinutes: estimateReadingMinutes(body),
      body,
      html: renderMarkdown(body),
    });
  }

  return essays.sort((a, b) => b.date.localeCompare(a.date));
}

function loadNow(): NowProfile {
  const { meta, body } = parseFrontmatter(nowRaw);
  const sections: NowSection[] = [];
  let current: NowSection | null = null;
  for (const line of body.split("\n")) {
    const h = /^##\s+(.+)$/.exec(line.trim());
    if (h) {
      current = { title: h[1].trim(), items: [], itemsHtml: [] };
      sections.push(current);
      continue;
    }
    const li = /^[-*]\s+(.+)$/.exec(line.trim());
    if (li && current) {
      const txt = li[1].trim();
      current.items.push(txt);
      current.itemsHtml.push(renderMarkdown(txt).replace(/^<p>|<\/p>$/g, ""));
    }
  }
  return {
    updated: meta.updated || "2026-12-28",
    handle: meta.handle || "by107",
    tagline: meta.tagline || "",
    status: meta.status || "在线",
    github: meta.github || "https://github.com/by107-xun",
    sections,
  };
}

export const RAMBLINGS: RamblingItem[] = loadRamblings();
export const ESSAYS: EssayItem[] = loadEssays();
export const WORKS: WorkItem[] = worksData as WorkItem[];
export const NOW_PROFILE: NowProfile = loadNow();

export const RAMBLING_MOODS: string[] = [
  "全部",
  ...Array.from(new Set(RAMBLINGS.map((r) => r.mood))),
];
