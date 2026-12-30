# WorldDraft project page

紫色主题、Georgia 字体的静态项目页，可直接部署到 GitHub Pages，无需构建。初次访问跟随系统外观，右上角的日月按钮可切换浅色和深色，选择保存在当前浏览器中。

## 本地预览

在本目录运行：

```bash
python3 -m http.server 8765
```

打开 <http://localhost:8765>。也可直接打开 `index.html` 浏览；本地 HTTP 服务对视频播放、拖动和剪贴板兼容性更好。

## 页面内容

- 简洁的项目标题和资源入口；首页不显示作者与单位列表。
- 首页柱状图展示全部 Overall 和各分项前 8 名。点击柱子可定位到榜单中的模型。数据设计和流程图沿用论文 Figure 2 和 Figure 3。
- A01、B05、C05、D06、E03、F03 六个 case，每个包含全部 12 个模型及完整 3×3 条件。
- “All 12 models”：同一条件下比较输入 Draft 和全部模型。
- “Full 3×3”：为任意模型显示九组 Draft / Render 配对。
- 统一播放、暂停、重新开始、时间拖动；原生单视频控制与放大。
- Table 1 可切换指标组、按列排序和下载 CSV，默认按 Overall 排序。窄屏下总分紧跟模型名称。
- 不包含 Primer 结果。

## 常用编辑位置

| 内容 | 文件 |
| --- | --- |
| 标题、Paper / Code / Dataset 链接、页脚、BibTeX | `index.html` |
| 紫色、字号、间距、响应式布局 | `styles.css` |
| 视频、榜单排序和 CSV 下载 | `app.js` |
| 柱状图、配色和图标 | `charts.js`、`assets/logos/` |
| case 信息、原始 target prompt、模型名称、Table 1 数值 | `data.js` |
| 可下载的 Table 1 | `assets/table1.csv` |
| 网页图标与分享预览图 | `personal2.jpg` |
| 首页、导航栏和页脚的 logo | `logo.png` |
| 论文图示 | `assets/figures/` |
| 视频与预览图 | `assets/videos/`、`assets/posters/` |

在 `data.js` 的 `leaderboard` 数组中维护成绩，给每个版本一个唯一的 `id`。页面加载时，榜单、柱状图和 CSV 下载都使用该数组。新增模型如无图标，柱内会显示名称首字母。`models` 数组只用于有视频的展示模型。

总榜直接读取 `overall`。三个分榜优先读取评测输出的 `rendering`、`granularity` 和 `robustness`。原版 Rendering 成绩取自论文 Figure 1，LynnReal-Omni 2.0 取自[公开分项](https://huggingface.co/stdstu123/WorldDraft_Results/blob/main/results.json)。缺少分项时，图表按[评测协议](https://github.com/KevinHuge/WorldDraft/blob/main/eval/docs/metrics.md#10-aggregation)计算可用的分数。由总分和另两项反推的 Rendering 用 ≈ 标明，缺少必要数据的模型跳过相应分榜。

更新后运行 `python3 scripts/prepare_assets.py --csv-only`，即可同步供直接访问和禁用 JavaScript 时使用的 `assets/table1.csv`。

Logo 使用提供的透明 PNG 原图，通过 `styles.css` 的 `.logo-window` 隐藏上下多余留白，不修改图像文件；首页、导航栏和页脚分别自适应显示。

## 成绩提交与审核

榜单的 [Submit your results](https://github.com/KevinHuge/WorldDraft/issues/new?template=leaderboard.yml) 打开 `KevinHuge/WorldDraft` 的 GitHub 表单。首次发布时，先把 `.github/ISSUE_TEMPLATE/leaderboard.yml` 合入该仓库默认分支，再发布本站。

团队审核通过后手动更新 `data.js` 和 CSV。提交 Issue 不会自动修改榜单。

## 素材与口径

- 648 段模型视频 + 54 段 Draft，共 702 段。每个视频有独立 WebP poster。
- 展示前 5 秒，遵循 benchmark 的评测时间窗口；保留原始时间顺序和帧率，不裁剪画面、不改变宽高比、不插值。
- 浏览版统一为最大 832×480、H.264 / yuv420p、CRF 21、静音，并使用 faststart。模型原始文件未修改。
- 播放区仅按需加载当前 case / 条件，旧视频切换后释放。
- `scripts/media_manifest.json` 记录原始相对路径、输出路径、文件大小和输出 SHA256。
- BibTeX 作者信息以 `WorldDraft_arXiv.pdf` 为准。图示和 Table 1 来源于 `CVPR_27_WorldDraft`，Table 1 已核对 arXiv PDF。
- 图 3 仅保留上半部分的 benchmark workflow，并在图注中明确说明。

## 重建素材

`scripts/prepare_assets.py` 用于原始本地工作区，依赖 Pillow、FFmpeg 和 Poppler。它从 sibling benchmark 目录、`draft-to-video/results`、Appendix D 清单和论文源文件生成静态素材，已存在的视频不会重复编码。

```bash
python3 scripts/prepare_assets.py --workers 4
```

发布网站不需要这个脚本或原始工作区。直接发布本目录的 `index.html`、`styles.css`、`app.js`、`charts.js`、`data.js`、`personal2.jpg`、`logo.png`、`assets/` 和 `.nojekyll` 即可。所有页面素材路径均为相对路径，支持 `https://haroldchen19.github.io/WorldDraft-site/` 这样的子目录部署。

URL 支持保存当前视图，例如：

```text
?case=C05&cell=P1_AC&view=grid&model=minimax#exhibition
```
