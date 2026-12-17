# 苏州博物馆 · 建筑漫游

[新版预览](https://suzhou-museum.bgo.me/) · [Astra 6.0](https://suzhou-museum.bgo.me/astra-6.0/)

首页展示新版苏州博物馆与周边街区。两页顶部的版本链接都在新标签页打开，便于保留当前视角进行对照。新版模型和渲染模块在 `Suzhou-2026/web/`，基于 Blender 导出，页面使用 Three.js r169。Astra 6.0 保留原线上版本（提交 36769c2）的场景、光影和控制方式。两版的尺寸均为参考重建。地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。

```sh
npm install
npm run dev
npm run build
```

浏览器访问 http://localhost:5173/ 或 http://localhost:5173/astra-6.0/ 。构建产物在 dist，推送 main 后由 Vercel 自动部署。

## Astra 6.0 使用和构建说明

拖动旋转、滚轮缩放、右键平移；底部提供八个观察视角（含东侧桥头、东部前院建筑），右上角可以调整日照、曝光、画质并查看来源。

## 建筑与参考资料

- `src/museum/layout.ts`：同一底图坐标下的建筑、院落、水体与镜头。
- `src/museum/buildMuseum.ts`：独立编写的建筑几何，包含窗洞、交错折顶、天窗、门廊、水亭和桥。
- `src/config/VisualConfig.ts`：自然色材质、光照和渲染参数。
- `docs/references/README.md`：资料目录、原始链接、可信度与待校核事项；参考照片和用户画质截图均已保存。

## 模型与 Blender

```sh
npm run assets                 # 更新网页建筑 GLB
npm run blender:source         # 导出场景（含植被、水体、场地）
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/build-details.py # Blender 建模并导出大门和桥
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/prepare-blender.py -- --render
```

- `public/models/suzhou-museum-detailed.glb`：网页模型。
- `assets/museum-render-source.glb`：完整源场景。
- `assets/museum-gate-bridges.blend`：Blender 中独立建模的大门和桥，按构件分组。
- `assets/suzhou-museum.blend`：可编辑场景、材质、相机与 Cycles 灯光，贴图已打包。
- `assets/museum-cycles-courtyard.png`：离线校对渲染，不能代表浏览器实时渲染效果。

网页通过实例化植被、缓存阴影、间隔更新水面反射、GTAO 接触阴影和 HDR 环境光控制开销；实际帧率取决于设备与画质。高品质开关关闭后降低像素比并停用 GTAO。

博物馆实景图片只保存在本地资料目录，不作为网页贴图。运行时环境光与石材扫描来自 Poly Haven，CC0；建筑模型为独立重建。

本轮检查与已知限制见 `docs/VALIDATION.md`。

现场标注逐项落实记录：`docs/references/BUILT-PHOTO-AUDIT.md`。东侧建筑独立几何位于 `src/museum/EastCourt.ts`，现场植被落点和形态参数位于 `src/museum/layout.ts`。
