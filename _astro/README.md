# A Moment’s Rest · 新前端

这份前端使用 Astro 和原仓库 Markdown。生产站由 GitHub Actions 发布到同仓库的 GitHub Pages。首轮迁移评估保存在 migration-notes.md，仅作为历史记录。

写新文章请先看 [写作指南与技术栈](WRITING.md)，内含可复制的模板、迁移差异和检查步骤。

## 运行

从仓库根目录执行以下命令。已测试 Node 26.13.1 和 pnpm 12.5.1。新版只读取仓库的 content、static、data、_frontend/components 和 _astro，不需要安装 Hugo、Dart Sass、Stack 或单独构建旧版 React 包。

```powershell
Set-Location _astro
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

浏览 http://127.0.0.1:4390/ 。端口可由 PORT 改写。写作时在 _astro 运行 `pnpm new Others/my_note --title "新文章"`，再用 `pnpm dev` 启动 4321 开发站。开发站支持草稿和 Markdown 保存后自动刷新，输出独立保存在 .preview/。准备发布时运行 pnpm build。pnpm quick 只编译前端，依赖上一次导出的正文。只发布 dist 目录时也能阅读和使用在线播放器。

extract.mjs 和 Astro 共享 lib/source.mjs 的发布筛选规则。lib/markdown.mjs 使用 markdown-it、KaTeX 和 Shiki 生成正文与目录，macros.json 维护自定义宏。lib/publish.mjs 生成搜索索引、订阅源和推荐列表。legacy-routes.json 和 legacy-images.json 分别保留旧分页和缩略图地址，finish.mjs 生成跳转页与站点地图。comments.json 与 thoughts.html 保存公开嵌入配置。部署与回滚见[仓库说明](../README.md)。系列优先使用文章 YAML 中的 series 和 weight，未指定系列时保留 src/series.ts 中的旧目录规则。首页轮播按语言从画廊中随机排列头图，同图以最新文章为准。

## 选曲

- 沿用正文原有的 music 短代码，构建时从正式文章读取 auto 中的网易云或 QQ 音乐链接。按文章日期倒序，按平台链接内的歌曲或专辑编号合并，保留所有对应文章。专辑链接在目录中算一条。相同编号跨平台仍可能合并。
- 在线选曲沿用仓库的 static/js/Meting.min.js 和 APlayer。首页、文章选曲和音乐页共用一个跨页播放器，桌面端在左下角，窄屏在底部。进入页面不会批量请求歌曲，播放时才挂载旧组件。如有匹配的自托管音频则优先使用，否则通过在线组件播放。普通站内导航保持播放，刷新页面会中断。播放依赖原接口可用性、跨域设置、浏览器策略和曲目权限。原平台入口保留在列表中。播放器的中英文界面按页面语言切换。歌词行常驻，播放时自动读取当前曲目返回的 LRC 文本或地址。自托管音频目前不附带歌词。
- 可在短代码中填写 title="曲名" artist="作者"，也可以在 tracks.json 维护编号到曲名与作者的映射。现有名称根据原文整理，Git 教程的三条使用描述性名称。缺少曲名时显示文章标题。生成的 catalog.json 提供编号、原始链接和关联文章。
- 服务器模式下把有权向访客提供的音频放入此目录下的 library，或用 AUDIO_DIR 指定独立目录。文件名为选曲编号和扩展名，例如 850787.mp3。支持 mp3、m4a、opus、wav、ogg、flac，实际解码依赖浏览器。每个编号放一份音频。无需重新构建，刷新页面即可发现新文件。
- 服务只监听 127.0.0.1。反向代理应指向该服务并保留 Range 请求。GET /api/library.json 只列出与当前发布曲库匹配的编号，GET /audio/编号 支持分段读取。没有内置登录，公开反代后匹配的音频可以被访客访问。个人曲库请使用私有网络或带认证的入口，不要公开映射整个目录。请勿将源码目录作为静态根目录。
- Linux 上可只复制 dist、server.mjs、package.json、pnpm-lock.yaml，安装生产依赖后用 node server.mjs 启动。构建新版本后重启服务刷新允许的曲目编号。现有 GitHub Pages 和域名未修改。

## 验证

```powershell
node verify-content.mjs
node verify-feed.mjs
node verify-islands.mjs
node verify-links.mjs
node verify-server.mjs
node verify-meting.mjs
node verify-journal.mjs
node verify-gallery.mjs
node verify-slideshow.mjs
node verify-reading.mjs
```

内容与链接检查只需要已构建的 dist 和 .generated。浏览器测试需要 Chrome 和运行中的本地服务。compare.ps1 是可选的旧站网址对照工具，仅该工具需要 Hugo。

verify-meting.mjs 默认连接 pnpm start 的 4390 端口，在浏览器内拦截外部请求并使用模拟响应与静音 PCM，不能验证真实曲目的可用性。另启 pnpm preview --host 127.0.0.1 --port 4387 后执行 pnpm verify。浏览器测试可用 TEST_URL 改写地址，CHROME_PATH 指定 Chrome。verify-links.mjs 只检查正文的本地 src 和 href 文件存在性，不检查所有锚点、外站或大小写。


## 站点功能

- 顶部「画廊」按当前语言的已发布文章生成图片集。相同图片路径合并，保留关联文章，点击缩略图后支持方向键、触屏滑动和原图链接。专页的封面不计入文章画廊。
- 顶栏可访问友链、链接、动态和附件，归档支持分类与标签筛选。按 Ctrl/Cmd + K 打开快捷搜索，首次查询才下载当前语言的本地索引。沿用 Hugo 的页面和数据源，友链编辑 data/friends.json。文章和独立页的 34 条选曲合并，未标日期的专页选曲排在文章之后。
- 评论区进入视口后自动加载 Giscus，保留旧站的页面标题及原有配置。动态页将原 Artitalk 组件隔离到独立框架。该框架使用临时存储，刷新后不保留登录状态。原本注释掉的小空调页面继续禁用。
- finish.mjs 生成站点地图，并将旧标签和分类的分页地址重定向到合并后的列表。站点地图和 RSS 沿用正式域名。新版按语言提供 /zh/feed.xml 和 /en/feed.xml，旧 index.xml 只保留停更说明，不转发文章。新版使用自定义正文排版，正文后增加参考链接、标签、相关文章、许可和评论入口。
- verify-journal.mjs 默认连接本地 4390 端口，验证导航、画廊、搜索、评论挂载、明暗模式和移动端。外站请求由测试拦截，第三方服务可用性须单独核验。切换到线上前应检查 Giscus 讨论映射、Artitalk、实际域名下的 RSS 和站点地图。

## 写作回归测试

在本机运行 `pnpm dev` 后，用另一个终端在 `_astro` 下执行 `node verify-writing.mjs`。该测试在中文文章目录创建临时草稿，检查新建命令、重复路径保护、生产过滤、保存刷新、跨目录系列与章节顺序，结束时删除测试草稿。可设置 WRITING_URL 指定开发站地址。

## 迁移核对

[Hugo 与 Astro 上线前对照报告](MIGRATION-CHECK.md) 记录了线上版本、评论抽查、资源校验和 Windows 打包方法。Windows 构建后使用 `./export.ps1`，直接上传后在区分大小写的目标文件系统解压。

## 导航、日期和图片

顶部进度条由 `src/progress.js` 驱动。日期规则见 [写作指南](WRITING.md)。`lib/covers.mjs` 在构建时使用 Sharp 生成响应式头图，保留原图地址。导航栏和关于页的头像使用 Astro Image。完整构建并运行 4390 预览站后，可使用 `node verify-tuning.mjs` 对照 Git 历史并测试导航、图片加载。
