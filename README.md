# by107 — Personal Space (`by107-xun.github.io`)

匿名公开的深夜自留地：碎碎念流、长随笔、作品柜、Now 状态页，以及一只住在页脚的小黑猫。

## 怎么更新内容

- **发一条碎碎念**：打开 `content/ramblings.md`，在最顶部按以下格式加几行即可（也可以直接在网页里点「随手写一条」写完后一键复制 Markdown）：
  ```markdown
  ---
  id: r-007
  date: 2026-12-29 01:15
  mood: 随便说说
  tag: 深夜
  ---
  这里写你想胡说的话。
  ```
- **发一篇长随笔**：往 `content/essays/` 目录新建一个 `.md` 文件，顶部写 `title`、`date`、`tag`、`summary`，推送后自动出现。
- **更新作品柜 / Now 页**：分别编辑 `content/works.json` 与 `content/now.md`。

## 本地预览与上线

```bash
npm install
npm run dev     # 本地预览 http://localhost:4173
npm run build   # 生产构建
```

推送到 `main` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）会自动构建并发布到 GitHub Pages。
