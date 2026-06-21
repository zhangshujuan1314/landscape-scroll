// layers.js — 程序化青绿山水绘制（仿原视频风格）

const LayerRenderer = {
  _hotspots: [],
  _time: 0,

  /** 青绿渐变天空 + 云雾 */
  drawSky(ctx, w, h, time, offset) {
    this._time = time;
    // 暖灰褐基调 + 淡青绿点缀 — 匹配原视频配色
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ded8ce');       // 浅灰米
    grad.addColorStop(0.18, '#d8d4c8');    // 淡暖灰
    grad.addColorStop(0.35, '#d0ccc0');    // 中暖灰
    grad.addColorStop(0.55, '#c8c0b0');    // 暖褐灰
    grad.addColorStop(0.75, '#c0b8a4');    // 赭石灰
    grad.addColorStop(1, '#b8ad98');       // 深赭
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 太阳 — 淡暖色（低饱和，匹配水墨风格）
    const sunX = w * 0.72 + offset.x * 0.3;
    const sunY = h * 0.18 + offset.y * 0.2;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 120);
    sunGrad.addColorStop(0, 'rgba(250, 242, 220, 0.85)');
    sunGrad.addColorStop(0.3, 'rgba(245, 232, 200, 0.45)');
    sunGrad.addColorStop(0.6, 'rgba(235, 218, 180, 0.12)');
    sunGrad.addColorStop(1, 'rgba(220, 200, 160, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);

    // 飘动云雾带
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 0.22 + time * 0.015 + offset.x * 0.002) % 1.2 - 0.1) * w;
      const cy = h * (0.22 + i * 0.06);
      ctx.fillStyle = 'rgba(220, 225, 215, 0.08)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.4, h * 0.025, -0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  /** 远山 — 青绿色调 */
  drawFarMountains(ctx, w, h, time, offset) {
    ctx.save();
    ctx.translate(offset.x * 1.0, offset.y * 0.5);

    const peaks = [
      { x: w * 0.12, y: h * 0.52, w: 360, h: 300, color: 'rgba(130,128,120,0.18)' },
      { x: w * 0.42, y: h * 0.45, w: 400, h: 340, color: 'rgba(120,125,118,0.24)' },
      { x: w * 0.72, y: h * 0.48, w: 320, h: 280, color: 'rgba(128,130,122,0.16)' },
    ];

    peaks.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      const baseY = p.y + p.h;
      ctx.moveTo(p.x - p.w * 0.5, baseY);
      ctx.bezierCurveTo(p.x - p.w * 0.3, p.y - 20, p.x - 0.08*p.w, p.y - 30, p.x, p.y);
      ctx.bezierCurveTo(p.x + 0.08*p.w, p.y - 20, p.x + 0.28*p.w, p.y + 10, p.x + p.w*0.5, baseY);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  },

  /** 中山 — 青绿主山体 + 瀑布 + 红树点缀 */
  drawMidMountains(ctx, w, h, time, offset) {
    ctx.save();
    ctx.translate(offset.x * 1.5, offset.y * 1.0);

    const mountains = [
      { cx: w * 0.22, baseY: h * 0.88, peakY: h * 0.32, mw: 340, name: 'left' },
      { cx: w * 0.52, baseY: h * 0.90, peakY: h * 0.22, mw: 420, name: 'center' },
      { cx: w * 0.80, baseY: h * 0.86, peakY: h * 0.36, mw: 300, name: 'right' },
    ];

    mountains.forEach(m => {
      const hw = m.mw * 0.5;
      // 低饱和山体渐变 — 水墨洗练风格
      const grad = ctx.createLinearGradient(m.cx, m.peakY, m.cx, m.baseY);
      grad.addColorStop(0, 'rgba(120,130,125,0.45)');
      grad.addColorStop(0.25, 'rgba(110,125,115,0.52)');
      grad.addColorStop(0.5, 'rgba(100,115,105,0.56)');
      grad.addColorStop(0.75, 'rgba(95,100,85,0.60)');
      grad.addColorStop(1, 'rgba(75,70,55,0.72)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(m.cx - hw, m.baseY);
      ctx.bezierCurveTo(m.cx - hw*0.75, m.baseY-70, m.cx - hw*0.25, m.peakY+50, m.cx, m.peakY);
      ctx.bezierCurveTo(m.cx + hw*0.2, m.peakY+40, m.cx + hw*0.65, m.baseY-60, m.cx + hw, m.baseY);
      ctx.closePath();
      ctx.fill();

      // 山体纹理
      ctx.strokeStyle = 'rgba(40,60,40,0.18)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const tx = m.cx - hw*0.5 + (hw) * (i/5);
        ctx.beginPath();
        ctx.moveTo(tx, m.peakY + (m.baseY-m.peakY)*0.28);
        ctx.lineTo(tx + 12, m.peakY + (m.baseY-m.peakY)*0.5);
        ctx.stroke();
      }
    });

    // 秋树 — 橙红色调，匹配原视频（低饱和）
    this.drawRedTree(ctx, w * 0.10, h * 0.54);
    this.drawRedTree(ctx, w * 0.38, h * 0.63);
    this.drawRedTree(ctx, w * 0.72, h * 0.57);
    this.drawRedTree(ctx, w * 0.88, h * 0.62);

    // 松树点缀
    this.drawPineTree(ctx, w * 0.32, h * 0.48);
    this.drawPineTree(ctx, w * 0.60, h * 0.53);

    // 瀑布 — 动画流水
    const fx = w * 0.52;
    const fy = h * 0.30;
    const fh = h * 0.32;
    const flowPhase = Math.sin(time * 2.5) * 3;

    // 瀑布主水流
    ctx.strokeStyle = 'rgba(230,240,245,0.50)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.bezierCurveTo(fx - 10 + flowPhase*0.3, fy + fh*0.3, fx + 8 + flowPhase*0.2, fy + fh*0.6, fx + flowPhase*0.1, fy + fh);
    ctx.stroke();

    // 瀑布高光线
    ctx.strokeStyle = 'rgba(255,255,252,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 2, fy + 2);
    ctx.bezierCurveTo(fx - 7 + flowPhase*0.3, fy + fh*0.3, fx + 5 + flowPhase*0.2, fy + fh*0.6, fx - 1 + flowPhase*0.1, fy + fh);
    ctx.stroke();

    // 瀑布底部水雾
    const mistY = fy + fh;
    for (let i = 0; i < 5; i++) {
      const mx = fx - 20 + i * 10 + flowPhase * (i % 2 ? 0.5 : -0.5);
      ctx.fillStyle = 'rgba(220,230,235,0.12)';
      ctx.beginPath();
      ctx.arc(mx, mistY, 8 + i * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 人物 — 小型剪影
    this.drawFigure(ctx, w * 0.16, h * 0.72);
    this.drawFigure(ctx, w * 0.68, h * 0.76);

    ctx.restore();
  },

  /** 红色秋树 */
  drawRedTree(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // 树干
    ctx.fillStyle = 'rgba(60,40,25,0.7)';
    ctx.fillRect(-2, -15, 4, 20);
    // 红叶树冠 — 多层红色团簇
    for (let i = 0; i < 4; i++) {
      const cx = (i - 1.5) * 6;
      const cy = -20 - i * 5;
      const r = 12 - i * 1.5;
      ctx.fillStyle = `rgba(${180+i*8},${80+i*8},${55+i*5},0.55)`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI*2);
      ctx.fill();
      // 亮部
      ctx.fillStyle = `rgba(${200+i*10},${95+i*10},${65+i*8},0.35)`;
      ctx.beginPath();
      ctx.arc(cx-2, cy-2, r*0.5, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  },

  /** 小型人物剪影 */
  drawFigure(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(40,30,20,0.55)';
    // 头
    ctx.beginPath();
    ctx.arc(0, -14, 3.5, 0, Math.PI*2);
    ctx.fill();
    // 身体
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-3, 4);
    ctx.lineTo(3, 4);
    ctx.closePath();
    ctx.fill();
    // 腿
    ctx.fillRect(-2, 4, 1.5, 6);
    ctx.fillRect(0.5, 4, 1.5, 6);
    ctx.restore();
  },

  /** 绘制松树 */
  drawPineTree(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(30,50,30,0.65)';
    ctx.fillRect(-2, -18, 4, 22);
    for (let i = 0; i < 3; i++) {
      const cy = -18 - i * 9;
      const cw = 15 - i * 3;
      ctx.beginPath();
      ctx.moveTo(0, cy - 8);
      ctx.lineTo(-cw, cy + 4);
      ctx.lineTo(cw, cy + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  /** 近景 — 浓墨山石 + 底部画面框 */
  drawNearMountains(ctx, w, h, time, offset) {
    ctx.save();
    ctx.translate(offset.x * 2.5, offset.y * 1.5);

    const rocks = [
      { x: w * 0.05, y: h * 0.78, mw: 240, h: 170, a: 0.85 },
      { x: w * 0.94, y: h * 0.76, mw: 220, h: 175, a: 0.80 },
      { x: w * 0.48, y: h * 0.87, mw: 280, h: 110, a: 0.72 },
    ];

    rocks.forEach(r => {
      ctx.fillStyle = `rgba(28,22,16,${r.a})`;
      ctx.beginPath();
      ctx.moveTo(r.x - r.mw*0.5, h);
      ctx.bezierCurveTo(r.x - r.mw*0.35, r.y+10, r.x - r.mw*0.08, r.y - 25, r.x, r.y - 5);
      ctx.bezierCurveTo(r.x + r.mw*0.08, r.y - 20, r.x + r.mw*0.3, r.y + 15, r.x + r.mw*0.5, h);
      ctx.closePath();
      ctx.fill();
    });

    // 楼阁
    this.drawPavilion(ctx, w * 0.26, h * 0.66);
    ctx.restore();

    // 底部标题文字（在最外层，不受近景变换影响）
    this.drawTitle(ctx, w, h, time);
  },

  /** 楼阁 */
  drawPavilion(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(60,45,30,0.82)';
    ctx.fillRect(-24, -4, 48, 14);
    ctx.fillStyle = 'rgba(130,55,30,0.78)';
    ctx.fillRect(-16, -42, 5, 38);
    ctx.fillRect(11, -42, 5, 38);
    ctx.fillStyle = 'rgba(40,32,22,0.88)';
    ctx.beginPath();
    ctx.moveTo(-30, -42);
    ctx.lineTo(-20, -52);
    ctx.bezierCurveTo(-10, -58, 10, -58, 20, -52);
    ctx.lineTo(30, -42);
    ctx.closePath();
    ctx.fill();
    // 飞檐
    ctx.strokeStyle = 'rgba(50,40,28,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-30, -42);
    ctx.quadraticCurveTo(-34, -48, -32, -45);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, -42);
    ctx.quadraticCurveTo(34, -48, 32, -45);
    ctx.stroke();
    ctx.restore();

    // 热区
    if (!LayerRenderer._hotspotsInitialized) {
      LayerRenderer._hotspotsInitialized = true;
      LayerRenderer._hotspots.push({
        type: 'pavilion', x, y, radius: 38,
        poem: '庐山秀出南斗傍，屏风九叠云锦张。',
        author: '—— 李白《庐山谣寄卢侍御虚舟》',
      });
    }
  },

  /** 底部标题文字 */
  drawTitle(ctx, w, h, time) {
    const alpha = 0.55 + Math.sin(time * 0.8) * 0.05;
    ctx.save();
    ctx.fillStyle = `rgba(40,30,20,${alpha})`;
    ctx.font = `${Math.max(14, w*0.018)}px "STSong","SimSun","Songti SC",serif`;
    ctx.textAlign = 'center';
    ctx.fillText('中国名山大川 · 千里江山图卷', w/2, h - 26);

    ctx.fillStyle = `rgba(60,45,30,${alpha*0.7})`;
    ctx.font = `${Math.max(10, w*0.012)}px "STSong","SimSun","Songti SC",serif`;
    ctx.fillText('青绿山水 · 动画纪录片', w/2, h - 8);
    ctx.restore();
  },

  getHotspots(offsetX, offsetY) {
    return (this._hotspots || []).map(h => ({
      ...h,
      screenX: h.x + offsetX,
      screenY: h.y + offsetY,
    }));
  },

  addWaterfallHotspot(x, y) {
    if (!this._hotspots) this._hotspots = [];
    this._hotspots.push({
      type: 'waterfall', x, y, radius: 32,
      poem: '飞流直下三千尺，疑是银河落九天。',
      author: '—— 李白《望庐山瀑布》',
    });
  },
};
