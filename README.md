# [A Moment’s Rest](https://blog.a-moment.top/)

在 A-moment096/A-moment096.github.io 的 main 分支撰写和发布。源码与草稿公开可见。
请先阅读[写作指南](_astro/WRITING.md)和[本地预览说明](_astro/README.md)。

在 _astro 目录使用 Node 26 和 pnpm 12.5.1 运行下列命令。

```sh
pnpm install --frozen-lockfile
pnpm build
node verify-content.mjs
node verify-links.mjs
node verify-feed.mjs
```

推送 main 会触发 [Pages 工作流](.github/workflows/deploy.yml)，只发布 _astro/dist。保留完整 Git 历史以计算文章修改日期。批量排版提交可单独写一行 `Blog-Lastmod: skip` 跳过日期更新。评论使用此仓库的 Discussions。

## 回退到切换前的 Hugo 站点

1. 暂停 Deploy Astro to GitHub Pages 工作流并等待正在运行的发布结束。
2. 在 Settings → Pages 将 Source 改为 Deploy from a branch，选择 gh-pages 和 / (root)，保存。该分支保留旧静态站，切换前的标签为 hugo-pages-backup。
3. 确认域名 blog.a-moment.top 与 HTTPS 正常，检查首页和订阅。恢复新版时将 Source 改回 GitHub Actions，启用并手动运行 main 的工作流。

hugo-backup 分支保留原 Hugo 源码和主题指针，已清空旧 Gitalk 密钥。仅用于恢复源码，勿运行其中的跨仓库发布流程。切换前的评估与检查笔记仅作历史记录。
