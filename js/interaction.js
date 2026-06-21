// interaction.js — 鼠标/触屏/点击交互管理

class InteractionManager {
  constructor(canvas, scene, particleSystem) {
    this.canvas = canvas;
    this.scene = scene;
    this.ps = particleSystem;
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.dragPrev = { x: 0, y: 0 };
    this.windForce = 0;
    this.lastActivityTime = 0;  // 用于自动漫游计时

    this._bindEvents();
  }

  /** 记录用户活动（用于重置自动漫游计时） */
  _markActivity() {
    this.lastActivityTime = performance.now() * 0.001;
  }

  /** 获取距上次活动的秒数 */
  getIdleTime() {
    return performance.now() * 0.001 - this.lastActivityTime;
  }

  _bindEvents() {
    const c = this.canvas;

    // 鼠标移动 — 视差
    c.addEventListener('mousemove', (e) => {
      const rect = c.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      this._markActivity();
      this.scene.updateMouse(nx, ny);

      if (this.isDragging) {
        const dx = e.clientX - this.dragPrev.x;
        const dy = e.clientY - this.dragPrev.y;
        this.scene.camera.dragX += dx;
        this.scene.camera.dragY += dy;
        this.dragPrev = { x: e.clientX, y: e.clientY };
      }

      // 轻量风力影响
      this.windForce = (nx - 0.5) * 1.5;
    });

    // 鼠标离开 — 重置鼠标到中心
    c.addEventListener('mouseleave', () => {
      this.scene.updateMouse(0.5, 0.5);
      this.isDragging = false;
    });

    // 鼠标按下 — 拖拽开始
    c.addEventListener('mousedown', (e) => {
      this._markActivity();
      this.isDragging = true;
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.dragPrev = { x: e.clientX, y: e.clientY };
    });

    // 鼠标释放
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // 滚轮缩放
    c.addEventListener('wheel', (e) => {
      this._markActivity();
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      this.scene.camera.targetZoom = Math.max(
        this.scene.camera.minZoom,
        Math.min(this.scene.camera.maxZoom, this.scene.camera.targetZoom + delta)
      );
      this._updateZoomDisplay();
    }, { passive: false });

    // 点击 — 交互热区检测
    c.addEventListener('click', (e) => {
      // 忽略拖拽后的点击
      if (this.isDragging) return;
      if (Math.abs(e.clientX - this.dragStart.x) > 3 ||
          Math.abs(e.clientY - this.dragStart.y) > 3) return;

      const rect = c.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const t = this.scene.getTransform();
      // 转换到场景坐标
      const sceneX = (clickX - rect.width / 2) / t.zoom - t.panX + rect.width / 2;
      const sceneY = (clickY - rect.height / 2) / t.zoom - t.panY + rect.height / 2;

      this._checkHotspots(sceneX, sceneY, rect.width, rect.height);
    });

    // 触屏支持
    c.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = c.getBoundingClientRect();
      const nx = (touch.clientX - rect.left) / rect.width;
      const ny = (touch.clientY - rect.top) / rect.height;
      this.scene.updateMouse(nx, ny);
    }, { passive: false });

    // 双击重置
    c.addEventListener('dblclick', () => {
      this.scene.resetCamera();
      this._updateZoomDisplay();
    });
  }

  _checkHotspots(sx, sy, w, h) {
    const offsetX = (this.scene.mouse.smoothX - 0.5) * 80 * 0.15 * 10 * 2.5;
    const offsetY = (this.scene.mouse.smoothY - 0.5) * 40 * 0.15 * 10 * 1.5;
    const hotspots = LayerRenderer.getHotspots(offsetX, offsetY);

    for (let hs of hotspots) {
      const dx = sx - hs.screenX;
      const dy = sy - hs.screenY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= hs.radius) {
        this._showPoem(hs.poem, hs.author);
        if (hs.type === 'waterfall') {
          this.ps.triggerBurst(sx, sy, 40);
        }
        return;
      }
    }

    // 点击空白处关闭诗句
    this._hidePoem();
  }

  _showPoem(text, author) {
    const card = document.getElementById('poem-card');
    const textEl = document.getElementById('poem-text');
    const authorEl = document.getElementById('poem-author');
    textEl.textContent = text;
    authorEl.textContent = author;
    card.classList.remove('hidden');
  }

  _hidePoem() {
    document.getElementById('poem-card').classList.add('hidden');
  }

  _updateZoomDisplay() {
    const z = this.scene.camera.targetZoom;
    document.getElementById('zoom-level').textContent = z.toFixed(1) + 'x';
  }

  /** 更新（每帧调用） */
  update() {
    this.scene.updateCamera();

    // 自动淡出提示
    const hint = document.getElementById('hint');
    if (hint && !hint.classList.contains('fading')) {
      setTimeout(() => hint.classList.add('fading'), 8000);
    }
  }

  /** 获取当前风力值 */
  getWindForce() {
    return this.windForce;
  }
}
