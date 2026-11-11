# WorldDraft project page

白底 / 紫色 / Georgia 的静态项目页，不需要 npm 或构建步骤，可部署到 GitHub Pages。

## 本地预览

在本目录运行：

```bash
python3 -m http.server 8765
```

打开 <http://localhost:8765>。也可直接打开 `index.html` 浏览；本地 HTTP 服务对视频播放、拖动和剪贴板兼容性更好。

## 页面内容

- 简洁的项目标题和资源入口；首页不显示作者与单位列表。
- Figure 1 的性能概览、Figure 2 的数据设计，以及 Figure 3 的 benchmark 上半部分。
- A01、B05、C05、D06、E03、F03 六个 case，每个包含全部 12 个模型及完整 3×3 条件。
- “All 12 models”：同一条件下比较输入 Draft 和全部模型。
- “Full 3×3”：为任意模型显示九组 Draft / Render 配对。
- 统一播放、暂停、重新开始、时间拖动；原生单视频控制与放大。
- Table 1 可切换指标组、按列排序和下载 CSV；默认按 Overall 排序。
- 不包含 Primer 结果。

## 常用编辑位置

| 内容 | 文件 |
| --- | --- |
| 标题、Paper / Code / Dataset 链接、页脚、BibTeX | `index.html` |
| 紫色、字号、间距、响应式布局 | `styles.css` |
| 播放、切换、排序等行为 | `app.js` |
| case 信息、原始 target prompt、模型名称、Table 1 数值 | `data.js` |
| 可下载的 Table 1 | `assets/table1.csv` |
| 网页图标与分享预览图 | `personal2.jpg` |
| 首页、导航栏和页脚的 logo | `logo.png` |
| 论文图示 | `assets/figures/` |
| 视频与预览图 | `assets/videos/`、`assets/posters/` |

`data.js` 中表格和 `assets/table1.csv` 需要同步更新。也可修改论文源文件后运行生成脚本重建二者。

Logo 使用提供的透明 PNG 原图，通过 `styles.css` 的 `.logo-window` 隐藏上下多余留白，不修改图像文件；首页、导航栏和页脚分别自适应显示。

目前保留用户指定的 Code 和 Dataset 地址；创建页面时公开访问分别返回 404 和 401，待公开或更换后可直接修改 `index.html` 的链接。网站不存放论文 PDF。Paper 使用 `href="#"` 占位：找到 `id="paper-link"`，将 `#` 替换为实际 arXiv 地址即可。BibTeX 未填写未知 arXiv 编号。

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

发布网站不需要这个脚本或原始工作区。直接发布本目录的 `index.html`、`styles.css`、`app.js`、`data.js`、`personal2.jpg`、`logo.png`、`assets/` 和 `.nojekyll` 即可。所有页面素材路径均为相对路径，支持 `https://haroldchen19.github.io/WorldDraft-site/` 这样的子目录部署。

URL 支持保存当前视图，例如：

```text
?case=C05&cell=P1_AC&view=grid&model=minimax#exhibition
```
