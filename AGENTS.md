# 本站内容维护规则

- 随笔、文章及其他面向访客的新增或实质更新内容，应同时提供中文和英文版本，保持信息、事实和表达意图一致。
- 使用 Hugo 的对应语言文件维护译文，例如随笔放在同一目录下的 `index.zh.md` 和 `index.en.md`；保留一致的文章标识、发布日期和必要的内容属性。
- 构建时检查中英文页面、列表及语言切换；发布时同步包含两个语言版本。不要用未经翻译的中文内容冒充英文版本。
- 文章中的示意图、流程图和数据图优先用内联 SVG 直接写在对应语言的 Markdown 中，由 HTML 渲染；不要为可绘制的图表生成独立图片文件。SVG 使用 `class="ev-svg"` 并在图内以 `svg.ev-svg` 作用域定义样式，颜色继承站点主题变量并适配深色模式，避免 `:root` 选择器污染整页。文字、标题和无障碍标签跟随语言文件翻译，中英文图示保持一致；照片、扫描件等真实影像仍使用图片文件。
- 随笔不加副标题：`note: true` 的随笔页面不显示标题下方的副标题，`description` 只作为页面元描述使用；新增、修改或翻译随笔时都不得添加副标题。栏目页需要关闭副标题时，在 front matter 写 `subtitle: false`。

- 旅行照片的文件名统一采用 `拍摄日期-城市-景色.jpg` 格式；同日同城同景可在景色后附原图编号以避免重名。日期以原始拍摄时间为准，不用导出或修改时间；景色名称以可确认的画面内容为准。保留原图，发布网页副本前检查方向、尺寸与公开元数据。
- 旅行照片的网页副本统一为 JPEG q85、渐进式、4:2:0 采样，清除 EXIF、GPS、XMP、ICC 等元数据，最长边 2400 像素以内。`liquid-preview/data/photo_privacy.json` 列出的人像保护照片保持 q82，不得重编码：`liquid-preview/scripts/check-photo-privacy.mjs` 会校验其 sha256。
- 相册网格读取 `static/img/travel-thumbs/` 下的缩略图（最长边 640、q80、渐进式、无元数据），点开大图才用 `img/travel/` 的原图。新增或替换旅行照片后必须运行 `node liquid-preview/scripts/build-travel-thumbnails.mjs`（`--check` 核对覆盖率，`--force` 重新生成），否则新照片会回退到原图，相册加载明显变慢。缩略图与原图一并同步到仓库根的 `img/travel-thumbs/`。
- 新增旅行地点时，必须同时在 `liquid-preview/data/travel.yaml` 添加地点，并在 `liquid-preview/static/data/travel-map/visited-areas.geojson` 添加匹配的行政区面要素；`properties.id` 必须与地点 `id` 完全一致，`properties.source` 记录边界来源。只添加可点击图钉不算完成。边界暂时无法可靠获取时，先报告缺口，不得按完成状态发布。构建后核对中英文旅行地图都含该地点及对应填色区域，并同步生成的发布文件。
- 旅行照片按“是否同一次旅程”划分 `trips`：能明显判断不是同一趟的（间隔数月或跨年、明显属于不同行程）就拆成多段，并在数据里写明判断依据；不能确定时保持现状并报告。地点未配置 `trips` 时页面会把最早与最晚照片月份兜底成一段行程，因此给已有城市补入明显不属于原行程的照片时要一并补 `trips`，不能只加照片。
- 每项任务完成并检查后，将本任务改动提交并推送到远程仓库；只纳入本任务相关文件，保留其他未提交改动。若相关文件含任务开始前已有改动，提交时先区分，避免一并带入。
- 新功能推送上线后，必须在真实浏览器打开线上中英文页面并操作核心流程，确认页面和功能实际可用；不能只凭本地文件、构建结果或 HTTP 返回判断成功。若线上仍是旧版本或功能异常，继续查到生效或定位问题后再报告。

## 给现有城市的旅行照片墙补照片

1. 核对本次选中的照片、所属城市和场景。在 `liquid-preview/data/travel.yaml` 的 `visits` 中找到城市 `id`，检查相册与照片是否已有。景点或校园归入所属城市，优先复用已有双语相册名。新增城市按 [新增旅行地点 SOP](liquid-preview/docs/travel-destination-sop.zh.md) 同步处理地图边界。
2. 保留原图，用 EXIF `DateTimeOriginal` 或可核实的原始拍摄记录确定日期。将网页副本转正，按 `拍摄日期-城市-景色[_原图编号].jpg` 命名，日期用 `YYYYMMDD`，仅确认到月时用 `YYYYMM`。最长边通常控制在 2400 像素以内，编码为 q85 渐进式 4:2:0，清除 EXIF、GPS、XMP、ICC 等公开副本不需要的元数据，逐张查看方向、清晰度及画面内的个人信息。需要限制公开的人像按 [人像照片保护流程](liquid-preview/docs/photo-privacy.zh.md) 处理。
3. 将 JPG 放入 `liquid-preview/static/img/travel/<城市 id>/`。在该城市的 `photos` 中逐张填写 `src`（`/img/travel/<城市 id>/文件名.jpg`）、`date`（`"YYYY-MM-DD"` 或 `"YYYY-MM"`）、`caption` 和 `captionZh`。按地点分组的相册同时填写 `album` 和 `albumZh`，保持同一相册的拼写完全一致。城市若配置了 `trips`，核对照片在对应旅程筛选中可见；若新照片明显不属于已有旅程，按上面的规则拆出新的 `trips` 段。随后运行 `node liquid-preview/scripts/build-travel-thumbnails.mjs` 生成对应缩略图，并用 `--check` 确认无遗漏。
4. 从 `git archive HEAD` 建立临时构建目录，仅叠加本任务的源文件、照片和缩略图。用 Hugo Extended 执行 `hugo --source <临时源码目录>/liquid-preview --destination <临时输出目录> --minify`。核对中英文页面内的城市、相册、图片路径、计数和说明。将生成的 `travel/index.html`、`zh/travel/index.html`、对应的 `img/travel/<城市 id>/` 照片和 `img/travel-thumbs/` 缩略图同步到仓库根目录，核对发布文件与源码静态目录中的副本一致。
5. 检查差异后只提交本次源数据、网页副本和对应发布文件，保留工作区原有改动，再通过 SSH 推送。等 GitHub Pages 部署完成后，用真实浏览器分别访问线上 `/zh/travel/` 和 `/travel/`，进入城市、选择相册，核对新增张数、缩略图、双语说明和拍摄日期，确认网格加载的是 `img/travel-thumbs/` 而非原图，并打开、关闭大图和检查语言切换。遇到旧页面时核对部署提交及缓存，刷新后复查正式入口。
