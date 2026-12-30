function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(raw: string): string {
  let s = escapeHtml(raw);
  // Inline code first so formatting inside code stays literal
  const codeSpans: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeSpans.push(`<code>${code}</code>`) - 1;
    return `\u0000CODE${idx}\u0000`;
  });
  // Links [label](url)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
    const safe = /^(https?:\/\/|\/|#)/i.test(href) ? href : "#";
    const external = /^https?:\/\//i.test(safe)
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    return `<a href="${safe}"${external}>${label}</a>`;
  });
  // Bold & italic
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // Restore code spans
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_m, i: string) => codeSpans[Number(i)] ?? "");
  return s;
}

export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inCode = false;
  let codeLang = "";
  let codeBuf: string[] = [];
  let listMode: "ul" | "ol" | null = null;
  let quoteBuf: string[] = [];
  let paraBuf: string[] = [];
  let nextParaCoda = false;

  const flushPara = () => {
    if (!paraBuf.length) return;
    const cls = nextParaCoda ? ' class="prose-coda"' : "";
    nextParaCoda = false;
    out.push(`<p${cls}>${renderInline(paraBuf.join(" "))}</p>`);
    paraBuf = [];
  };
  const flushList = () => {
    if (!listMode) return;
    out.push(`</${listMode}>`);
    listMode = null;
  };
  const flushQuote = () => {
    if (!quoteBuf.length) return;
    out.push(`<blockquote><p>${renderInline(quoteBuf.join(" "))}</p></blockquote>`);
    quoteBuf = [];
  };

  for (const line of lines) {
    if (inCode) {
      if (line.trim().startsWith("```")) {
        const cls = codeLang ? ` class="lang-${escapeHtml(codeLang)}"` : "";
        out.push(`<pre><code${cls}>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
        inCode = false;
        codeLang = "";
        codeBuf = [];
      } else {
        codeBuf.push(line);
      }
      continue;
    }

    const fence = /^```([a-zA-Z0-9_-]*)/.exec(line.trim());
    if (fence) {
      flushPara();
      flushList();
      flushQuote();
      inCode = true;
      codeLang = fence[1] ?? "";
      continue;
    }

    if (!line.trim()) {
      flushPara();
      flushList();
      flushQuote();
      continue;
    }

    const stageMark = /^<!--\s*stage:([a-z0-9-]+):([^>]+?)\s*-->$/i.exec(line.trim());
    if (stageMark) {
      flushPara();
      flushList();
      flushQuote();
      const stage = escapeHtml(stageMark[1].trim());
      const label = escapeHtml(stageMark[2].trim());
      out.push(`<div class="essay-stage-mark" data-stage="${stage}" data-label="${label}" aria-hidden="true"></div>`);
      continue;
    }

    if (/^<!--\s*pause\s*-->$/i.test(line.trim())) {
      flushPara();
      flushList();
      flushQuote();
      out.push('<div class="prose-pause" aria-hidden="true"><span></span></div>');
      continue;
    }

    if (/^<!--\s*coda\s*-->$/i.test(line.trim())) {
      flushPara();
      flushList();
      flushQuote();
      nextParaCoda = true;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      flushPara();
      flushList();
      flushQuote();
      out.push('<hr class="prose-rule" />');
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line.trim());
    if (heading) {
      flushPara();
      flushList();
      flushQuote();
      const level = heading[1].length;
      const tag = `h${Math.min(4, level + 1)}`;
      out.push(`<${tag}>${renderInline(heading[2].trim())}</${tag}>`);
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(line.trim());
    if (quote) {
      flushPara();
      flushList();
      quoteBuf.push(quote[1].trim());
      continue;
    }

    const ul = /^[-*]\s+(.+)$/.exec(line.trim());
    if (ul) {
      flushPara();
      flushQuote();
      if (listMode !== "ul") {
        flushList();
        listMode = "ul";
        out.push("<ul>");
      }
      out.push(`<li>${renderInline(ul[1].trim())}</li>`);
      continue;
    }

    const ol = /^\d+\.\s+(.+)$/.exec(line.trim());
    if (ol) {
      flushPara();
      flushQuote();
      if (listMode !== "ol") {
        flushList();
        listMode = "ol";
        out.push("<ol>");
      }
      out.push(`<li>${renderInline(ol[1].trim())}</li>`);
      continue;
    }

    flushList();
    flushQuote();
    paraBuf.push(line.trim());
  }

  flushPara();
  flushList();
  flushQuote();
  if (inCode && codeBuf.length) {
    out.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
  }

  return out.join("\n");
}

export function estimateReadingMinutes(md: string): number {
  const clean = md
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`\-_[\]()]/g, " ");
  const cjk = (clean.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const words = (clean.replace(/[\u4e00-\u9fff]/g, " ").match(/[a-zA-Z0-9]+/g) ?? []).length;
  return Math.max(1, Math.ceil(cjk / 320 + words / 200));
}
