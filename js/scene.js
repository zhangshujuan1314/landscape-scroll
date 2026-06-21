// scene.js — 场景管理器（图层系统 + 摄像机）

class Scene {
  constructor() {
    this.layers = [];       // { depth, offsetX, offsetY, render }
    this.camera = {
      x: 0, y: 0,          // 摄像机偏移（像素）
      targetX: 0, targetY: 0,
      zoom: 1.0,
      targetZoom: 1.0,
      minZoom: 0.5,
      maxZoom: 2.0,
      dragX: 0, dragY: 0,  // 拖拽累积偏移
    };
    this.mouse = {
      x: 0.5, y: 0.5,       // 归一化鼠标位置 (0-1)
      smoothX: 0.5, smoothY: 0.5,
    };
    // 视差系数（深度越大，位移越大）
    this.parallaxFactors = {
      sky: 0.01,
      farMountain: 0.03,
      midMountain: 0.07,
      nearMountain: 0.15,
      particles: 0.04,
    };
  }

  /** 注册一个图层 */
  addLayer(name, depth, parallaxFactor, renderFn) {
    this.layers.push({
      name,
      depth,
      parallaxFactor,
      offsetX: 0,
      offsetY: 0,
      render: renderFn,
    });
    // 按深度排序（远处先绘制）
    this.layers.sort((a, b) => a.depth - b.depth);
  }

  /** 更新鼠标平滑位置 */
  updateMouse(normX, normY) {
    this.mouse.x = normX;
    this.mouse.y = normY;
    const smooth = 0.06;
    this.mouse.smoothX += (normX - this.mouse.smoothX) * smooth;
    this.mouse.smoothY += (normY - this.mouse.smoothY) * smooth;
  }

  /** 更新摄像机平滑 */
  updateCamera() {
    const smooth = 0.08;
    this.camera.zoom += (this.camera.targetZoom - this.camera.zoom) * smooth;
    this.camera.x += (this.camera.targetX - this.camera.x) * 0.1;
    this.camera.y += (this.camera.targetY - this.camera.y) * 0.1;
  }

  /** 计算图层的视差偏移 */
  computeLayerOffset(parallaxFactor) {
    // 基于平滑鼠标位置计算偏移（-0.5 ~ 0.5 归一化）
    const rangeX = 80;  // 最大水平视差范围（像素）
    const rangeY = 40;  // 最大垂直视差范围（像素）
    const ox = (this.mouse.smoothX - 0.5) * rangeX * parallaxFactor * 10;
    const oy = (this.mouse.smoothY - 0.5) * rangeY * parallaxFactor * 10;
    return { x: ox, y: oy };
  }

  /** 重置摄像机 */
  resetCamera() {
    this.camera.targetZoom = 1.0;
    this.camera.targetX = 0;
    this.camera.targetY = 0;
    this.camera.dragX = 0;
    this.camera.dragY = 0;
  }

  /** 获取当前的摄像机变换参数 */
  getTransform() {
    return {
      zoom: this.camera.zoom,
      panX: this.camera.x + this.camera.dragX,
      panY: this.camera.y + this.camera.dragY,
    };
  }
}
