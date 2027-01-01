<img src="src/mark.svg" width="58" alt="EonLociMap">

# EonLociMap website · 官网

[中文](https://guotao0628.github.io/EonLociMap-website/) · [English](https://guotao0628.github.io/EonLociMap-website/en/) · [Engine](https://github.com/guotao0628/EonLociMap) · [Apache-2.0](LICENSE)

EonLociMap 定位为面向桌面、Web 和移动端的开源二三维一体化前端底层库。当前仅提供 Windows 与 Web 二维地图。查看[六阶段开发规划](docs/roadmap.html#plan)、[代码量估算与统计口径](docs/roadmap.html#estimates)及 [Roadmap in English](docs/roadmap-en.html#plan)。

双击 docs/offline.html 即可离线体验内嵌地图。在线首页从 docs/map-runtime.js 按需加载地图。模拟街区不对应实际道路。

[编号瓦片示例](https://guotao0628.github.io/EonLociMap-website/#xyz)按需加载随包提供的 4 张 PNG。第 1 级水平重复，拖动时查看请求次数和缓存估算。离线运行时请保留 docs/tiles 目录。
## v0.1.3 · 二维正式版

本版沿用 v0.1.2 的 Windows 参数和 Web 类型声明。官网包含同版本 SDK、下载包、万点导入、绘制与稳定性结果及 [v0.1.2 回退入口](https://github.com/guotao0628/EonLociMap/releases/tag/v0.1.2)。在观测页聚焦画布后按方向键平移，按 Home 定位本页站点。

The 2D release keeps the existing CLI and SDK interfaces. The site includes the matching SDK, downloads, point picking benchmarks and a link to the previous release. Focus the observations canvas and press Home to fit the stations.

[EonLociDB Maps 观测页](https://guotao0628.github.io/EonLociMap-website/#maps) 使用包内合成样例。加载时明确指定 SRID 4326，显示版本、页内条数和部分结果提示。实际 CLI 导出联调见[回归报告](https://guotao0628.github.io/EonLociMap-website/bench.html)。

The Maps example uses an embedded synthetic page. It displays the version and record count and flags partial results. The regression report lists database CLI checks separately.

The numbered XYZ example uses the four local zoom 1 tiles in the Web SDK. Unmount the map and mount it again to reinitialize the same canvas. Observe the request count and decoded pixel estimate while panning.

## 构建和检查 · Build and check

从 [v0.1.3](https://github.com/guotao0628/EonLociMap/releases/tag/v0.1.3) 下载 Web SDK，核对 SHA256SUMS.txt 并解压。使用 Node.js 22 或更高版本和 TypeScript 7.0.2，在本仓库根目录执行下列命令。参数指向包含 map.js、map.d.ts、eonloci_wasm.wasm、maps.geojson、dateline.geojson、river.geojson 和 tiles/ 的解压目录。

Extract the verified Web SDK from the linked release. Run from this repository with Node.js 22+ and pass the directory containing map.js, the WASM file and all three sample GeoJSON files.

[宿主示例](src/host.ts)按解压包中的 map.d.ts 编译。[路线图](scripts/roadmap.mts)在构建时生成中英文静态内容。两者均使用 TypeScript 严格模式。构建时在本目录安装下方编译器，或设置 TSC 为本机编译器可执行文件的路径。网站运行时无需编译工具。

The host demo compiles against the published declarations in strict mode. Use the local compiler below or set TSC to the compiler executable. The built site needs no build tools.

```sh
npm install --no-save --no-package-lock --ignore-scripts typescript@7.0.2
node build.mjs ./web-sdk
node scripts/check.mjs
node scripts/browser.cjs
node scripts/family.cjs
```

首页交互、导航、搜索过滤和地图宿主均使用 TypeScript 严格模式编译。构建时生成在线地图脚本和独立离线示例。浏览器测试需要 Playwright 和 Edge。提交 src、scripts 及生成的 docs 文件，GitHub Pages 从 main 分支的 /docs 发布。离线示例可单独保存，子页面和示例数据需保留目录结构。

The build checks the WASM hash against src/metrics.json. For a new release, extract the matching Windows and Web packages on Windows x64, run the benchmark below, update versioned copy and rebuild. Browser tests require Playwright and Edge. Pages serves the committed docs directory.

```sh
node scripts/bench.mjs ./web-sdk ./windows-x64
```

[示例中心](https://guotao0628.github.io/EonLociMap-website/examples.html) · [API](https://guotao0628.github.io/EonLociMap-website/api.html) · [性能报告](https://guotao0628.github.io/EonLociMap-website/bench.html)

## 产品导航 · Product navigation

官网 v0.2.0 独立于地图 SDK 的版本。页头四格按钮可切换产品，按 Esc 关闭。中英文入口保留各站的语言路径。官网维护者为郭涛（guotao3s@163.com）。

[GeoAgentNEXT](https://guotao0628.github.io/GeoAgentNEXT/) · [EonLociDB](https://guotao0628.github.io/EonLociDB-website/) · [GeoAgentBuddy](https://guotao0628.github.io/GeoAgent-Studio/)

The website and SDK have separate versions. Use the grid next to EonLociMap to switch products. The menu and footer use the local snapshot in src/family. No remote brand assets are required. To compare with a local GeoAgentNEXT checkout, run `node scripts/compare-brand.mjs /path/to/GeoAgentNEXT/brand`. The comparison is optional for standalone builds.

## 下载与链接检查 · Download checks

发布前将原始 ZIP 和 SHA256SUMS.txt 保存在 docs/downloads/v{version}/。保留原有文件名、字节和换行格式。首页优先使用站内文件，GitHub Releases 提供相同版本的备用下载。

Run node scripts/check.mjs to verify the sitemap, links, embedded SDK, sample and ZIP checksums. Run node scripts/links.cjs with Playwright and Edge to test the external pages and actual downloads. Pass the deployed site URL with a trailing slash to repeat the browser test after publishing.

## GeoJSON 图层 · Layer validation

[六类几何与长 ID](https://guotao0628.github.io/EonLociMap-website/?demo=six#map) · [Regression script](https://github.com/guotao0628/EonLociMap/blob/v0.1.3/web/geojson.mjs)

The sample is embedded for offline use. Browser checks exercise failed imports and retention of the previous layer. The seven-feature run uses the current release. The 10,000-point dataset below remains a historical comparison of alpha.1 and alpha.2.

## 历史对比 · 10,000-point benchmark (alpha.1 → alpha.2)

[复现方法 · Method](https://github.com/guotao0628/EonLociMap/blob/680aa1dcbbc82195ef968a084427c956ac236b40/BENCHMARK.md)

按相同方法做两组测试，每组两版各 5 轮，交替运行并在第二组对调首轮顺序。保留全部样本，合并计算分位数和峰值，按版本写入 src/points.json。构建时会核对每端的样本数、分位数、峰值、输入数据、输出图像和 SDK 校验值。

Run two batches of five trials per version, alternating the order and reversing the starting version for the second batch. Pool all samples by version in src/points.json and recompute nearest-rank percentiles and maximum memory. The build verifies the samples, summaries and checksums.

The extra timing comparison is reported separately in wasmLoadOnlyMs. Alternate 50 trials per version with the same input and command, instantiate a fresh WASM instance from the compiled module for each trial, and measure just the add command.

构建英文静态首页需 Playwright 和 Edge。可用 BROWSER_CHANNEL 指定浏览器。在线版按视口加载地图。下载 offline.html 可离线运行内嵌示例，外部图块需另存。
