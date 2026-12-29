> 这是切换前的历史记录。当前部署与回退方式见[仓库说明](../README.md)。

# Hugo → Astro 上线前对照报告

## 结论

当前正式发布范围内的文章、站内图片、附件和评论定位信息可以保留。线上仍使用 Hugo。本次只在本地构建和验证，未修改生产工作流、Pages 分支、域名或 GitHub 讨论。

对照基准是 GitHub Pages 报告构建成功的 [gh-pages 提交 b2de144](https://github.com/A-moment096/A-moment096.github.io/commit/b2de1446afdf80b4c8a284b6a52e9404d2dbbd9e)，来自 Hugo 源提交 6c1dbf6。已对照当时的完整发布树。另从正式域名读取的 99 份 HTML 与该提交对应的文件逐字节一致，包含 85 篇文章和 14 个独立页面。所有统计均以 Astro 的正式构建为准，开发站草稿不计入。

## 核验范围

| 项目 | 结果与边界 |
| --- | --- |
| 文章网址 | Hugo 已发布清单及 Pages 的 85 篇文章均在相同路径直接生成。没有靠重定向替代文章。 |
| 其他页面 | 旧站共 362 个 HTML 文件。除 3 个旧字体演示页外，359 个地址均有对应文件，其中 230 个直接生成，129 个通过 HTML 跳转。合并后的分页、归档、空分类不保证与原分页逐页等价。 |
| 正文定位 | 逐页核对 1,543 个原正文 ID，覆盖标题、脚注与重复引用等。原章节锚点和旧脚注格式都能命中目标，另外修复 3 个英文跨文链接。 |
| 站内图片 | 210 个原有图片路径全部保留。158 个非缩略图文件与发布树的 Git blob 一致。52 个 Hugo 缩略图检查格式、宽度和高度（允许 1 像素舍入差），其中 48 个由 Sharp 重新编码，不保证字节一致。 |
| 文章与独立页图片 | 对照 202 个正文图片位置的页面计数，友链头像改由专用卡片渲染。34 个外部图片引用依赖第三方服务，未保证外站随时可用。 |
| 附件 | 27 个已发布文件逐字节相同，保留原名和大小写。另补上历史链接中 PF_Paper 与 PF_Papers 的单复数差异。附件检查验证文件内容，没有执行下载的代码或运行附件。 |
| 外链 | 旧正文 628 个 HTTP(S) 链接引用，在解码网址和统一尾斜杠后均能在对应新版页面找到。未逐个请求外站。 |
| 评论 | 85 篇文章和 8 个独立页的 Giscus 启用状态、页面标题、仓库及分类名称和 ID、映射方式、严格匹配选项和语言一致。其余 6 个核对的独立页在旧站也未启用评论。 |
| 交互 | 14 个 Mermaid 图和 8 个 React 组件通过浏览器回归。检查覆盖归档、搜索、画廊、文章图片放大与重试、目录、明暗切换、播放和跨页行为。音乐使用模拟平台响应和静音音频。 |

## 评论与历史讨论

Giscus 的 title 映射读取 document.title。新版保留原页面标题，避免在文章标题后追加站名。仓库为 A-moment096/A-moment096.github.io，分类为 Announcements。当前已知 28 个讨论中，27 个标题仍对应可访问的评论页。另一个是 [2024 年度总结 #34](https://github.com/A-moment096/A-moment096.github.io/discussions/34)，文章在 2025-06-11 已按 expiryDate 下线。讨论仍在，未擅自恢复过期文章。

使用隔离的浏览器会话模拟正式域名，以 Astro 本地文件响应站内请求，只读加载真实 Giscus。以下三个页面均返回原讨论链接。没有登录、发评论或测试写入权限。

- [微积分的符号 #31](https://github.com/A-moment096/A-moment096.github.io/discussions/31)
- [连续介质力学笔记 I #46](https://github.com/A-moment096/A-moment096.github.io/discussions/46)
- [About #40](https://github.com/A-moment096/A-moment096.github.io/discussions/40)

About、Links、Friends、Attachments 的中英文标题分别相同，共用讨论是原站现有行为。将来改标题、拆分语言讨论或改用路径映射前，要为已有讨论保留原来的关联关系。此检查没有覆盖所有历史修订中已经撤下的文章。

## 已知差异

- RSS 改为 /zh/feed.xml 和 /en/feed.xml。旧频道只提供停更说明，没有历史条目。不会自动迁移订阅者。首页公告和历史公告提供新入口。
- 原字体演示页、字体分片、旧版 CSS、React 打包文件、Meting 独立脚本路径没有逐一复刻。新版使用系统字体及新的资源包，顶部加载进度条由 Astro 导航事件驱动。首页侧栏不提供原来每个组件的统一折叠和记忆功能。
- 旧小空调页面实际为空，旧地址转到归档。旧版列表和分类分页合并，发布日期、最后更新时间格式及文章列表标签展示有差别。未设置 lastmod 时按完整 Git 历史确定更新时间，无法读取时回退到发布日期。
- 正式站运行时还受反向代理、缓存、第三方头像、音乐授权、Artitalk 和 Giscus 服务状态影响。Vite 有较大组件包提示，构建成功。静态部署不包含 Express 的可选曲库接口。

## 构建、导出与复查

从仓库根目录进入 _astro。首次使用可把旧发布仓库克隆到 .audit 下，也可给核验命令传入另一份本地 Git 仓库路径。以下命令均不发布站点。

~~~powershell
Set-Location _astro
pnpm build
node verify-content.mjs
node verify-links.mjs
node verify-feed.mjs
./compare.ps1
# 仅在本地还没有旧发布仓库时执行
git clone --no-checkout --single-branch --branch gh-pages https://github.com/A-moment096/A-moment096.github.io.git .audit/pages-original
./export.ps1
node verify-migration.mjs .audit/pages-original b2de1446afdf80b4c8a284b6a52e9404d2dbbd9e .audit/astro-site.zip.paths.txt
~~~

Windows 上同名目录无法稳定地同时保留 PF_Tutorial 和 pf_tutorial 两套大小写。export.ps1 会把 legacy-case.json 中的 16 个大小写别名补进 ZIP。请在区分大小写的目标系统上解压 .audit/astro-site.zip。若直接在区分大小写的 Linux 环境完整构建，构建脚本会向 dist 写入这些别名，可以省略 ZIP 和核验命令的最后一个参数。核验脚本对照 ZIP 目录和对应构建文件，不依赖 Windows 的不区分大小写查询。

## 真正切换时

1. 先决定沿用 Pages 还是使用自己的服务器。当前工作流依旧运行 Hugo。避免单独将改过的文章推送到 main 触发旧 RSS 重新生成。
2. 沿用 Pages 时保留自定义域名 blog.a-moment.top 和 CNAME 的工作流设置，发布目录改为正式构建产物。自建服务则需保留原域名、HTTPS、目录首页、404 状态码和静态文件类型。若使用 Express 曲库，额外部署 server.mjs 和依赖。
3. 上线后再通过正式域名复查文章原链接、锚点、几张混合大小写图片、PDF 和压缩包、真实 Giscus 讨论以及新旧订阅源。切换前保留上述 Hugo 发布提交以便回退。
