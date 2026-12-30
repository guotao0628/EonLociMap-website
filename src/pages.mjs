import {family,alternates,base} from './family.mjs'
import {readFileSync as read} from 'node:fs'
export const routes=[
 ['product','产品','Product'],['scenarios','应用场景','Use cases'],['examples','示例','Examples'],['guide','快速开始','Start'],['api','API','API'],['bench','性能','Benchmarks'],['community','社区','Community'],['roadmap','版本','Releases']]
export const repo='https://github.com/guotao0628/EonLociMap'
export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function shell(id,en,mark){
 const t=(zh,eng)=>en?eng:zh
 const home='index.html'+(en?'?lang=en':'')
 const link=(key)=>key+(en?'-en':'')+'.html'
 const group=family(en,mark,id)
 const header=`<a class="skip" data-en="Skip to content" href="#content">${t('跳至正文','Skip to content')}</a><header><div class="identity"><a class="brand" href="${home}"><img width="38" height="38" alt="" src="data:image/svg+xml;base64,${mark}">EonLociMap</a>${group.menu}</div>
 <nav class="menu" id="menu">${routes.map(([key,z,e])=>`<a href="${link(key)}" data-page="${key}" data-en="${e}" ${id===key?'aria-current="page"':''}>${t(z,e)}</a>`).join('')}<a class="mobile-download" href="${home}#download" data-en="Download">${t("下载","Download")} ↓</a></nav>
 <div class="end"><a class="primary" href="${home}#download" data-en="Download">${t('下载','Download')}</a>
 ${id?'<a id="lang" href="'+id+(en?'':'-en')+'.html">'+t('EN','中文')+'</a>':'<button id="lang">EN</button>'}
 <button id="theme" aria-label="切换主题 / Toggle theme">◐</button>
 <button id="toggle" aria-label="导航 / Menu" aria-expanded="false" aria-controls="menu">☰</button></div></header>`
 const footer=`${group.related}
 <footer><span>© 2026 EonLociMap contributors</span><a href="${repo}">GitHub ↗</a><a href="${repo}-website" data-en="Website source">${t('官网源码','Website source')}</a><a href="LICENSE.txt">Apache-2.0</a><a href="THIRD_PARTY.txt" data-en="Third-party notices">${t('第三方声明','Third-party notices')}</a>${group.credit}</footer>
 <script>NAVIGATION_SCRIPT</script>`
 return {header,footer,home,link,t}
}
const methods=[
 ['createMap(canvas, bytes, options?)','传入 canvas 和 WASM 字节，异步返回独立地图实例。画布需要明确宽高。','Pass a canvas and WASM bytes. Resolves to an isolated map instance. Give the canvas explicit dimensions.'],
 ['reset()','恢复初始中心与缩放，保留图层。','Restore the initial camera without removing layers.'],
 ['zoom(delta, x?, y?)','按增量缩放至 1–19。锚点相对画布中心，默认 (0,0)。','Zoom by a delta within 1–19. Anchor offsets are relative to the center, default (0,0).'],
 ['setRoute(visible)','同时切换示例步道与站点。','Toggle the route and stops demo layers together.'],
 ['addGeoJSON(name, data, style?)','传入对象或 JSON 字符串。名称不可为空或重复。退化线、自交环及越界或相接的洞会导致整批拒绝，已有图层不变。','Add an object or JSON string under a unique, nonempty name. Collapsed lines, self-intersections and outside or touching holes reject the entire batch without changing existing layers.'],
 ['addMaps(name, text, srid, style?)','读取 EonLociDB Maps 原始 GeoJSON 文本。srid 须为 4326。返回包含 version_id、truncated、count 和 srid 的 MapsInfo。校验失败不改变已有图层。','Load the original GeoJSON text of an EonLociDB Maps page. Pass 4326 for srid. Returns MapsInfo with version_id, truncated, count and srid. Errors leave existing layers unchanged.'],
 ['mapsInfo(name)','查询已导入的观测页信息。普通 GeoJSON 图层返回 null，名称不存在时抛出错误。count 仅为本页条数。','Read metadata for the imported page. Plain GeoJSON layers return null. Unknown names throw. Count covers only the imported page.'],
 ['listLayers()','按从底到顶的顺序返回 name、visible 和 count。','Return name, visible and feature count (count) from bottom to top.'],
 ['setVisible(name, visible)','显示或隐藏图层。隐藏后不参与拾取。','Show or hide a layer. Hidden features cannot be picked.'],
 ['setStyle(name, style)','更新指定的颜色、线宽或点半径。','Patch the specified colors, line width or point radius.'],
 ['moveLayer(name, index)','改变图层顺序，索引 0 为底层，最大值为图层数减一。','Reorder a layer from index 0 at the bottom to layer count minus one.'],
 ['removeLayer(name)','移除指定图层。','Remove a named layer.'],
 ['fitLayer(name)','调整视图以覆盖图层。空图层或零尺寸视口会报错。','Frame a layer. Empty layers or zero-size viewports throw.'],
 ['setBlank(value)','切换纯色背景，保留矢量图层。','Switch to a plain background while keeping vector layers.'],
 ['pick(x, y)','以画布左上角为原点，传入 CSS 像素。返回最上方命中要素或 null。','Use CSS pixels from the canvas top left. Returns the topmost hit or null.'],
 ['setXYZ(template | null)','切换瓦片模板或移除图源。保留镜头和矢量图层，丢弃旧图源结果。','Switch the XYZ template or pass null to remove it. Preserve the view and vectors and discard old responses.'],
 ['refreshXYZ()','清空当前实例瓦片缓存。setBlank(true) 暂停时不会发请求，setBlank(false) 恢复后按视口加载。浏览器 HTTP 缓存仍然有效。','Clear this map’s tile cache. Requests stay paused after setBlank(true) until setBlank(false) resumes loading. Browser HTTP caching still applies.'],
 ['tileStats()','获取当前图源的请求、重试、取消与淘汰次数，以及排队、活动、失败、缓存数量和估算字节。','Read request, retry, cancellation and eviction counters along with queued, active, failed and cached tiles and estimated bytes.'],
 ['resize()','在下一帧读取画布尺寸。多次通知会合并。零宽高时暂停绘制，恢复后自动刷新。','Read layout on the next frame. Repeated calls coalesce. A zero-size canvas pauses drawing until it becomes visible.'],
 ['destroy()','释放监听器、请求与缓存，恢复画布属性。可以重复销毁，其他方法在销毁后抛出错误。','Release listeners, requests and caches and restore canvas attributes. Safe to repeat. Other calls throw after teardown.']
]
export function page(id,en,mark,version,metrics){
 const {t,header,footer,home,link}=shell(id,en,mark)
 const source=repo+'/blob/v'+version
 const btn=(href,text)=>'<a class="btn" href="'+href+'">'+text+' →</a>'
 const tile=(k,h,p,a='')=>'<article class="tile"><small>'+k+'</small><h3>'+h+'</h3><p>'+p+'</p>'+a+'</article>'
 const grid=(...cards)=>'<div class="tiles">'+cards.join('')+'</div>'
 const section=(h,p,more='')=>'<section><h2>'+h+'</h2><p>'+p+'</p>'+more+'</section>'
 const pre=s=>'<pre tabindex="0"><code>'+esc(s)+'</code></pre>'
 const note=s=>'<p class="note">'+s+'</p>'
 const demo=(key)=>btn(home+(en?'&':'?')+'demo='+key+'#map',t('打开示例','Run example'))
 const lang=en?'en':'zh-CN'
 let title,intro,body
 if(id==='product'){
 title=t('二三维一体化前端底层库','A unified mapping library for 2D and 3D')
 intro=t('面向桌面、Web 和移动应用。开发者负责业务界面，地图库负责数据、图层、绘制和交互。当前提供 Windows 和 Web 二维正式版。','EonLociMap aims to handle data, layers, rendering and interaction for desktop, web and mobile apps. Stable 2D is available for Windows x64 and the web.')
 body=grid(tile('01 / WINDOWS',t('离线查看','Offline inspection'),t('解压便携包，打开内置街区或传入自己的文件。按 1–3 切换图层，在标题栏查看属性。','Unpack the portable app. Open a file or try the district demo. Toggle layers with 1–3 and read attributes in the title bar.'),btn(link('guide')+'#windows','Windows x64')),
 tile('02 / WEB',t('嵌入网页','Embed a map'),t('在页面中载入 WebAssembly，通过 JavaScript 管理图层、设置样式、监听点击。SDK 附带 TypeScript 声明。','Load WebAssembly, manage layers, style features and handle clicks from JavaScript. TypeScript declarations are included.'),btn(link('api'),'Web SDK')),
 tile('03 / DATA',t('数据留在本地','Local data'),t('官网示例和本地文件在浏览器中处理。仅当开发者自行配置 XYZ 服务时，SDK 才会请求外部瓦片。','The demo and your files are processed in the browser. The SDK requests external tiles only if you configure an XYZ service.'),demo('river')))
 +section(t('适用边界','Scope'),t('当前采用 CPU 绘制和 Web 墨卡托视图，面向小型 WGS84 数据。支持点、线、带孔面和多部件几何。暂不支持空几何、GeometryCollection、三维场景或数据编辑。','CPU rendering and Web Mercator views target small WGS84 datasets. Points, lines, polygons with holes and multipart geometries are supported. Null geometries, GeometryCollection, 3D and editing are unavailable.'),btn(link('bench'),t('查看实测数据','See measurements')))
 +section(t('一份地图，三种视图 · 规划','One map, three views · Planned'),t('在平面地图上选中一栋楼，倾斜查看建筑高度，再切到三维地球查看周边地形。三种视图将共享数据源、图层顺序、样式和选中对象。','Select a building on the flat map, tilt to inspect its height, then switch to the globe to see nearby terrain. All views will share sources, layer order, styles and selection.'),
 grid(tile('DESKTOP',t('桌面端','Desktop'),t('从 Windows 可嵌入视图起步，验证多窗口、离线数据和图形设备恢复。','Start with an embeddable Windows view. Test multiple windows, offline data and graphics recovery.')),
 tile('WEB',t('Web 端','Web'),t('WebGPU 优先、WebGL2 回退，沿用 WASM 与 TypeScript 接口，无 GPU 时回退二维。','WebGPU first with WebGL2 fallback, keeping the WASM and TypeScript API and 2D fallback.')),
 tile('MOBILE',t('移动端','Mobile'),t('计划提供 iOS Swift 和 Android Kotlin 绑定，验证触控、前后台切换与内存压力。','Plan Swift bindings for iOS and Kotlin bindings for Android. Test gestures, app resume and memory pressure.')))
 +note(t('当前下载包不包含三维渲染或原生移动 SDK。','Current downloads exclude 3D rendering and native mobile SDKs.'))+btn(link('roadmap'),t('查看三维规划','Explore the 3D roadmap')))
 }
 if(id==='scenarios'){
 title=t('从一个地图问题开始','Start with a map question')
 intro=t('以下练习使用合成数据。每个练习都给出操作和预期结果，方便教学、数据核对和应用原型验证。','Each exercise uses synthetic data and includes a verifiable result for teaching, inspection or prototyping.')
 body=section(t('01　巡查站点与步道重叠时，点中了谁？','01　Which feature did you select?'),t('点击 3 号站，再将步道置顶并点击原位置。结果从观景桥变成滨河步道。关闭步道和站点，原位置仍能选中公园。','Click station 3, then bring the trail to the front and click again. Lookout bridge changes to River trail. Hide the trail and stops to inspect the park.'),demo('river'))
 +section(t('02　公园中的水域是否属于地块？','02　Is the pond inside the parcel?'),t('打开带孔面示例。点击绿地可查看地块属性，点击中心留白不会选中外层多边形。可据此检查导出的内环。','Open the polygon example. Click the green area to read the parcel attributes. Clicking the central opening should miss the polygon. Use this check for exported inner rings.'),demo('hole'))
 +section(t('03　跨越 180° 的航线为什么很短？','03　Why is the route across 180° short?'),t('从东经 179° 到西经 179° 只跨两个经度。自动定位后，视图中心应在日期变更线附近，两个端点均可见。','The two ports at 179° E and 179° W are only two degrees apart in longitude. Fitting centers the view near the antimeridian with both ports visible.'),demo('cross'))
 +section(t('04　规划中的三维场景','04　Planned 3D scenarios'),t('这些场景展示了未来在桌面、Web 和移动端的使用方向。当前版本只提供二维地图。','These proposed uses cover desktop, web and mobile. The current version provides 2D maps only.'),
 grid(tile('URBAN',t('城市白模与地形','Urban terrain'),t('加载 3D Tiles 建筑模型和 Terrain-RGB 高程，用于规划汇报、视线分析和应急推演。','Load 3D Tiles buildings and Terrain-RGB elevation for planning reviews, visibility analysis and emergency drills.')),
 tile('FIELD',t('移动外业','Mobile fieldwork'),t('在 iOS/Android 设备上查看离线地形和矢量拉伸，现场核对点位与属性。','Inspect offline terrain and extruded vectors on iOS/Android, verifying locations and attributes in the field.')),
 tile('EMBED',t('网页三维嵌入','Embedded 3D web'),t('在浏览器中通过 WebGPU 展示城市或地形，低性能设备自动回退到二维地图。','Show cities or terrain via WebGPU in the browser, with automatic 2D fallback on low-end devices.'))))
 }
 if(id==='examples'){
 title=t('在线示例','Interactive examples')
 intro=t('选择一个场景，直接在首页地图运行。所有示例均可离线体验。','Choose a scene to run in the homepage map. All samples work offline.')
 const art=i=>'<svg viewBox="0 0 300 130" aria-hidden="true"><defs><pattern id="grid'+i+'" width="34" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="31" height="19" fill="#dedfd0"/></pattern></defs><rect width="300" height="130" fill="#f1eee4"/><rect width="300" height="130" fill="url(#grid'+i+')"/>'+[
 '<path d="M-5 33 Q90 -4 140 83 T310 54" stroke="#85c9d5" fill="none" stroke-width="30"/><path d="M22 106 L109 62 L150 83 L202 36 L274 24" stroke="#eb653e" stroke-width="5" fill="none"/>'+[[22,106],[109,62],[150,83],[202,36],[274,24]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#0b4945" stroke="white" stroke-width="3"/>').join(''),
 '<path d="M39 27L225 12L270 101L61 117Z M116 49L184 42L199 77L132 88Z" fill-rule="evenodd" fill="#6cc5a3" stroke="#0e7156" stroke-width="3"/>',
 '<rect width="300" height="130" fill="#bfe3ea"/><path d="M150 0V130" stroke="#336775" stroke-dasharray="4 5"/><path d="M28 90Q150 -9 272 90" fill="none" stroke="#d64f2a" stroke-width="5"/><circle cx="28" cy="90" r="7" fill="#113f41"/><circle cx="272" cy="90" r="7" fill="#113f41"/>'
 ][i]+'</svg>'
 body=grid(...['river','hole','cross'].map((k,i)=>tile(art(i)+['01 / LAYERS','02 / POLYGON','03 / MULTIPOINT'][i],t(['滨河街区','带孔地块','跨越 180°'][i],['River district','Parcel with a hole','Across 180°'][i]),t(['切换图层，观察点击结果随顺序变化。','检查内环和外环的拾取差异。','查看跨日期变更线的短航线。'][i],['Reorder layers and inspect the overlap.','Compare the inner and outer rings.','Fit a short route across the antimeridian.'][i]),demo(k))))
 +section(t('观测页与截断标志','Observation pages and partial results'),t('打开 EonLociDB Maps 离线样例，核对版本 sample-01、坐标系 EPSG:4326 和部分结果提示。点选两个观测点，A 站降雨量为 12.5 mm，B 站为 0 mm。','Open the offline EonLociDB Maps sample. Check version sample-01, EPSG:4326 and the partial page indicator. Select both points to see 12.5 mm at station A and 0 mm at station B.'),btn(home+'#maps',t('试用观测页','Try Maps'))+'　<a href="maps.geojson" download>maps.geojson ↓</a>')
 +section(t('组件挂载与编号瓦片','Host lifecycle and numbered tiles'),t('挂载地图，左右拖动 0 至 3 号瓦片。复位保留缓存，刷新会重新加载。卸载后再次挂载，检查同一画布能否重新显示四张瓦片。','Mount the map and pan across tiles 0 to 3. Reset keeps the cache and Refresh reloads it. Unmount and mount again to load four fresh tiles on the same canvas.'),btn(home+'#xyz',t('试用挂载和卸载','Try mounting a map')))
 +section(t('六类几何与长 ID','Six geometry types and long IDs'),t('单击西站，核对字符串 ID 90071992547409931234。点击跨日期线地块的洞，确认没有命中，再试试两侧的多部件要素。','Select the western station and check its string ID 90071992547409931234. The hole across the antimeridian should give no hit. Inspect the multipart features on either side.'),demo('six')+'　<a href="dateline.geojson" download>dateline.geojson ↓</a>')
 +section(t('试用自己的数据','Try your own data'),t('使用 WGS84 经度、纬度顺序。网页文件和序列化命令各限 8 MiB，接近上限时请先拆分数据。超出安全整数范围的 ID 需存为字符串。','Use WGS84 longitude, latitude. The file and the serialized command each have an 8 MiB limit. Split large files and use strings for IDs outside the safe integer range.'),btn(home+'#map',t('打开地图','Go to map'))+'　<a href="river.geojson" download>river.geojson ↓</a>')
 }

 if(id==='guide'){
 title=t('从下载到第一次点选','From download to your first click')
 intro=t('Windows 便携程序和 Web SDK 都附带街区、跨日期线和观测页三份 GeoJSON 样例。','The Windows app and Web SDK include district, antimeridian and observation page GeoJSON samples.')
 body=btn(home+'#download',t('选择下载包','Choose a package'))+
 section(t('01　核对文件','01　Verify the archive'),t('下载同一版本的压缩包和 SHA256SUMS.txt。在下载目录运行下方 PowerShell 命令，与清单中的同名文件逐项比较。如果不一致，请停止使用该文件。','Download the ZIP and SHA256SUMS.txt from the same release. Run these PowerShell commands in the download directory. Compare the hash against the matching filename. Discard mismatched files.'),pre('Get-FileHash -Algorithm SHA256 EonLociMap-v'+version+'-*.zip\nGet-Content SHA256SUMS.txt')+note(t('Windows 程序未签名。请使用独立目录，保留之前的版本。','The Windows executable is unsigned. Extract it into a separate folder and keep your previous version.')))
 +'<div id="windows">'+section(t('02　Windows x64 便携版','02　Portable Windows x64 app'),t('解压后双击 eonloci-map.exe。中间的黑色站点是观景桥。点击后标题栏会显示名称。按 1、2、3 分别切换公园、步道、站点，空格复位。','Extract the ZIP and open eonloci-map.exe. Click the middle stop to see Lookout bridge in the title bar. Press 1, 2 or 3 for the park, trail or stops and Space to reset.'),pre('.\\eonloci-map.exe --version\n.\\eonloci-map.exe --smoke\n.\\eonloci-map.exe river.geojson')+note(t('从命令行打开单个文件时，所有要素位于同一图层，用数字 1 切换。','A file opened from the command line creates one layer. Press 1 to toggle it.')))+'</div>'
 +section(t('03　Web SDK 本地运行','03　Run the Web SDK locally'),t('在解压目录启动静态服务器。以下命令需要 Python 3。在浏览器中打开本机地址，按 Ctrl+C 停止服务器。','Start a static server in the extracted directory. The example uses Python 3. Open the loopback URL in a browser and stop the server with Ctrl+C.'),pre('python -m http.server 8080 --bind 127.0.0.1\n# http://127.0.0.1:8080/')+
 '<p>'+t('要加载自己的点位，可用下方内容新建 demo.html，放在 map.js 和 WASM 文件旁，再从本机服务器访问。','Save this as demo.html beside map.js and the WASM file. Open it through the local server to render a custom point.')+'</p>'+
 pre(`<!doctype html>
<meta charset="utf-8">
<canvas tabindex="0" style="width:100%;height:460px"></canvas>
<script type="module">
import {createMap} from './map.js'
const bytes = await fetch('./eonloci_wasm.wasm').then(r => r.arrayBuffer())
const map = await createMap(document.querySelector('canvas'), bytes, {
  blank: true, onPick: hit => console.log(hit)
})
map.addGeoJSON('sites', {
  type:'Point', coordinates:[120,30]
}, {fill:'#e65a35', radius:10})
map.fitLayer('sites')
</script>`)+btn(link('api'),t('查阅接口','Explore the API')))
 +section(t('键盘操作与回退','Keyboard controls and rollback'),t('Windows 按数字键切换图层、空格复位、R 刷新瓦片、Tab 切换已配置的图源。长按只触发一次。Web 聚焦画布后用方向键平移、+ / - 缩放、Home 复位。Tab 留给页面导航。回退时恢复完整的 v0.1.2 目录。','On Windows use 1–3 for layers, Space to reset, R to refresh and Tab to cycle configured sources. Each press acts once. On the web focus the canvas and use arrows, + / - and Home. Tab stays with the page. Restore the complete v0.1.2 folder to roll back.'),btn(repo+'/releases/tag/v0.1.2',t('上一版下载','Previous downloads')))
 +section(t('04　试用 XYZ 瓦片','04　Try XYZ tiles'),t('两个压缩包都提供第 1 级的四张编号图片。Windows 端在解压目录运行下方命令。按 R 刷新，空格复位。Web 端打开上一步的 index.html，点击“编号瓦片”。','Both archives include four numbered images at zoom 1. Run this command from the unpacked Windows folder. Press R to refresh and Space to reset. On the web, open index.html over HTTP and choose XYZ tiles.'),pre('.\\eonloci-map.exe --xyz "tiles/{z}/{x}/{y}.png"')+btn(home+'#xyz',t('在线试用','Try online')))
 +section(t('05　接入宿主组件','05　Integrate with your host'),t('Web SDK 的 index.html 提供挂载和卸载按钮。查看 example.ts，了解如何为每次挂载创建 AbortController，在组件退出时调用 abort()。页面中多个地图需要独立画布。','Open the Web SDK index.html to try the mount and unmount controls. In example.ts, each mount owns an AbortController. The host calls abort() on teardown. Give each map a separate canvas.'),btn(home+'#xyz',t('在线试用','Try online'))+'　<a href="'+source+'/web/example.ts">example.ts ↗</a>')
 +section(t('06　读取 EonLociDB Maps 观测页','06　Read an EonLociDB Maps page'),t('先用压缩包内的 maps.geojson，再试用数据库命令行 geojson 导出的一页观测点。导出文件未声明坐标系，请从查询和数据集确认 SRID 为 4326，按经度、纬度排列。应用负责选择版本和翻页。','Start with maps.geojson in the archive. For your own data, export a page with the database CLI geojson command. The export omits the coordinate reference. Verify SRID 4326 and longitude first in the dataset and query. The host manages versions and paging.'),
 pre('.\\eonloci-map.exe --maps 4326 maps.geojson')+btn(home+'#maps',t('打开离线示例','Open the offline demo'))+'　'+btn(link('api')+'#addMaps',t('Web SDK 接口','Web SDK reference')))
 +section(t('排查空白地图','Troubleshoot a blank map'),t('确认 canvas 的高度不为零，检查 map.js 和 WASM 请求是否成功。自定义图层不可见时，核对经纬度顺序并调用 fitLayer。首页示例可直接离线打开，SDK 模块示例需 HTTP 服务。','Check that the canvas has height and both JS and WASM requests succeed. Check longitude before latitude and use fitLayer. The standalone homepage works offline. The SDK module example requires HTTP.'))
 +section(t('常见问题','FAQ'),t('关于数据、格式和运行环境的常见疑问。','Common questions about data, formats and runtime.'),'<div class="faq">'
 +'<details><summary>'+t('我的 GeoJSON 文件会上传到服务器吗？','Will my GeoJSON file be uploaded?')+'</summary><p>'+t('不会。官网示例和本地文件都在浏览器内解析和绘制，不会上传到 EonLociMap 服务器。只有当你自行配置 XYZ 瓦片服务时，SDK 才会请求外部瓦片。','No. The demo and your files are parsed and rendered in the browser. Nothing is uploaded to EonLociMap servers. External tiles are requested only if you configure an XYZ service.')+'</p></details>'
 +'<details><summary>'+t('支持哪些 GeoJSON 几何类型？','Which GeoJSON geometry types are supported?')+'</summary><p>'+t('支持 Point、LineString、Polygon（含内环）、MultiPoint、MultiLineString、MultiPolygon 以及 Feature 和 FeatureCollection。暂不支持 GeometryCollection 和空几何。','Point, LineString, Polygon with holes, MultiPoint, MultiLineString, MultiPolygon, Feature and FeatureCollection are supported. GeometryCollection and null geometries are not.')+'</p></details>'
 +'<details><summary>'+t('文件大小和命令大小有限制吗？','Are there size limits?')+'</summary><p>'+t('网页文件和单条序列化命令各限 8 MiB。建议拆分大型数据，或先在本地预处理后再加载。','Both the file and each serialized command are capped at 8 MiB. Split large datasets or preprocess them before loading.')+'</p></details>'
 +'<details><summary>'+t('为什么直接双击 HTML 时 SDK 示例空白？','Why is the SDK example blank when opened as a file?')+'</summary><p>'+t('浏览器的 ES 模块和 WASM 安全策略要求通过 HTTP 访问。请按第 03 步启动本地静态服务器。首页 index.html 已内嵌全部资源，可以离线双击打开。','ES modules and WASM require HTTP due to browser security policies. Start a local static server as in step 03. The standalone homepage embeds all assets and works offline.')+'</p></details>'
 +'<details><summary>'+t('Windows 便携程序未签名安全吗？','Is the unsigned Windows app safe?')+'</summary><p>'+t('Windows 程序未签名。请从官网或 GitHub Releases 下载，并核对 SHA-256 校验值。不要用于生产环境或处理敏感数据。','The Windows executable is unsigned. Download from this site or GitHub Releases and verify SHA-256 checksums. Do not use it in production or with sensitive data.')+'</p></details>'
 +'</div>')
 }
 if(id==='api'){
 title=t('Web SDK 接口','Web SDK reference')
 intro=t('沿用 v0.1.2 的一个异步工厂和 19 个实例方法。每个画布持有独立的 WebAssembly 实例。','One async factory and 19 instance methods, unchanged since v0.1.2. Each canvas owns a WebAssembly instance.')
 body=section(t('初始化选项','Initialization options'),t('center 为 [经度, 纬度]，默认 [120,30]。zoom 默认 12。blank 设为 true 时使用纯色背景。xyz 接受 256 像素的 Web 墨卡托瓦片模板。','center is [longitude, latitude], default [120,30]. zoom defaults to 12. blank starts with a plain background. xyz accepts a 256 px Web Mercator tile template.'),
 pre(`const map = await createMap(canvas, bytes, {
  center: [120, 30], zoom: 12,
  // xyz: '/tiles/{z}/{x}/{y}.png',
  onView: (lon, lat, zoom) => console.log(lon, lat, zoom),
  onPick: hit => console.log(hit?.type),
  onError: () => console.warn('Tile unavailable')
})`)+note(t('onView 在绘制后收到中心和缩放级别。onPick 接收 Hit 或 null。onError 提供加载失败的瓦片 URL。使用第三方瓦片时请遵守其授权和署名要求。','onView receives center and zoom after rendering. onPick receives a Hit or null. onError receives failed tile URLs. Follow provider licensing and attribution terms.')))
 +section('EonLociDB Maps',t('传入原始文本。每条记录为二维 Point，字符串 id 在页内唯一且等于 properties.observation_id。存在 properties.point 时须与几何坐标一致。version_id 为非空字符串，truncated 为布尔值。不要将截断页当成完整结果。','Pass the original text. Each 2D point needs a unique string id equal to properties.observation_id. If present, properties.point must match the geometry. Pages require a nonempty string version_id and a boolean truncated. Treat truncated pages as partial results.'),
 pre(`const response = await fetch('./maps.geojson')
if (!response.ok) throw new Error('Missing sample')
const page = map.addMaps('rain', await response.text(), 4326)
if (page.count) map.fitLayer('rain')
if (page.truncated) console.warn('Partial page')
const version = map.mapsInfo('rain')?.version_id`)+note(t('用 blank 选项创建空白地图。空页保留版本信息，跳过定位。带转义的命令上限 8 MiB。普通文件继续使用 addGeoJSON。','Start with a blank map. Skip fitting an empty page and retain its version. The encoded command is limited to 8 MiB. Use addGeoJSON for ordinary files.')))
 +section(t('TypeScript 与组件卸载','TypeScript and host cleanup'),t('每个画布只允许一个挂载。传入可选的 signal 可取消正在初始化的地图，或销毁已经挂载的实例。取消后等待中的 Promise 会拒绝。移除 DOM 节点时需主动清理。','A canvas can have one pending or active map. An optional signal cancels setup or destroys a mounted instance. Pending setup rejects on cancellation. Dispose explicitly when removing the element.'),
 pre(`import {createMap, type MapView} from './map.js'

function attach(canvas: HTMLCanvasElement, bytes: Uint8Array) {
  const owner = new AbortController()
  let view: MapView | undefined
  const ready = createMap(canvas, bytes, {signal: owner.signal})
    .then(map => { if (!owner.signal.aborted) view = map })
    .catch(error => { if (!owner.signal.aborted) throw error })
  return {ready, resize: () => view?.resize(), dispose: () => owner.abort()}
}`)+note(t('先注册 dispose，再等待 ready。布局由 ResizeObserver 监听。pick 从左上角计量，zoom 的锚点从中心计量。两者都使用 CSS 像素。','Register dispose before awaiting ready. ResizeObserver tracks layout. Measure pick from the top left and the zoom anchor from the center, both in CSS pixels.'))+btn(home+'#xyz',t('查看卸载与重挂','Try unmounting'))+'　<a href="'+source+'/web/map.ts">'+t('SDK 源码','SDK source')+' ↗</a>')
 +section(t('XYZ 瓦片与缓存','XYZ tile cache'),t('下例使用包内第 1 级图片。每个实例默认并发 8 个请求，短暂错误最多重试 2 次。缓存同时限制为 512 张和 128 MiB 解码像素估算值，优先移除最久未用的不可见项。','This example uses the zoom 1 images from the SDK. Each map defaults to eight concurrent requests and two retries for temporary failures. The cache holds up to 512 tiles and an estimated 128 MiB of decoded pixels. It removes the least recently used offscreen tiles first.'),
 pre(`const viewer = await createMap(canvas, bytes, {
  xyz: './tiles/{z}/{x}/{y}.png', center: [0, 0], zoom: 1,
  tileOptions: {concurrency: 8, retries: 2, timeoutMs: 10000,
    maxEntries: 512, maxBytes: 134217728}
})
// Inspect after tiles load
console.log(viewer.tileStats())`)+note(t('同源 404 不会自动重试。浏览器对跨域图片不提供状态码。bytes 仅统计缓存像素，不含在途请求或画布。请配套更新 JS 与 WASM。','Same-origin 404 responses are final. Cross-origin images do not expose status codes. The bytes estimate excludes pending requests and the canvas. Update JS and WASM together.'))+btn(home+'#xyz',t('观察请求与缓存','Inspect the cache')))
 +'<section><h2>'+t('按名称或功能查找','Find a method')+'</h2><label for="filter">'+t('搜索方法和说明','Search names and descriptions')+'</label><br><input id="filter" type="search" placeholder="fitLayer / style / pick"> <output id="count" aria-live="polite">'+methods.length+' / '+methods.length+'</output>'+
 methods.map(([n,z,e])=>'<div class="method" id="'+n.split('(')[0]+'"><code>'+n+'</code><p>'+t(z,e)+'</p></div>').join('')+'</section><script>FILTER_SCRIPT</script>'
 +section(t('样式和返回值','Styles and results'),t('stroke、fill 使用 #RRGGBB 或 #RRGGBBAA。width 和 radius 为 0.5–64 像素。Hit 包含 layer、index、id、type、properties。多部件仍返回原始要素。','stroke and fill accept #RRGGBB or #RRGGBBAA. width and radius range from 0.5 to 64 px. Hit contains layer, index, id, type and properties. Multipart hits preserve the feature.'),pre("map.setStyle('sites', {stroke:'#164a44', fill:'#58b69088', width:2, radius:8})\nconsole.log(map.listLayers())\nmap.destroy()")+btn(source+'/web/map.d.ts',t('类型声明','Type declarations')))
 +section(t('输入限制','Input limits'),t('仅使用有限数值。单条序列化命令最多 8 MiB，画布缓冲区每边最多 4096 像素。重复图层名、无效颜色或未闭合的多边形会抛出异常。','Use finite numbers. Serialized commands are capped at 8 MiB and the canvas buffer at 4096 px per axis. Duplicate names, invalid colors and unclosed rings throw errors.'))
 }
 if(id==='bench'){
 title=t('功能回归与性能','Regression and performance')
 intro=t('用同一份万点数据复测 Windows 与 WASM。核对拾取耗时、连续操作和历史版本兼容性，保留各次测试的独立结果。','Windows and WASM ran the same 10,000-point dataset. Tests covered pick latency, sustained use and previous releases. Each comparison reports a separate measurement.')
 const m=metrics
 const perf=m.points
 const cells=(arr,scale=1)=>arr.map(x=>(x*scale).toFixed(3)).join(' / ')
 const tables=['windows','wasm'].map(k=>{
   const [before,after]=[perf.baseline[k],perf.candidate[k]]
   const platform=k==='windows'?'Windows x64':'WASM · Node.js'
   const timing=(label,metric,unit,scale)=>'<tr><td>'+label+' ('+unit+')</td><td>'+cells(before[metric],scale)+'</td><td>'+cells(after[metric],scale)+'</td></tr>'
   return '<article class="points-report"><h3>'+platform+'</h3><div style="overflow-x:auto"><table><thead><tr><th>'+t('指标','Metric')+'</th><th>alpha.1</th><th>alpha.2</th></tr></thead><tbody>'+
   timing(t('平移绘制','Pan & draw'),'render','ms',1)+timing(t('命中','Hit'),'hit','µs',1000)+timing(t('未命中','Miss'),'miss','µs',1000)+timing(t('加载','Load'),'load','ms',1)+
   '<tr><td>'+t('峰值内存','Peak memory')+' (MiB)</td><td>'+(before.peakBytes/1048576).toFixed(2)+'</td><td>'+(after.peakBytes/1048576).toFixed(2)+'</td></tr></tbody></table></div></article>'
 }).join('')
 const stable=section(t('正式版验收','Release verification')+' · v'+version,t('保留 v0.1.2 的 Windows 参数和 Web 类型声明。56 项 Rust 测试通过。两个包均在空目录中解压运行。Windows 程序未签名。','The Windows CLI and Web declarations match v0.1.2. All 56 Rust tests passed. Both packages ran from fresh folders. The Windows executable is unsigned.'),
 grid(tile('01 / PICKING',t('万点拾取','Picking from 10,000 points'),t('同一纬度的点可按横坐标进一步筛选。边缘和空心点仍检查像素。15,360 次样式和边缘查询与 v0.1.2 一致。','Point queries can narrow the search within a row. Borders and hollow symbols keep the pixel check. All 15,360 styled probes matched v0.1.2.')),
 tile('02 / STABILITY',t('持续运行','Sustained use'),t('连续运行 10 分钟，Windows 完成 184,643,500 次拾取，WASM 核对 462,600 帧。Edge 在 6 分钟内完成 10,792 次画布尺寸切换。','In ten minutes Windows ran 184,643,500 picks and WASM checked 462,600 frames. Edge completed 10,792 canvas resizes in six minutes.')),
 tile('03 / COMPATIBILITY',t('11 版升级与回退','11 rollback checks'),t('从 6 个 Alpha、2 个 Beta 和 v0.1.0 至 v0.1.2 三个正式版分别升级，再恢复原包。Windows 和 Edge 均能重新选中站点 3。','All six alphas, both betas and the three releases from v0.1.0 to v0.1.2 were upgraded and restored. Both Windows and Edge picked stop 3 again.'))))
 const patch=section(t('万点图层加载与绘制','Loading and drawing a layer of 10,000 points')+' · v0.1.2 → v'+version,
 t('Windows x64、Core i5-1145G7、Node 24.24.0。交替测试两版，使用 100 × 100 合成点阵，缩放 12，视口只显示其中一部分。','Alternating runs on Windows x64, Core i5-1145G7 and Node 24.24.0. The viewport showed part of a synthetic 100 × 100 point grid at zoom 12.'),
 '<div style="overflow-x:auto" tabindex="0"><table><thead><tr><th>'+t('测量项目','Measurement')+'</th><th>v0.1.2</th><th>v'+version+'</th></tr></thead><tbody>'+
 [[t('WASM 编译与实例化 P95','WASM compile and instantiate P95'),'20.7788 ms','16.2468 ms'],
 [t('WASM 万点导入 P95','WASM import P95'),'123.5500 ms','113.0223 ms'],
 [t('WASM 固定尺寸往返 P95','WASM fixed size, revisited views P95'),'0.5227 ms','0.0963 ms'],
 [t('WASM 固定尺寸新视图 P95','WASM fixed size, new views P95'),'5.4137 ms','5.6226 ms'],
 [t('WASM 变尺寸往返 P95','WASM resizes, revisited views P95'),'0.3330 ms','0.1168 ms'],
 [t('WASM 变尺寸新视图 P95','WASM resizes, new views P95'),'6.4396 ms','6.4935 ms'],
 [t('Windows 绘制 P95','Windows draw P95'),'4.6054 ms','2.2915 ms'],
 [t('Windows 绘制 P99','Windows draw P99'),'12.0236 ms','6.2465 ms'],
 [t('Windows 峰值工作集','Peak Windows working set'),'6,438,912 B','7,000,064 B'],
 [t('Windows 变化位置拾取 P95','Windows moving picks P95'),'2.8 μs','3.3 μs'],
 [t('WASM 变化位置拾取 P95','WASM moving picks P95'),'7.6 μs','8.0 μs']].map(([metric,a,b])=>'<tr><th scope="row">'+metric+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table></div>'+
 note(t('每版使用 120 个新进程测模块启动，另用 80 个实例测含 JS 序列化的导入。两项均不含下载。模块从 1,019,783 缩至 900,467 字节，启动中位数从 4.76 升至 4.89 ms。','Each version used 120 fresh processes for startup and 80 separate instances for imports including JS serialization. Neither includes download time. Module size fell from 1,019,783 to 900,467 bytes. Median startup rose from 4.76 to 4.89 ms.'))+
 note(t('固定尺寸为 960 × 600。WASM 往返组在 20 个实例共测 2,400 帧，每 10 帧反向移动。其余 Web 绘制组各测 1,200 帧，变尺寸时另用 961 × 601 和 640 × 360。只计叠加层生成。相同视图可复用稀疏画面，连续新视图 P95 略升。','The fixed canvas was 960 × 600. The fixed-size WASM revisit test reversed every ten frames across 2,400 frames in 20 instances. Other Web drawing tests used 1,200 frames each. Resizes also used 961 × 601 and 640 × 360. Timings cover overlay generation only. Revisited views can reuse sparse overlays. New views had a slightly higher P95.'))+
 note(t('Windows 测 80 个进程共 9,600 帧，不含窗口展示。超过 16.67 ms 的帧从 51 减至 17，复用小圆点像素增加了内存开销。变化位置拾取在 Windows 测 40 万次，在 WASM 测 10 万次。结果仅适用于本机与样例。','Windows ran 9,600 draws in 80 processes, excluding presentation. Frames over 16.67 ms fell from 51 to 17. Reusing small point sprites cost memory. Moving picks used 400,000 queries on Windows and 100,000 on WASM. Results are specific to this device and sample.'))+btn(source+'/BENCHMARK.md',t('复测方法','Benchmark method')))
 const memory=section(t('历史万点绘制与内存','Earlier drawing and memory results')+' · beta.2 → v0.1.0',
 t('在 Windows x64 上使用 Core i5-1145G7、Node 24.24.0 和 100 × 100 合成点阵。按版本交替测试，未剔除慢轮。表中按行注明每版样本量。','Windows x64, Core i5-1145G7, Node 24.24.0 and a 100 × 100 synthetic grid. Runs alternated between versions. All samples are included. Counts are per version.'),
 '<div style="overflow-x:auto"><table><thead><tr><th>'+t('测量项目','Measurement')+'</th><th>beta.2</th><th>v0.1.0</th></tr></thead><tbody>'+
 [[t('Windows 工作集峰值中位数，80 轮','Windows median peak working set, 80 runs'),'12,546,048 B','12,554,240 B'],
 [t('Windows 工作集最大值，80 轮','Windows maximum working set, 80 runs'),'12,554,240 B','12,816,384 B'],
 [t('WASM 固定尺寸绘制 P95，2,400 帧','WASM fixed viewport P95, 2,400 frames'),'4.2072 ms','4.2400 ms'],
 [t('WASM 变尺寸重绘 P95，1,200 帧','WASM alternating sizes P95, 1,200 frames'),'4.0174 ms','3.9551 ms'],
 [t('WASM 线性内存','WASM linear memory'),'9.5 MiB','9.5 MiB']].map(([metric,a,b])=>'<tr><th scope="row">'+metric+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table></div>'+
 note(t('Windows 追加 60 轮后，合计 80 轮的工作集最大值高 256 KiB。另测连续 20 批，提交内存保持不变。WASM 在缩放级别 12 以 960 × 600 绘制 20 轮，每轮 120 帧。切换三种尺寸的 1,200 帧均与旧版逐像素一致。计时不含浏览器合成。','After 60 additional runs, the highest Windows peak across 80 runs was 256 KiB higher. Committed memory held steady over 20 separate batches. WASM ran 20 rounds of 120 frames at 960 × 600 and zoom 12. All 1,200 frames across three sizes matched the earlier version pixel for pixel. Timing excludes browser compositing.'))+btn(source+'/BENCHMARK.md',t('测试方法','Test method')))
 const currentPoints=section(t('历史万点拾取复测','Earlier 10,000-point results')+' · beta.1 → beta.2',
 t('Windows 中心命中 P95 从 33.3 降至 6.0 μs，WASM 从 138.0 降至 45.6 μs。每格为 P50 / P95，最后一列为峰值。','Windows center-hit P95 fell from 33.3 to 6.0 μs and WASM from 138.0 to 45.6 μs. Cells show P50 / P95 except for peak memory.'),
 '<div style="overflow-x:auto" tabindex="0"><table style="min-width:860px"><thead><tr>'+[t('平台','Target'),t('中心 μs','Center μs'),t('变化落点 μs','Varied μs'),t('未命中 μs','Miss μs'),t('绘制 ms','Draw ms'),t('加载 ms','Load ms'),t('峰值 B','Peak B')].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+
 [["Windows · beta.1","14.2 / 33.3","16.3 / 38.4","0.5 / 0.6","2.329 / 10.221","86.534 / 228.979","12,566,528"],
  ["Windows · beta.2","2.7 / 6.0","2.6 / 6.0","0.3 / 0.4","2.250 / 9.003","62.848 / 142.494","12,791,808"],
  ["WASM · beta.1","32.9 / 138.0","31.3 / 101.2","5.5 / 26.3","5.126 / 16.127","115.159 / 450.809","9,961,472"],
  ["WASM · beta.2","12.8 / 45.6","8.4 / 19.7","5.5 / 21.6","5.075 / 17.079","117.914 / 195.828","9,961,472"]].map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 note(t('Windows x64，Core i5-1145G7，Node 24.24.0。100 × 100 合成点阵，缩放级别 12，960 × 600 视口，仅显示局部。每版交替 20 轮，每轮绘制 120 帧、中心命中和空白拾取各 300 次、加载 1 次。变化落点另测 10 轮，每轮在 15 个可见站点内拾取 1 万次。结果只适用于该机及样例。','Windows x64, Core i5-1145G7, Node 24.24.0. The 960 × 600 view at zoom 12 shows part of a 100 × 100 synthetic grid. Each version ran 20 alternating rounds of 120 draws, 300 center hits, 300 misses and one load. Separate runs varied the hit location within 15 visible points, 10 rounds of 10,000 hits each. Results are specific to this machine and sample.'))+
 note(t('Windows 工作集最高值增加 220 KiB，各轮峰值中位数降低 12 KiB。WASM 绘制 P95 增加约 0.95 ms，线性内存峰值不变。两端内存统计口径不同。','The maximum Windows working set rose by 220 KiB while the median peak fell by 12 KiB. WASM draw P95 rose by about 0.95 ms with unchanged peak linear memory. Memory measures differ between platforms.'))+btn(source+'/BENCHMARK.md',t('查看测试方法','Test method')))
 const previousPoints=section(t('历史万点测试','Earlier 10,000-point test')+' · alpha.6 → beta.1',t('独立历史测试，基线与本轮分别计时。每格为 P50 / P95。单机交替测试各 20 轮，每轮平移绘制 120 帧，命中和空白拾取各 300 次，加载 1 次。960 × 600，Windows x64，Core i5-1145G7，WASM 在 Node 24.24.0 运行。','This earlier test used a separate baseline run. Each cell shows P50 / P95. Each version ran 20 times in alternating order with 120 pan frames, 300 hits, 300 misses and one load per run. 960 × 600 on Windows x64, Core i5-1145G7, WASM in Node 24.24.0.'),
 '<div style="overflow-x:auto"><table style="min-width:680px"><thead><tr>'+[t('平台','Target'),t('绘制 ms','Draw ms'),t('命中 μs','Hit μs'),t('未命中 μs','Miss μs'),t('加载 ms','Load ms'),t('峰值 B','Peak B')].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
 [['Windows · alpha.6','1.544 / 2.672','12.9 / 22.1','0.4 / 0.6','45.065 / 64.493','12,836,864'],
 ['Windows · beta.1','1.595 / 2.710','13.0 / 25.4','0.4 / 0.6','43.694 / 63.271','12,820,480'],
 ['WASM · alpha.6','3.560 / 7.095','30.7 / 73.9','5.8 / 16.7','85.530 / 105.777','9,961,472'],
 ['WASM · beta.1','3.262 / 5.446','27.3 / 62.8','5.6 / 15.5','85.205 / 105.719','9,961,472']].map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 note(t('Windows 命中 P95 增加 3.3 μs，WASM 降低 11.1 μs。前者记录进程工作集峰值，后者记录线性内存，不能直接比较。数据来自同一台机器，实际耗时会随环境变化。','Windows hit P95 rose by 3.3 μs and WASM fell by 11.1 μs. Native process working set and WASM linear memory are different measures. Results from one machine vary with workload.'))+btn(source+'/BENCHMARK.md',t('查看测试方法','Test method')))
 const maps=section(t('EonLociDB Maps 数据互操作','EonLociDB Maps interoperability')+' · v'+version,t('在 Windows x64 和 Edge 的 WebAssembly 中分别导入同一份文件。逐条核对拾取 ID、属性和页信息。两端均要求从查询确认 EPSG:4326，经度在前。','Windows x64 and WebAssembly in Edge loaded the same files. Picks matched the expected IDs and properties, and page metadata agreed. Both require verified EPSG:4326 coordinates with longitude first.'),
 grid(tile('01 / OFFLINE',t('合成样例','Synthetic sample'),t('离线打开 sample-01。两个点均可拾取。长字符串 ID、嵌套属性、空值和零值保留，截断提示可见。','The offline sample-01 page preserved both points, a long string ID, nested properties, null and zero. The partial result indicator was visible.'),btn(home+'#maps',t('打开示例','Try the sample'))),
 tile('02 / CLI',t('数据库实际导出','Database CLI exports'),t('使用 EonLociDB v0.1.2 公开包的示例数据建库。完整页 2 条、截断页 1 条、空页 0 条。三页均与原查询版本和截断状态一致。','Used the EonLociDB v0.1.2 CLI and its sample database. Full, partial and empty exports contained 2, 1 and 0 records. All three matched query versions and truncation flags.')),
 tile('03 / CHECKS',t('拒绝有误的页面','Invalid pages'),t('坐标参考冲突、重复 ID 或属性与几何不一致时，已有图层保持不变。本轮仅验证文件导入，不含在线服务或自动翻页。','Conflicting coordinate references, duplicate IDs or inconsistent point properties left existing layers intact. Coverage is limited to file import. Online services and automatic paging are outside this test.'))))
 const lifecycle=section(t('Web SDK 与宿主生命周期','Web SDK host lifecycle')+' · v'+version,t('在 Windows x64 的 Edge 中分别模拟 DPR 1 和 2。每轮先完成绘制，再交替调用 abort() 和 destroy()。','Edge on Windows x64 simulated DPR 1 and 2. Each map rendered before teardown, alternating between abort() and destroy().'),
 grid(tile('01 / MOUNT',t('每组 100 次','100 cycles per scale'),t('两组卸载后均为 0 次残余回调。取消初始化后可立即重新挂载。','No residual callbacks at either scale. After cancellation, the canvas accepted a new mount immediately.')),
 tile('02 / REQUESTS',t('8 个请求全部取消','8 of 8 cancelled'),t('每组模拟 8 个在途请求。隐藏和卸载后全部取消，销毁后不再重试。','Each run cancelled all eight simulated pending requests across hiding and teardown. No retries followed disposal.')),
 tile('03 / VIEW',t('30 次通知合并为 1 帧','30 calls, one frame'),t('验证零宽高、恢复布局、拖动取消、失焦和滚轮锚点。画布每轴上限为 4096 像素。','Tested zero sizes, layout recovery, pointer cancellation, focus loss and wheel anchoring. The canvas limit is 4096 px per axis.')))+btn(home+'#xyz',t('试用组件','Try the demo'))+'　<a href="'+source+'/web/lifecycle.ts">'+t('测试源码','Test source')+' ↗</a>')
 const xyz=section(t('XYZ 请求与缓存','XYZ requests and caching')+' · v'+version,t('在 960 × 600 画面中，8 个绘制位置合并为 4 次请求。Windows 与 Edge 在 DPR 1、2 下的 576,000 个像素全部一致，浏览器透明区域按白底比较。','Eight placements in a 960 × 600 frame needed four requests. All 576,000 pixels matched between Windows and Edge at DPR 1 and 2 after compositing transparency over white.'),
 grid(tile('01 / HTTP 503',t('4 张全部恢复','All four recovered'),t('本机服务模拟每张首次失败。两端各发出 8 次请求，4 次重试后全部恢复。同源 404 零重试。','A local server failed each first request. Each target recovered all tiles in eight attempts, including four retries. Same-origin 404 responses had no retries.')),
 tile('02 / CACHE',t('1 MiB → 256 KiB','1 MiB → 256 KiB'),t('四张 256 像素瓦片合计 1 MiB。预算降低到 256 KiB 时仅保留一张，不反复换入换出。仅统计缓存像素。','Four 256 px tiles total 1 MiB. A 256 KiB budget retained one tile without repeated reloads. These figures count cached pixels only.')),
 tile('03 / VIEW',t('复位与切源','Reset and switch'),t('复位命中缓存，新增请求为 0。拖动和切源后，旧响应不会覆盖当前图层。未使用公网瓦片服务。','Reset added zero requests. Old responses after panning or switching sources did not overwrite current layers. No public tile service was used.')))+btn(home+'#xyz',t('试用编号地图','Try the numbered map'))+'　<a href="'+source+'/web/tiles.mjs">'+t('双端回归脚本','Parity tests')+' ↗</a>　<a href="'+source+'/web/xyz-browser.cjs">'+t('浏览器脚本','Browser tests')+' ↗</a>')
 const regression=section(t('GeoJSON 图层回归','GeoJSON layer regression')+' · v'+version,t('Windows x64 和 WASM 使用同一份跨日期线样例。6 种几何、13 个校验位置通过检查。两端拒绝全部 14 组异常输入，原有图层保持不变。','Windows x64 and WASM passed checks for six geometry types and 13 probe locations on one antimeridian dataset. Both rejected all 14 invalid batches. Existing layers stayed intact.'),
 '<p>'+t('样例覆盖多部件、带洞面、字符串 ID 和空白拾取。图层测试还核对了显隐、顺序和样式。每个面单独检查，未验证不同面之间的拓扑关系。','The sample covers multipart features, holes, string IDs and empty picks. Layer tests check visibility, order and styling. Each polygon is validated separately. Relationships between different polygons are outside the check.')+'</p>'+demo('six')+'　<a href="dateline.geojson" download>dateline.geojson ↓</a>　<a href="'+repo+'/blob/v'+version+'/web/geojson.mjs">'+t('回归脚本','Regression script')+' ↗</a>')
 const report=section(t('历史性能 · 一万点图层','Historical benchmark · 10,000 points')+' · alpha.1 → alpha.2',t('耗时每格依次列出 P50 / P95。绘制以毫秒计，拾取以微秒计。','Timings show P50 / P95. Drawing is in milliseconds and picking in microseconds.'),
 tables+'<p>'+esc(perf.cpu)+' · Windows x64 · Node.js '+perf.node+'</p><p>'+t('同一台电脑上交替测量两个版本，各 10 轮。每轮使用新的 Windows 进程和 WASM 实例。100 × 100 点网格，视口为 960 × 600，缩放级别 12，仅显示其中一部分。每项预热 20 次，再计时 120 次平移绘制、300 次命中、300 次空白拾取。','Ten interleaved runs per version with fresh Windows processes and WASM instances. A 960 × 600 viewport at zoom 12 shows part of a 100 × 100 grid. After 20 warm-ups per operation, each run measures 120 pan frames, 300 hits and 300 misses.')+'</p>'+
 '<p>'+t('Windows 峰值工作集和 WASM 线性内存分别取十轮最大值。WASM 不含 JS 堆，拾取含命令编解码。Windows 测试程序每帧新建画布。加载每轮只测一次，P95 等于十次中的最大值，受后台负载影响明显。请在同一平台内比较新旧版本。','Memory is the maximum Windows working set or WASM linear memory over ten runs. WASM excludes the JS heap, and its picking includes command encoding. The Windows harness creates a new surface per frame. Load is sampled once per run. Its P95 is the maximum of ten samples and sensitive to background load. Compare versions within each platform.')+'</p>'+
 '<p>'+t('WASM 的 10 次加载中，alpha.2 的最慢一次比上版更长。为检查波动，另外交替测试每版 50 次，仅计入同一万点输入的序列化和加载。每次新建实例，复用已编译的模块。这组数据单独统计，P95 为 ','The slowest of ten WASM loads took longer in alpha.2. A separate run alternated 50 loads per version with a fresh instance and an already compiled module. Timing includes serialization and loading of the same 10,000 points. This separate P95 was ')+perf.loadP95.join(' ms → ')+' ms.</p>'+
 '<a href="points.json">'+t('下载原始数据','Raw measurements')+' ↓</a>　<a href="'+repo+'/blob/v0.1.0-alpha.2/BENCHMARK.md">'+t('复现实验','Reproduce the benchmark')+' ↗</a>')

 function result(name,label,values){
 const a=[...values].sort((a,b)=>a-b)
 return '<article class="tile kpi"><small>'+name+' · '+label+'</small><strong class="num">'+((a[29]+a[30])/2).toFixed(3)+' ms</strong><p>P95　'+a[56].toFixed(3)+' ms</p></article>'
 }
 body=patch+stable+memory+currentPoints+previousPoints+maps+lifecycle+xyz+regression+'<h2>'+t('7 要素街区 · 双端画面对比','Seven-feature scene · pixel parity')+'</h2>'+grid(result('WASM',t('绘制中位数','Median draw'),m.renderMs),result('WASM',t('拾取中位数','Median pick'),m.pickMs),'<article class="tile kpi"><small>WINDOWS × WASM</small><strong class="num">'+m.differences+' / 576,000</strong><p>'+t('RGBA 不同的像素数','Pixels with different RGBA values')+'</p></article>')
 +section(t('测试环境和方法','Environment and method'),esc(m.cpu)+' · Windows x64 · Node.js '+m.node+' · v'+version+' · 960 × 600',
 '<p>'+t('每项预热 10 次，再连续计时 60 次。绘制测量 WASM 生成一帧的耗时，不含下载、编译、DOM 和屏幕合成。拾取测量对 3 号站的调用，包括 JSON 编解码。P95 取排序后第 57 项。','Each test warms up ten times before 60 timed calls. Draw measures one WASM frame excluding downloads, compilation, DOM and compositing. Picking measures station 3 including JSON encoding and decoding. P95 is the 57th sorted value.')+'</p><p>'+t('另外读取 Windows 离屏帧并与 WASM 帧逐像素比较，任一通道不同计为一个不同像素。','A separate comparison counts each pixel with any RGBA channel difference between the Windows and WASM offscreen frames.')+'</p>')
 +section(t('复现街区测试','Reproduce the district test'),t('从官网仓库根目录运行，两个参数分别指向解压后的 Web SDK 与 Windows 目录。脚本会在本地重写测试结果文件。','Run from the website repository root with the unpacked Web SDK and Windows directories. This replaces the local results file.'),pre('node scripts/bench.mjs ../web-sdk ../windows-x64')+'<a href="metrics.json">JSON ↓</a>　<a href="'+repo+'-website/blob/main/scripts/bench.mjs">'+t('测试脚本','Test script')+' ↗</a><p>WASM SHA-256　<code>'+m.sha256+'</code></p>')
 +report
 }
 if(id==='community'){
 title=t('参与 EonLociMap','Contribute to EonLociMap')
 intro=t('复现一个小问题、补充一组测试或校对一句翻译，都可以从这里开始。','Start with a minimal report, a regression test or a translation correction.')
 body=grid(tile('01 / ENGINE',t('地图问题','Engine issues'),t('提供版本、平台、操作步骤、期望和实际结果。用最小的合成 GeoJSON 复现问题。','Include the version, platform, steps and expected and actual results. Reproduce with minimal synthetic GeoJSON.'),btn(repo+'/issues',t('引擎反馈','Engine issues'))),
 tile('02 / DOCS',t('网站与翻译','Website and translations'),t('附上具体页面、语言、浏览器和屏幕宽度。标明需要修正的段落或链接。','Include the page, language, browser and viewport width. Identify the affected paragraph or link.'),btn(repo+'-website/issues',t('网站反馈','Website issues'))),
 tile('03 / CODE',t('代码贡献','Code changes'),t('先阅读贡献指南。每次集中解决一个问题，附带回归测试及数据授权说明。','Read the contribution guide. Keep each change focused. Include regression tests and data licensing notes.'),btn(repo+'/blob/main/CONTRIBUTING.md',t('贡献指南','Contributing'))))
 +note(t('公开反馈前请移除访问令牌、客户资料、真实敏感位置和截图中的私人信息。','Remove tokens, client data, sensitive coordinates and personal information from public reports.'))
 +section(t('提交前验证','Check before submitting'),t('在引擎仓库根目录运行基础检查。涉及网页交互时再验证 WebAssembly 和浏览器示例。','Run the baseline checks at the engine root. For browser changes, also check WebAssembly and the interactive demo.'),pre('cargo fmt --all --check\ncargo test --locked --workspace\ncargo build --locked --release -p eonloci-wasm --target wasm32-unknown-unknown\nnode web/smoke.mjs'))
 }
 if(id==='roadmap'){
 title=t('版本与开发路线','Releases and roadmap')
 intro=t('以完整标签选择发行包。未来方向会根据测试和使用反馈调整，尚未确定交付日期。','Choose builds by their full tags. Plans depend on tests and feedback. No dates are promised.')
 body=section('v'+version+' · '+t('二维正式版','Stable 2D'),t('支持 Windows x64 和 Web。升级时请将安装包解压到空目录，保留原目录以便回退。','Available for Windows x64 and the web. Extract into an empty folder and keep the previous directory for rollback.'),btn(home+'#download',t('下载与校验','Download and verify'))+'　'+btn(link('bench'),t('查看回归结果','View test results')))
 +section(t('版本对比','Version comparison'),t('按完整标签选择下载。下表列出近期发行包的状态与差异，帮助你决定使用哪个版本。','Choose builds by their full tags. The table below compares recent builds to help you pick the right one.'),'<table class="version-table"><thead><tr><th>'+t('版本','Version')+'</th><th>'+t('状态','Status')+'</th><th>'+t('主要能力','Key capabilities')+'</th><th>'+t('建议','Recommendation')+'</th></tr></thead><tbody>'
 +'<tr><td><code>v'+version+'</code></td><td>'+t('当前正式版','Current release')+'</td><td>'+t('优化点图层导入和重复绘制，缩小 WASM 模块。','Faster point imports and repeated draws, with a smaller WASM module.')+'</td><td>'+t('使用独立目录，整体替换 SDK。','Use a separate folder and update the full SDK.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.2">v0.1.2</a></td><td>'+t('上个正式版','Previous release')+'</td><td>'+t('优化同纬度点拾取与变尺寸画面复用。','Narrower point searches and overlay reuse across resizes.')+'</td><td>'+t('回退时恢复完整目录。','Restore the complete folder for rollback.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0">v0.1.0</a></td><td>'+t('首个正式版','First release')+'</td><td>'+t('首个 Windows x64 和 Web 二维正式版。','First formal 2D release for Windows x64 and Web.')+'</td><td>'+t('保留原版完整目录。','Keep the original folder.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-beta.2">v0.1.0-beta.2</a></td><td>'+t('历史预览','Earlier preview')+'</td><td>'+t('填充点拾取优化，沿用 beta.1 接口。','Faster filled point picks with the beta.1 interfaces.')+'</td><td>'+t('回退时恢复原目录。','Restore the original folder to roll back.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-beta.1">v0.1.0-beta.1</a></td><td>'+t('历史预览','Earlier preview')+'</td><td>'+t('二维功能冻结、键盘与暂停恢复。','2D feature freeze, keyboard and pause fixes.')+'</td><td>'+t('回退时恢复原目录。','Restore the original folder to roll back.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.6">v0.1.0-alpha.6</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('观测页、addMaps 和 mapsInfo。','Observation pages, addMaps and mapsInfo.')+'</td><td>'+t('按文件标明的坐标参考导入。','Verify the coordinate reference before import.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.5">v0.1.0-alpha.5</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('TypeScript、signal、resize() 和宿主卸载。','TypeScript, signal, resize() and host teardown.')+'</td><td>'+t('回退前移除 Maps 命令及方法，恢复旧目录。','Remove Maps calls and CLI options. Restore the old directory.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.4">v0.1.0-alpha.4</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('XYZ 请求调度、图源切换、内存缓存与父图回退。','XYZ scheduling, source switching, memory cache and parent tile fallback.')+'</td><td>'+t('请配套更新 JS 与 WASM，回退前移除新增调用。','Update JS and WASM together. Remove new calls before rollback.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.3">v0.1.0-alpha.3</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('校验 GeoJSON 线和多边形环，保留原始 ID 和图层顺序。','Checks GeoJSON lines and polygon rings, preserving feature IDs and layer order.')+'</td><td>'+t('仅供开发测试，先检查旧文件中的相接环。','Developer testing only. Review touching rings in older files.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.2">v0.1.0-alpha.2</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('万点图层索引、绘制缓冲复用与内存优化。','Point layer indexing, reusable buffers and memory improvements.')+'</td><td>'+t('用于对比或回退。','For comparison or rollback.')+'</td></tr>'
 +'<tr><td><a href="'+repo+'/releases/tag/v0.1.0-alpha.1">v0.1.0-alpha.1</a></td><td>'+t('早期预览版','Earlier preview')+'</td><td>'+t('本地 GeoJSON、图层样式、多部件拾取和跨日期变更线定位。','Local GeoJSON, layer styling, multipart picking and antimeridian fitting.')+'</td><td>'+t('用于对比或回退。','For comparison or rollback.')+'</td></tr>'
 +'<tr><td><code>v0.2.0</code></td><td>'+t('已撤回','Withdrawn')+'</td><td>'+t('早期二维地图开发预览。','Earlier preview of the 2D map engine.')+'</td><td>'+t('请勿使用，回退到 v'+version+'。','Do not use; roll back to v'+version+'.')+'</td></tr>'
 +'<tr><td>'+t('早期未标记源码','Early untagged source')+'</td><td>'+t('源码快照','Source snapshot')+'</td><td>'+t('早期源码归档，无对应预编译包和完整验收记录。','Early source archive without prebuilt packages or full acceptance records.')+'</td><td>'+t('仅用于历史参考。','For historical reference only.')+'</td></tr>'
 +'</tbody></table>')
 +section(t('历史预览','Earlier builds'),t('旧版 v0.2.0 预览已撤回。早期同号源码快照未发行。v0.1.0 为首个正式版。请按当前完整标签选择下载，不要仅按数字大小判断先后。','The former v0.2.0 preview was withdrawn. The earlier snapshot was never released. The v0.1.0 tag marks the first formal release. Use the current full tag instead of sorting by version number.'))
 +section(t('二三维一体化路线 · 规划','Unified 2D and 3D roadmap · Planned'),t('先在桌面与 Web 验证共享视图，再用同一份数据在 iOS 和 Android 真机验收。以下编号为工程任务，不对应发布版本。','First verify shared map state on desktop and web. Then replay the same data on iOS and Android devices. These are milestones, not release numbers.'),
 grid(tile('M11 / SCENE',t('平面、倾斜与地球','Flat, tilted and globe views'),t('选中站点 3 并隐藏步道。切换视图往返 20 次，位置偏差不超过 1 个逻辑像素，选择与样式保持不变。','Select stop 3 and hide the trail. After 20 round trips, keep the anchor within one logical pixel and preserve selection and styles.')),
 tile('M12 / TERRAIN',t('地形','Terrain'),t('支持 Terrain-RGB 和 quantized-mesh 高程瓦片，叠加现有 XYZ 影像。','Terrain-RGB and quantized-mesh elevation tiles with existing XYZ imagery overlay.')),
 tile('M13 / TILES',t('三维瓦片','3D Tiles'),t('加载 3D Tiles 1.0/1.1 的 b3dm、i3dm、pnts 和 glb，按屏幕空间误差调度 LOD。','Load 3D Tiles 1.0/1.1 b3dm, i3dm, pnts and glb with screen-space-error LOD scheduling.')),
 tile('M14 / VECTOR',t('矢量拉伸','Vector extrusion'),t('MVT 和 GeoJSON 建筑白模、体块样式与三维标注，保持二维/三维样式语义一致。','MVT and GeoJSON building extrusion, volume styling and 3D labels with consistent 2D/3D semantics.')),
 tile('M15 / MOBILE',t('移动端真机验证','Mobile device tests'),t('分别在 iOS 和 Android 验证触控与后台恢复。中端设备 720p 连续运行 30 分钟，目标帧间隔 P95 不超过 33 ms。','Test gestures and resume on iOS and Android. Target a P95 frame interval of 33 ms or less over 30 minutes at 720p on midrange devices.')),
 tile('2D / FALLBACK',t('三端降级','Fallback on every platform'),t('三维不可用时报告原因，保留二维图层和选择。默认二维应用无需加载模型与地形。','Report why 3D is unavailable and preserve 2D layers and selection. Default 2D apps need no terrain or model downloads.')))
 +note(t('三维与移动端属于长期规划，当前 v'+version+' 提供二维地图，不包含地形、模型或移动端 SDK。','3D and mobile are long-term plans. The current v'+version+' provides 2D maps without terrain, models or mobile SDKs.')))
 +grid(tile('01 / NEXT',t('近期验证','Next checks'),t('收集二维正式版反馈，复核安装、升级、回退和平台差异。','Review release feedback, installation, upgrades, rollback and platform differences.')),tile('02 / EXPLORE',t('数据互操作','Interoperability'),t('评估更多投影、矢量瓦片和外部数据接口。','Evaluate additional projections, vector tiles and external data interfaces.')),tile('03 / LATER',t('长期探索','Long-term exploration'),t('GPU 绘制、编辑工具、三维场景和时间轴目前仍在规划中。','GPU rendering, editing, 3D scenes and time controls remain on the roadmap.')))
 +btn(repo+'/blob/main/ROADMAP.md',t('查看开发路线','Read the roadmap'))
 }
 const url=base+id+(en?'-en':'')+'.html'
 const jsonLd=JSON.stringify({'@context':'https://schema.org','@type':'WebPage','name':title+' · EonLociMap','description':intro,'url':url,'inLanguage':lang,'isPartOf':{'@type':'WebSite','name':'EonLociMap','url':'https://guotao0628.github.io/EonLociMap-website/'}})
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · EonLociMap</title><meta name="description" content="${intro}"><link rel="canonical" href="${url}"><link rel="icon" href="mark.svg"><link rel="stylesheet" href="site.css">${alternates(id)}<meta property="og:type" content="website"><meta property="og:site_name" content="EonLociMap"><meta property="og:title" content="${title} · EonLociMap"><meta property="og:description" content="${intro}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://guotao0628.github.io/EonLociMap-website/mark.svg"><meta property="og:locale" content="${en?'en_US':'zh_CN'}"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title} · EonLociMap"><meta name="twitter:description" content="${intro}"><meta name="twitter:image" content="https://guotao0628.github.io/EonLociMap-website/mark.svg"><script type="application/ld+json">${jsonLd}</script></head><body>${header}<main id="content" class="doc"><small> EONLOCIMAP　/　${id.toUpperCase()}　/　v${version}</small><h1>${title}</h1><p class="intro">${intro}</p>${body}</main>${footer}</body></html>`
}
