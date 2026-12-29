# by107 — 一隅自留地 (`by107-xun.github.io`)

由 Markdown 与 JSON 驱动的个人小站：星野（首页）、浮光（随记碎片）、造物（作品目录）、长笺（长文随笔）与停云（近况）。

## 如何更新内容

所有文字与作品数据都放在 `content/` 目录下，改完提交推送即自动构建部署：

1. **发一条「浮光」（随记 / 碎片）** — 编辑 `content/ramblings.md`，在文件最顶部追加一段（按时间倒序展示）：
   ```markdown
   ---
   id: r-007
   date: 2026-12-29 01:15
   mood: 随记
   tag: 深夜
   ---
   这里写你想留下的几句话，支持基础 Markdown（加粗、行内代码、链接）。
   ```
2. **发一篇「长笺」（长文章）** — 在 `content/essays/` 新建任意英文名 `.md` 文件（例如 `2026-12-29-note.md`）：
   ```markdown
   ---
   title: 文章标题
   date: 2026-12-29
   tag: 随笔
   summary: 列表页展示的一两句摘要。
   ---

   正文支持标准 Markdown（标题、列表、引用、代码块、链接、图片）。
   ```
3. **新增或修改「造物」（作品）** — 编辑 `content/works.json` 增删对象；作品配图放到 `public/assets/works/`，在 `images` 里填 `"/assets/works/图片名.png"` 即可。
4. **更新「停云」（近况）** — 编辑 `content/now.md`，修改顶部 `updated` 日期以及各 `## 分组` 下的条目。

## 首次部署与后续发布

1. 在 GitHub 新建公开仓库 **`by107-xun/by107-xun.github.io`**（与用户名一致，空仓库即可）。
2. 在本目录推送代码：
   ```bash
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
4. 之后每次写完内容，只需提交推送（或直接在 GitHub 网页端编辑 `content/` 里的文件并 Commit），`.github/workflows/deploy.yml` 会在约 1 分钟内自动重新构建并发布到 `https://by107-xun.github.io`。

## 本地预览

```bash
npm install
npm run dev     # 开发热重载
npm run build   # 生产构建
npm run preview # 预览 dist/
```
