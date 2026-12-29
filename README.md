<img src="src/mark.svg" width="58" alt="EonLociMap">

# EonLociMap website · 官网

[中文](https://guotao0628.github.io/EonLociMap-website/) · [English](https://guotao0628.github.io/EonLociMap-website/?lang=en) · [Engine](https://github.com/guotao0628/EonLociMap) · [Apache-2.0](LICENSE)

双击 docs/index.html 即可离线运行。页面内嵌 Rust WASM 和地图适配器，模拟街区不对应实际道路。

## Rebuild

Clone the EonLociMap engine at tag `v0.1.0-alpha.1` alongside this repository. Build its WASM target following the engine README, then run from this directory with Node.js 22+:

```sh
node build.mjs ../EonLociMap
```

本地目录为 map 时执行 `node build.mjs ../map`。源码位于 src，提交 docs 生成物后由 GitHub Pages 从 main /docs 发布。无需 npm 依赖。

Check desktop and mobile layouts, both languages, wheel zoom, drag, reset and route visibility before publishing. Do not publish keys, private datasets or internal paths.

[引擎预发布 v0.1.0-alpha.1](https://github.com/guotao0628/EonLociMap/releases/tag/v0.1.0-alpha.1) · 浏览器支持打开本地 WGS84 GeoJSON（8 MiB 以内），点击查看属性、切换图层、修改线色与恢复示例。文件不会上传。
点击“跨越 180°”可检查跨日期变更线的缩放范围，以及两个端点构成的 MultiPoint 要素。
