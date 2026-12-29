# [A Moment’s Rest](https://blog.a-moment.top/)

中文和英文内容由 Astro 从同一个仓库构建，发布到 GitHub Pages。写作前请看[写作指南](WRITING.md)。仓库公开，草稿即使不发布也能在 Git 中看到。

## 本地运行

在仓库根目录使用 Node.js 26 和 pnpm 12.5.1。首次安装依赖后，直接启动开发站。

~~~sh
pnpm install --frozen-lockfile
pnpm dev
~~~

打开 [开发站](http://127.0.0.1:4321/)，支持草稿预览和保存刷新。初次运行会处理全站图片。只在本机使用开发站。

正式构建与发布前检查使用以下命令。

~~~sh
pnpm build
pnpm run check
pnpm start
~~~

[正式预览](http://127.0.0.1:4390/) 读取最近一次构建的 `dist/`。只调整前端时，已有内容缓存可用 `pnpm quick`。改过文章、图片或解析器请完整构建。

## 从哪里改

| 任务 | 入口 |
| --- | --- |
| 撰写和翻译文章 | `content/{zh,en}/posts/`，中英文使用相同的相对目录和 `index.md` |
| 关于、附件、链接和友链页面 | `content/{zh,en}/page/`，友链数据在 `data/friends.json` |
| 公共头图、附件与头像 | `static/images/`、`static/attachments/` 和 `static/avatar.jpg` |
| 页面路由、导航及首页 | `src/pages/`、`src/Shell.astro`、`src/Home.astro` |
| 主题和正文排版 | `src/style.css`、`src/journal.css`、`src/pages.css`、`src/reading.css` |
| 文章里的交互演示 | `src/components/` 中的 React 组件由 `src/site.js` 按需加载，不需要单独安装依赖 |
| 公告、评论、音乐 | `src/announcements.ts`、`comments.json`、`tracks.json` 和 `src/Player.astro` |
| 文章筛选、格式、公式与订阅 | `lib/source.mjs`、`lib/markdown.mjs`、`macros.json`、`lib/publish.mjs` |
| 新建草稿、提取文章、构建后处理 | `scripts/new.mjs`、`scripts/extract.mjs`、`scripts/finish.mjs` |
| 保留历史网址与图片链接 | `legacy-*.json`、`legacy-category-images/`、`lib/legacy-assets.mjs` |

开发和正式构建分别使用 `.preview/` 和 `.generated/`。这些目录以及 `.astro/`、`dist/` 和 `.audit/` 都是本地文件，不要在里面维护源码。

## 部署

推送 main 后，[Pages 工作流](.github/workflows/deploy.yml) 从根目录安装依赖，执行完整构建与正文、链接、RSS 检查，仅上传 `dist/`。保留完整 Git 历史以计算修改日期。纯排版提交可以在提交信息中单独写一行 `Blog-Lastmod: skip`。评论使用本仓库的 Discussions。

Windows 手动打包时可运行 `./scripts/export.ps1` 补齐仅大小写不同的历史路径。GitHub Actions 在 Linux 构建，无需此步骤。

## 本地回归测试

浏览器测试使用 Chrome，可用 CHROME_PATH 指定可执行文件。保持对应服务运行，在根目录另开终端。

- 开发站运行时执行 `node tests/verify-writing.mjs`，用临时草稿验证写作、保存刷新、系列和排序。可用 WRITING_URL 指定端口。
- 正式预览运行时执行 `pnpm verify`。还可单独运行 `node tests/verify-islands.mjs`、`node tests/verify-tuning.mjs` 或 `node tests/verify-meting.mjs`。可用 TEST_URL 指定预览地址。播放器测试使用模拟响应及静音样本。
- `node tests/verify-server.mjs` 自行启动临时服务，检查可选曲库接口。

如果有旧站的 Git 快照，可在 Windows 打包后运行以下对照检查。将第一个参数换成实际快照目录，第二个参数指定旧站提交。

~~~sh
node tests/verify-migration.mjs .audit/pages-original HEAD .audit/astro-site.zip.paths.txt
~~~

## 选曲

- 沿用正文原有的 music 短代码，构建时从正式文章读取 auto 中的网易云或 QQ 音乐链接。按文章日期倒序，按平台链接内的歌曲或专辑编号合并，保留所有对应文章。专辑链接在目录中算一条。相同编号跨平台仍可能合并。
- 在线选曲沿用仓库的 static/js/Meting.min.js 和 APlayer。首页、文章选曲和音乐页共用一个跨页播放器，桌面端在左下角，窄屏在底部。进入页面不会批量请求歌曲，播放时才挂载旧组件。如有匹配的自托管音频则优先使用，否则通过在线组件播放。普通站内导航保持播放，刷新页面会中断。播放依赖原接口可用性、跨域设置、浏览器策略和曲目权限。原平台入口保留在列表中。播放器的中英文界面按页面语言切换。歌词行常驻，播放时自动读取当前曲目返回的 LRC 文本或地址。自托管音频目前不附带歌词。
- 可在短代码中填写 title="曲名" artist="作者"，也可以在 tracks.json 维护编号到曲名与作者的映射。现有名称根据原文整理，Git 教程的三条使用描述性名称。缺少曲名时显示文章标题。生成的 catalog.json 提供编号、原始链接和关联文章。
- 服务器模式下把有权向访客提供的音频放入此目录下的 library，或用 AUDIO_DIR 指定独立目录。文件名为选曲编号和扩展名，例如 850787.mp3。支持 mp3、m4a、opus、wav、ogg、flac，实际解码依赖浏览器。每个编号放一份音频。无需重新构建，刷新页面即可发现新文件。
- 服务只监听 127.0.0.1。反向代理应指向该服务并保留 Range 请求。GET /api/library.json 只列出与当前发布曲库匹配的编号，GET /audio/编号 支持分段读取。没有内置登录，公开反代后匹配的音频可以被访客访问。个人曲库请使用私有网络或带认证的入口，不要公开映射整个目录。请勿将源码目录作为静态根目录。
- Linux 上可只复制 dist、scripts/server.mjs、package.json、pnpm-lock.yaml，安装生产依赖后用 node scripts/server.mjs 启动。构建新版本后重启服务刷新允许的曲目编号。GitHub Pages 只托管静态文件。

## 回退到切换前的 Hugo 站点

1. 暂停 Deploy Astro to GitHub Pages 工作流并等待正在运行的发布结束。
2. 在 Settings → Pages 将 Source 改为 Deploy from a branch，选择 gh-pages 和 / (root)，保存。该分支保留旧静态站，切换前的标签为 hugo-pages-backup。
3. 确认域名 blog.a-moment.top 与 HTTPS 正常，检查首页和订阅。恢复新版时将 Source 改回 GitHub Actions，启用并手动运行 main 的工作流。

hugo-backup 分支保留原 Hugo 源码和主题指针，已清空旧 Gitalk 密钥。仅用于恢复源码，勿运行其中的跨仓库发布流程。
