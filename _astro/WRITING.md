# 在 A Moment’s Rest 写文章

本文对应仓库中的 Astro 版。所有路径从仓库根目录算起。推送到 A-moment096.github.io 的 main 分支后，Actions 自动检查并发布 Astro 站点。源码仓库公开，草稿也会在 Git 中可见。

## 1. 新建一篇文章

首次使用先在仓库根目录执行 `Set-Location _astro` 和 `pnpm install --frozen-lockfile`。以下命令都在 `_astro` 下运行。

```powershell
pnpm new Mechanics_Note/elasticity_01 --title "弹性力学笔记 I" --series "弹性力学笔记" --weight 10
pnpm dev
```

第一条命令创建 `content/zh/posts/Mechanics_Note/elasticity_01/index.md` 和同级 `img/`，写入北京时间、空简介、分类、标签、草稿状态及指定的系列信息。打开终端输出的开发站地址，追加命令提示的文章路径，示例为 [弹性力学笔记 I](http://127.0.0.1:4321/zh/posts/mechanics_note/elasticity_01/)。该链接在创建示例后才有效。填好 `description`，替换示例小标题，保存即可预览。

- 最简命令为 `pnpm new Others/my_note`。默认中文，标题取最后一段目录名，短横线和下划线替换为空格。
- 英文版可用 `pnpm new Mechanics_Note/elasticity_01 --lang en --title "Elasticity I" --series "Elasticity" --weight 10`。
- 路径从 `posts/` 下开始，不要写 `index.md`，也不用写语言前缀。可用汉字、字母、数字、短横线、下划线和目录分隔符。末级目录已存在时命令拒绝覆盖。用 `pnpm new --help` 查看参数。
- 已有开发站运行时可以在另一个终端新建文章，无需停止预览。若希望加入旧系列，也可以只填 `--weight 20` 并使用旧目录。

### 手工创建或复制模板

在 `content/zh/posts/math_note/my_topic/index.md` 新建 UTF-8 文本。英文版放在 `content/en/posts/math_note/my_topic/index.md`。中英文保持相同的相对路径，语言切换才能找到对应文章。可直接复制下面的模板。

```markdown
---
title: "一则微积分笔记"
description: "用一个例子解释导数的定义。"
date: 2026-01-01T10:00:00+08:00
draft: true
categories: [Mathematics]
tags: [Calculus, Notations]
comments: true
---

## 从导数的定义开始

设 $f(x)=x^2$。由定义可得

$$
f'(x)=\lim_{h\to 0}\frac{(x+h)^2-x^2}{h}=2x.
$$

> [!DEF] 导数
>
> 当上述差商的极限存在且有限时，称它为函数在该点的导数。

### 一个例子

取 $x=2$，可得 $f'(2)=4$。[^example]

[^example]: 这里的自变量取实数。
```

保留 `draft: true` 即可本地预览。准备发布时再填写实际日期、简介，并设置 `draft: false`。不要把私人材料放在会被复制的资源目录里。

### 发布和元数据

| 字段或操作 | 新版行为 |
| --- | --- |
| `title`、`description`、`date` | 文章必填。前两项是字符串，含冒号、井号或纯数字时建议加双引号。时间建议包含 `+08:00`。列表和歌单按 `date` 排序。 |
| `draft`、`publishDate`、`expiryDate` | 使用 YAML 布尔值，别写成字符串。构建时按 `publishDate` 或 `date` 判断是否到期，过了 `expiryDate` 也会排除。到了设定时间要再次构建。 |
| `hidden`、`slug`、`url`、`aliases` | 当前加载器不采用这些 Hugo 字段。`hidden: true` 仍可能公开。网址取自文件夹路径，统一小写并带尾斜杠。不要仅靠大小写区分文章。改路径时检查站内链接和 `_astro/legacy-routes.json`。 |
| `lastmod` | 可选。优先使用手写日期，否则取该 index.md 最近一次 Git 提交日期（北京时间）。新文章尚未提交、没有 Git 历史或浅克隆时，回退到发布日期。只有晚于发布日期才显示更新行。 |
| `categories`、`tags` | 都用字符串数组。沿用 `Mathematics`、`Programming`、`Phase Field`、`Others` 可获得现有中文分类名。新分类也能生成归档，译名在 `src/series.ts` 维护。标签保持拼写一致，避免斜杠、问号和井号。 |
| `comments` | 默认启用，显式写 `false` 关闭。Giscus 按页面标题关联 GitHub Discussions，改标题或使用重名标题后要核对讨论。 |
| `math`、`toc`、`license` | 公式和目录自动生成。旧开关不控制新版。文章页统一显示 CC BY-NC-SA 4.0，单篇许可字段不会覆盖它。 |
| `links` | 文末参考链接数组，每项使用 `title`、`website`、`description`。 |

### 什么时候更新时间会变化

未提交的修改可实时预览，提交并重新构建后才会更新 Git 日期。只改变主题、图片或其他文章不会影响本篇。批量排版、链接迁移等不应计入更新的提交，可在提交信息末尾另起一行写 `Blog-Lastmod: skip`，不要将实际修订混入这次提交。正式构建要保留完整历史（GitHub Actions 的 `fetch-depth: 0`）。RSS 仍按首次发布日期排序。

### 头图、插图和附件

- 把头图放在 `static/images/my-cover.jpg`，在开头的 YAML 增加 `image: /images/my-cover.jpg`，可加 `imageObjectPosition: "center 35%"` 调整裁切。这个目录顶层只放 Sharp 可识别的图片，构建会逐个转换。头图自动加入对应语言的画廊与随机轮播，同图合并，轮播链接指向最新文章。
- 正文图直接放在文章旁边，例如 `img/curve.png`，单独一段写 `![应力随时间的变化](img/curve.png)`。替代文本也可用作图注。大图自动生成预览，支持放大、滚轮缩放与拖动。子目录建议小写，文件名大小写保持一致。
- 附件放 `static/attachments/notes.pdf`，使用 `{{< filelink path="notes.pdf" text="下载笔记" >}}`，或写普通链接 `[下载笔记](/attachments/notes.pdf)`。新增文件夹不会像 Hugo 那样自动从整个 `static` 复制，需检查 `_astro/extract.mjs` 的清单。
- 文章之间建议用最终路径，例如 `[微积分的符号](/zh/posts/math_note/calculus_notation/)`。避免依赖同名文件的自动匹配。文章目录内会递归复制非 md、html、xml 文件，别在已发布文章下存私有附件。

#### 调整头图显示范围

```yaml
image: /images/my-cover.jpg
imageObjectPosition: "center 30%"
imageHeight: auto
imageHeroPosition: "65% 20%"
imageThumbPosition: "60% 35%"
```

文章页默认按原图比例完整显示，浏览器根据屏幕宽度与像素密度自动选择合适的版本。无需更改 Markdown，原图地址继续保留。想要统一横幅高度时，设置 `imageHeight: 360`（像素），也接受 `360px`、`22rem`、`40vh` 或 `45vw`。设置高度后，超出画框的部分会被裁掉。

- 通用定位统一使用 `imageObjectPosition: "50% 30%"`，第一个值表示水平位置，第二个值表示垂直位置。顶部居中写 `"center 0%"`，底部居中写 `"center 100%"`。未指定时使用已有头图的预设焦点或居中。
- `imageHeroPosition` 单独控制首页轮播，`imageThumbPosition` 单独控制近期文章、画廊、系列与相关文章缩略图。它们会覆盖通用位置。相同头图合并后取最新文章的设置。
- 第一个值控制左右，第二个控制上下。想多露出头顶就调小第二个百分比。只在对应方向有裁切时才有效。正文插图仍按原比例显示。

## 2. 正文的特殊写法

### 标题、数学和引用

正文从 `##` 开始，子节用 `###`。目录按标题层级生成编号，不必手写序号。标题改名后检查指向它的锚点。段落之间留空行；普通换行通常当作空白，行末两个空格会产生硬换行。

支持 `$x$`、`\(x\)`、`$$...$$`、`\[...\]`，也兼容老文章的 `\$x\$`。建议新文统一使用美元符号，展示公式前后留空行，公式内部避免空段落。KaTeX 启用了 mhchem，可写 `$\ce{H2O}$`。自定义宏见 `_astro/macros.json`，例如 `\dd`、`\vect{x}`。未知命令或括号不配对可能让构建失败，按报错里的文章路径排查。讲解公式源码时使用反引号。

普通引用用 `>`。特殊引用首行可以写 `> [!THM] 中值定理`，下一行用单独的 `>` 分隔，再写 `> 正文`。支持以下标记，不区分大小写。

| 用途 | 可用标记 |
| --- | --- |
| 定理、引理、定义、推论、命题 | Theorem / THM、Lemma / LEM、Definition / DEF、Corollary / COR、Proposition / PROP |
| 证明、例、注、问题 | Proof、Example / EX、Remark / REM、Question |
| 提示框 | Note、Tip、Important、Warning、Caution |

### 代码、图表与交互演示

围栏可用三个反引号或三个波浪号，标注语言。Shiki 提供明暗配色，长代码超过 10 行可折叠。终端记录使用 `console`，提示符后留空格，复制时能提取命令。Mermaid 在浏览器渲染，需实际打开页面确认图表。

```markdown
~~~console
$ git status
On branch main
~~~

~~~mermaid title="写作流程"
graph LR
  A[写作] --> B[本地构建] --> C[检查页面]
~~~
```

交互组件示例来自现有相场文章。组件路径相对于 `_frontend/components/`，大小写必须匹配，省略 `.tsx`。建议独占一段，参数按字符串传入，数值需要在组件里转换。

```markdown
{{< react component="Impl_Spinodal_3/TS_impl_v2" >}}
```

### 音乐

保留原来的短代码，用含可识别编号的完整 HTTPS 链接。下面是站内已有曲目的写法。

```markdown
{{< music auto="https://music.163.com/#/song?id=850787" title="月光照らすはシリアルキラー" artist="凋叶棕" >}}
```

- 支持 `music.163.com` 与 `y.qq.com`，从 `id=` 或 `song/` 后取编号。曲名和作者使用双引号，也可统一维护 `_astro/tracks.json`。缺少名称时回退到文章标题。
- 选曲按钮集中显示在文章头部。原位置不再插入独立播放器。歌曲介绍请直接写成正文。新文章中的选曲排在前面，按编号去重，保留来源文章。不同平台的相同编号可能被合并。专辑按一条选曲收录。
- 收集器扫描原始正文，只排除 HTML 注释。代码围栏里的真实音乐短代码也可能被收录，展示语法时可将 `auto` 的值换成占位符。无需上传音频。外部平台能否播放取决于接口和曲目权限。
- 现有短代码兼容范围为 `music`、`filelink`、`react` 和友链页的 `friend` 占位。友链数据由 `data/friends.json` 渲染。新增 Hugo 短代码、模板表达式或 MDX 组件不会自动执行。支持原始 HTML，仅使用可信内容。

**同步歌词**：桌面展开播放器或查看手机底栏时，歌词行常驻，播放时自动读取当前曲目提供的 LRC。没有时间轴时会提示暂无同步歌词。界面跟随中英文页面切换，歌名、歌手和歌词保留原文。

**引言与正文**：歌曲短代码不再占用正文位置。在歌曲介绍和补充说明结束后，单独写一行 `---`，上下各留一个空行，即可显示分割线。

### 系列与章节顺序

新系列直接在每篇文章开头的 YAML 中写同一个名字。不同目录的文章也能归到一起，无需修改 TypeScript。示例中的两段分别加入两篇文章的 YAML。

```yaml
# 第一篇
series: "连续介质力学笔记"
weight: 10
```

```yaml
# 第二篇
series: "连续介质力学笔记"
weight: 20
```

- **排序**：`weight` 用数字，不加引号。小数、负数和 0 均有效。数值小的在前，没写的排在所有有权重的章节之后。相同权重或都没填时按文章路径自然排序，`part_2` 在 `part_10` 前。建议留出 10、20、30 的间隔，插入新章可用 15。
- **范围**：只影响系列页、文章侧栏、上一章和下一章。首页、归档和选曲仍按发布日期排序。中英文独立归组，同一语言内按去掉首尾空格后的系列名精确匹配。改名时同步修改各章。
- **旧文**：省略 `series` 就沿用下表中的目录规则。在其他目录写完全相同的系列名也能加入。只给旧系列的一篇文章加权重会把它排到无权重章节之前。需要严格控制顺序时建议给每章都填权重。
- **覆盖或退出**：显式名称优先于目录。写 `series: []` 可让文章退出目录默认系列。不要给普通的独立文章随意加上示例系列名。
- **多系列**：也支持 `series: ["连续介质力学笔记", "张量代数笔记"]`。侧栏展示全部所属系列，前后章使用数组中的第一个系列，权重对所有系列共用。

| 旧目录（相对于 posts） | 中文系列名 | 英文系列名 |
| --- | --- | --- |
| `PF_Note/Impl_Spinodal/` | 相场模拟，但是用很多语言 | Phase Field Simulation |
| `PF_Tutorial/` | 相场模拟学习笔记 | Phase Field Tutorial |
| `Math_Note/Linear_Algebra/` | 线性代数笔记 | Linear Algebra |
| `Math_Note/Tensor_Algebra_Calculus/` | 张量代数与微积分 | Tensor Algebra |
| `Shell_Note/Git_How/` | 一个 Git 教程 | Git Tutorial |

### 独立页面

独立页目前读取 `content/{zh,en}/page/` 下的 `about`、`links`、`attachments` 和 `friends`。添加全新独立页时同时检查 `lib/source.mjs` 的读取范围和 `src/pages/[...post].astro` 的路由。动态页使用 `_astro/thoughts.html` 与 `widget-storage.html`。

## 3. 实时预览与发布检查

### 写作时

在 `_astro` 运行 `pnpm dev`。默认开发地址为 [127.0.0.1:4321](http://127.0.0.1:4321/)，端口被占用时以终端为准。首次启动会处理所有图片和正文。保持终端打开，保存 `index.md` 后会重新提取有改动的正文、生成索引、更新文章集合并自动刷新浏览器。正文、公式、标题和系列权重都可以这样调试。新建或删除文章后，检查 [系列页](http://127.0.0.1:4321/zh/series/) 或归档。

- `draft: true` 在本地开发站可见。正式版仍排除草稿。旧草稿缺少标题或简介时只在预览中临时补值。过期文章仍会过滤。不要公开分享开发服务器或部署 `.preview`。
- 这是整页刷新，正在播放的音乐可能中断。添加或更换常见图片、PDF 时需要重新处理资源，耗时较长。保存后有错误先看终端的文章路径，修正 YAML 或公式再保存。改解析器、宏或其他未监听资源后重启 `pnpm dev`。
- 开发输出写到 `.preview/`。`pnpm start` 的 4390 端口只展示上次正式构建的 `dist/`，不会同步草稿和实时修改。

### 发布前核对

确认 `draft: false`、日期和简介。以下命令从仓库根目录执行。已在 Node.js 26.13.1 和 pnpm 12.5.1 上测试。

```powershell
Set-Location _astro
pnpm install --frozen-lockfile
pnpm build
node verify-content.mjs
node verify-links.mjs
pnpm start
```

首次安装或依赖修改时才需要安装命令。打开 [本地站点](http://127.0.0.1:4390/)。如果服务已在运行，构建后刷新即可查看页面；服务器曲库允许列表变更后重启服务。正式发布文章、图片、公式宏或解析器改动时执行 `pnpm build`，只改前端可用 `pnpm quick`。不要直接编辑 `.generated` 或 `dist`。

发布前检查文章、归档、搜索、目录、图片、公式、音乐来源和手机布局。链接测试仅覆盖正文中的本地文件，不能判断外站、所有锚点、大小写和第三方服务。生成的 RSS 和站点地图使用正式域名。生产工作流只上传 _astro/dist。

### RSS 和首页公告

新版订阅入口为 `/zh/feed.xml` 和 `/en/feed.xml`。联系栏、公告与 HTML 自动发现链接均指向对应语言。每个源按原始发布日期倒序提供最近 20 篇正式文章，包含标题、摘要、分类、标签、发布日期和原文链接。`description` 用作摘要，建议简短点明主题。链接同时用作稳定 GUID，改正文不会刷新发布日期或生成新编号，改目录会改变 GUID。

迁移前的 `index.xml` 订阅地址只保留空频道与停更说明，不重定向，也不发送公告条目。不要重新启用旧仓库的工作流。

首页联系方式一栏的喇叭按钮可随时打开历史公告。公告保存在 `_astro/src/announcements.ts`，最新一条放在数组开头，填写唯一的 `id` 和中英文标题、正文、链接。保留旧条目，历史列表会自动收录。关闭横幅只在当前浏览器隐藏该编号的公告。

## 4. 技术栈与自定义实现

以下文件除特别说明外均位于 `_astro/`。

| 模块 | 采用的工具 | 本站实现与入口 |
| --- | --- | --- |
| 构建 | Node.js、pnpm、Astro 7、Vite、TypeScript、JavaScript | `extract.mjs` 提取资源与正文，Astro 静态生成页面，`finish.mjs` 写旧网址跳转和站点地图。无需 Hugo 或 Stack。 |
| 内容 | Astro Content Collections、Zod、yaml、markdown-it、markdown-it-footnote、Cheerio | `lib/source.mjs` 和 `src/content.config.ts` 读取原有目录并校验。`lib/markdown.mjs` 处理短代码、目录、脚注、引用框和公式。 |
| 学术排版 | KaTeX、mhchem、Shiki、Mermaid | `macros.json`、`src/reading.js`、`src/reading.css` 提供宏、代码复制折叠、图注、目录跟随和手机抽屉。 |
| 界面 | Astro 组件、原生 CSS、Lucide Astro、系统字体 | `src/Shell.astro`、`Home.astro` 和各页样式实现明暗模式、导航、联系栏、右侧栏、移动布局。公式使用 KaTeX 字体。 |
| 交互演示 | React 19、React DOM、Mafs、Tailwind CSS 4 | `src/site.js` 按需加载仓库根目录 `_frontend/components` 中的 TSX，`src/islands.css` 为组件生成工具类。 |
| 图像 | Sharp、WebP、浏览器原生图片加载 | `extract.mjs` 生成缩略图和阅读图，`src/slideshow.js`、`Gallery.astro`、`zoom.js` 实现轮播、放大、缩放、重试。 |
| 导航与发现 | Astro ClientRouter、浏览器 JS、JSON、RSS、XML | `src/series.ts` 管系列、画廊与曲目。`src/archive.js` 处理分类和多标签筛选。`lib/publish.mjs` 生成分语言全文索引、订阅与相关文章。 |
| 音乐 | APlayer、仓库中的 Meting JS、HTMLAudioElement | `src/Player.astro`、`audio.js`、`meting.js` 提供跨页播放器、歌单、播放模式、来源跳转及错误处理。整页刷新会中断播放。 |
| 外部服务 | Giscus、GitHub Discussions、Artitalk | `comments.json`、`src/journal.js` 控制评论配置与进入视口后加载。动态页在独立 iframe 中运行。 |
| 托管 | 静态文件或可选 Express 5 | `dist` 可独立托管。`server.mjs` 额外提供自托管音频目录和 HTTP Range，未提供访客上传入口。详见 [运行说明](README.md)。 |
| 验证 | Node.js assert、Cheerio、Playwright Core、Chrome | `verify-*.mjs` 检查内容、链接、交互组件、画廊、归档和播放器。外部音乐请求使用模拟响应测试。 |
| Hugo 回退版 | GitHub Actions、Hugo、Stack 子模块、Sass Embedded、旧版 Vite / React、GitHub Pages | 旧主题与部署工作流仍保留。Astro 不会读取 Stack 模板、Hugo 渲染钩子或自动继承其配置。 |
