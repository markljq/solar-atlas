# 太阳系探索 · Solar Atlas

使用 Three.js 绘制太阳、八大行星和 18 颗天然卫星。下载 index.html 后可在支持 WebGL 2 的浏览器中离线打开。

拖动旋转，滚轮缩放，点击天体查看资料。按空格暂停，按 Esc 返回全景。天体大小、轨道和速度为示意比例，距离为估算值。

![太阳系全景](home.jpg)

## 开发

安装 Node.js 后依次运行 npm ci 和 npm run build 生成 index.html。运行 npm test 使用本机 Microsoft Edge 检查交互。

数据参考 [NASA JPL](https://ssd.jpl.nasa.gov/)。
