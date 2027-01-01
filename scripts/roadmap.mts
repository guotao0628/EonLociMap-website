// Ranges use thousands of lines. Shared components count once per scope.
type Range = [number, number]
type Stage = { title: string, goal: string, size: Range, checks: string[] }
type Scope = [name: string, implementation: Range, tests: Range]
type Module = [name: string, size: Range]

const add = ([a, b]: Range, [c, d]: Range): Range => [a + c, b + d]

export function renderRoadmap(en: boolean): string {
  const t = (zh: string, english: string) => en ? english : zh
  const range = ([lo, hi]: Range) => t(`${lo / 10}–${hi / 10} 万行`, `${lo}–${hi}k lines`)
  const stages: Stage[] = [
    {
      title: t('二维地图稳定性', 'Reliable 2D maps'),
      goal: t('用真实数据验证绘制、拾取和故障恢复。', 'Test rendering, picking and recovery with real datasets.'),
      size: [25, 50],
      checks: [
        t('在 Windows 与 Web 上回放相同操作，覆盖百万点场景。对比绘制与拾取的 P95 耗时、内存峰值和长时间运行后的内存变化。', 'Replay the same actions on Windows and the web, including a million-point scene. Compare P95 draw and pick times, peak memory and memory growth over extended runs.'),
        t('模拟断网再连接，核对瓦片恢复与图层状态。分别验证全新安装、升级和回退。', 'Disconnect and reconnect to verify tile recovery and layer state. Test fresh installs, upgrades and rollback.')
      ]
    },
    {
      title: t('GPU 绘制与地图服务', 'GPU rendering and map services'),
      goal: t('引入空间索引，扩展投影和在线地图服务。', 'Add spatial indexing, projections and map services.'),
      size: [50, 80],
      checks: [
        t('评估 wgpu 和 WebGPU 绘制路径。与 CPU 对照要素位置和拾取结果，验证 GPU 不可用时仍能显示二维地图。', 'Evaluate wgpu and WebGPU. Compare positions and hits against CPU output and keep 2D maps usable when the GPU is unavailable.'),
        t('接入 WMS 和 WMTS，核对不同投影下的瓦片边界、请求取消和缓存失效行为。', 'Check WMS and WMTS tile alignment across projections, request cancellation and cache invalidation.')
      ]
    },
    {
      title: t('矢量编辑与时序数据', 'Vector editing and time series'),
      goal: t('支持矢量瓦片、中文标注、编辑与轨迹回放。', 'Add vector tiles, Chinese labels, editing and track playback.'),
      size: [70, 140],
      checks: [
        t('检查 MVT 瓦片接缝与标注避让。对同一要素执行吸附、编辑和撤销，核对坐标、属性与标识。', 'Inspect MVT tile seams and label collisions. Snap, edit and undo a feature, then verify coordinates, attributes and identity.'),
        t('用 EonLociDB Maps 数据核对时间过滤和轨迹回放，确保两端选中相同的要素。', 'Use EonLociDB Maps data to compare time filters and playback. Verify both platforms select the same features.')
      ]
    },
    {
      title: t('三维地球与地形', 'Globe and terrain'),
      goal: t('平面、倾斜与地球视图共享图层和选择。', 'Keep layers and selection across flat, tilted and globe views.'),
      size: [100, 170],
      checks: [
        t('M11 · 选中站点 3 并隐藏步道。视图往返切换 20 次，锚点偏差目标不超过 1 个逻辑像素，选择、样式与可见性保持不变。', 'M11 · Select stop 3 and hide the trail. After 20 round trips, target at most one logical pixel of drift and preserve selection, styles and visibility.'),
        t('M12 · 叠加 XYZ 影像与 Terrain-RGB、quantized-mesh 地形，在不同缩放级别检查接缝与对齐。', 'M12 · Overlay XYZ imagery on Terrain-RGB and quantized-mesh terrain. Inspect seams and alignment at different zoom levels.')
      ]
    },
    {
      title: t('三维模型与精细渲染', '3D models and detailed rendering'),
      goal: t('按需加载模型，显示建筑体块与三维标注。', 'Stream models, extrude buildings and place 3D labels.'),
      size: [120, 220],
      checks: [
        t('M13 · 加载 glTF/GLB 模型和 3D Tiles 1.0/1.1 数据，覆盖 b3dm、i3dm、pnts 和 glb。按屏幕空间误差切换细节层级，检查资源释放。', 'M13 · Load glTF/GLB and 3D Tiles 1.0/1.1, including b3dm, i3dm, pnts and glb. Check resource release as screen-space error changes the level of detail.'),
        t('M14 · 将 MVT 和 GeoJSON 建筑轮廓拉伸为体块，核对二维与三维的要素标识、样式和标注。', 'M14 · Extrude MVT and GeoJSON footprints. Compare feature IDs, styling and labels across 2D and 3D.')
      ]
    },
    {
      title: t('原生移动端与跨平台验收', 'Native mobile and cross-platform testing'),
      goal: t('提供 Swift 和 Kotlin 接口，在 iOS 与 Android 真机验证。', 'Test Swift and Kotlin APIs on iOS and Android devices.'),
      size: [120, 250],
      checks: [
        t('M15 · 在中端设备以 720p 连续运行 30 分钟，帧间隔 P95 目标不超过 33 ms。测试触控与前后台恢复，记录温升和内存。', 'M15 · Target a P95 frame interval of 33 ms or less over 30 minutes at 720p on midrange devices. Verify touch and resume, and record temperature and memory.'),
        t('各平台使用同一组数据。三维不可用时说明原因并保留二维图层和选择。纯二维应用无需下载地形和模型。', 'Use one dataset across platforms. If 3D is unavailable, report why and retain 2D layers and selection. Skip terrain and model downloads in 2D-only apps.')
      ]
    }
  ]
  const scopes: Scope[] = [
    [t('现有二维功能的生产部署', 'Current 2D features in production'), [15, 30], [10, 20]],
    [t('通用二维 GIS', 'General-purpose 2D GIS'), [45, 90], [25, 50]],
    [t('Windows 与 Web 二三维一体化', 'Combined 2D and 3D on Windows and the web'), [70, 140], [35, 80]],
    [t('二三维全平台，含 iOS 与 Android', 'All 2D and 3D platforms, including iOS and Android'), [80, 160], [40, 90]]
  ]
  const modules: Module[] = [
    [t('坐标、投影与数学计算', 'Coordinates, projections and math'), [5, 10]],
    [t('几何运算与空间索引', 'Geometry and spatial indexing'), [5, 10]],
    [t('二维 CPU 与 GPU 绘制', '2D CPU and GPU rendering'), [8, 16]],
    [t('图层、样式、符号与中文标注', 'Layers, styles, symbols and Chinese labels'), [7, 14]],
    [t('地图服务、数据格式与缓存', 'Services, formats and caching'), [7, 14]],
    [t('拾取、编辑与量测', 'Picking, editing and measurement'), [6, 12]],
    [t('地球、相机与场景', 'Globe, camera and scene'), [8, 16]],
    [t('地形、影像与细节层级', 'Terrain, imagery and levels of detail'), [7, 14]],
    [t('3D Tiles、glTF 与建筑', '3D Tiles, glTF and buildings'), [8, 16]],
    [t('时序数据、轨迹与数据库互操作', 'Time series, tracks and database interoperability'), [5, 10]],
    [t('Windows、WASM 与 TypeScript 接口', 'Windows, WASM and TypeScript APIs'), [6, 12]],
    [t('原生 iOS 与 Android 接口', 'Native iOS and Android APIs'), [5, 10]],
    [t('资源管理、诊断与故障恢复', 'Resource management, diagnostics and recovery'), [3, 6]]
  ]
  const [, core, tests] = scopes[scopes.length - 1]
  const total = add(core, tests)
  const sum = modules.reduce<Range>((size, [, next]) => add(size, next), [0, 0])
  if (String(sum) !== String(core) || String(stages.at(-1)?.size) !== String(total))
    throw Error('Inconsistent roadmap totals')
  const columns = [t('部署范围', 'Deployment'), t('功能实现', 'Implementation'), t('测试', 'Tests'), t('合计', 'Total')]
  return `
<section id="plan" class="plan">
  <h2>${t('六阶段开发规划', 'Six development stages')}</h2>
  <p>${t('展开各阶段查看验收目标。区间表示累计代码量估算，包含测试。各阶段共用代码，不能相加。', 'Expand each stage for acceptance targets. Each range estimates the cumulative lines of code including tests. Stages share code, so the ranges overlap.')}</p>
  <div class="plan-list">${stages.map(({ title, goal, size: [lo, hi], checks }, i) => `
    <details class="plan-stage">
      <summary>
        <span class="plan-number">${String(i + 1).padStart(2, '0')}</span>
        <span class="plan-goal"><strong>${title}</strong><span>${goal}</span></span>
        <span class="plan-range">${range([lo, hi])}<span aria-hidden="true" style="--start:${100 * lo / total[1]}%;--end:${100 * hi / total[1]}%"></span></span>
      </summary>
      <div class="plan-checks">
        <strong>${t('验收目标', 'Acceptance targets')}</strong>
        <ul>${checks.map(item => `<li>${item}</li>`).join('')}</ul>
      </div>
    </details>`).join('')}
  </div>
</section>
<section id="estimates" class="plan">
  <h2>${t('代码量估算', 'Code size estimates')}</h2>
  <p>${t('按部署范围选择一行。估算假设各端共享 Rust 核心，Web 使用 WASM 和 TypeScript，并复用现有图形、几何和解码库。', 'Read one row for your deployment. Estimates assume a shared Rust core, WASM and TypeScript on the web, and existing graphics, geometry and decoding libraries.')}</p>
  <table class="plan-scopes">
    <thead><tr>${columns.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${scopes.map(([name, impl, test]) => `
      <tr><th scope="row">${name}</th>${[impl, test, add(impl, test)].map((size, i) =>
        `<td><span aria-hidden="true">${columns[i + 1]}</span>${range(size)}</td>`).join('')}</tr>`).join('')}
    </tbody>
  </table>
  <p>${t('桌面和 Web 的估算下限按基础三维场景计算。第五阶段还包含模型调度、建筑拉伸和三维标注。', 'The lower bound for desktop and web assumes basic 3D. Stage 5 also covers model streaming, building extrusion and 3D labels.')}</p>
  <aside class="plan-example">
    <strong>${t('全平台估算示例', 'All-platform example')}</strong>
    <b>${t('18 万行', '180k lines')}</b>
    <span>${t('12 万行功能实现 ＋ 6 万行测试', '120k implementation lines + 60k test lines')}</span>
    <p>${t('代码量用于估算工作规模。能否用于生产取决于真实业务数据下的正确性、性能、长期稳定性和故障恢复测试。', 'Line counts help estimate engineering effort. Production readiness depends on correctness, performance, endurance and recovery tests with real workloads.')}</p>
  </aside>
  <details class="plan-breakdown">
    <summary>${t('查看 13 个模块的实现估算', 'Implementation estimates for 13 modules')}</summary>
    <table>
      <thead><tr><th scope="col">${t('全平台模块', 'All-platform modules')}</th><th scope="col">${t('实现代码量', 'Implementation')}</th></tr></thead>
      <tbody>${modules.map(([name, size]) => `<tr class="plan-module"><th scope="row">${name}</th><td>${range(size)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">${t('合计，不含测试', 'Total excluding tests')}</th><td>${range(sum)}</td></tr></tfoot>
    </table>
  </details>
  <h3>${t('v0.1.3 源码实测', 'Measured size at v0.1.3')}</h3>
  <p>${t('按上述口径统计，功能实现 3,415 行，测试 2,563 行，合计 5,978 行。另有示例与基准辅助代码 267 行，手写代码共 6,245 行。', 'The same scope covers 3,415 implementation lines and 2,563 test lines, or 5,978 lines in total. Another 267 lines of examples and benchmark helpers bring the handwritten total to 6,245.')}</p>
  <p><a href="https://github.com/guotao0628/EonLociMap/tree/v0.1.3">${t('查看 v0.1.3 源码', 'Browse v0.1.3 source')}</a> · ${t('统计 Rust、TypeScript 和 JavaScript，排除空行、独立注释行、生成代码、第三方依赖与官网代码。', 'Counts include Rust, TypeScript and JavaScript. Blank lines, comment-only lines, generated code, dependencies and website code are excluded.')}</p>
</section>`
}
