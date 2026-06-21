// main.js — 入口 & 渲染主循环（青绿山水交互画卷）

(function () {
  'use strict';

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  const scene = new Scene();
  const ps = new ParticleSystem();
  const w = () => window.innerWidth;
  const h = () => window.innerHeight;
  const cw = w(), ch = h();

  // 注册图层
  scene.addLayer('sky', 0, 0.01, (ctx, t, off, wh) => {
    LayerRenderer.drawSky(ctx, wh.w, wh.h, t, off);
  });

  scene.addLayer('farMountains', 1, 0.03, (ctx, t, off, wh) => {
    LayerRenderer.drawFarMountains(ctx, wh.w, wh.h, t, off);
  });

  scene.addLayer('midMountains', 2, 0.07, (ctx, t, off, wh) => {
    LayerRenderer.drawMidMountains(ctx, wh.w, wh.h, t, off);
  });

  scene.addLayer('nearMountains', 3, 0.15, (ctx, t, off, wh) => {
    LayerRenderer.drawNearMountains(ctx, wh.w, wh.h, t, off);
  });

  scene.addLayer('particles', 4, 0.04, (ctx, t, off, wh) => {
    ps.render(ctx, off, wh.w, wh.h);
  });

  ps.initClouds(cw, ch);
  ps.initBirds(cw, ch);
  ps.initPetals(cw, ch);

  const interaction = new InteractionManager(canvas, scene, ps);

  // 瀑布热区（中山主峰下方）
  LayerRenderer.addWaterfallHotspot(cw * 0.52, ch * 0.50);

  function render(timestamp) {
    const time = timestamp * 0.001;
    const cw = w(), ch = h();

    interaction.update();

    // 自动漫游 — 3秒无操作后缓慢横移画卷
    if (interaction.getIdleTime() > 3.0) {
      const autoPan = Math.sin(time * 0.12) * 50;
      scene.camera.targetX = autoPan * 0.4;
    }

    ctx.clearRect(0, 0, cw, ch);

    const t = scene.getTransform();

    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(t.zoom, t.zoom);
    ctx.translate(t.panX - cw / 2, t.panY - ch / 2);

    ps.update(cw, ch, time, interaction.getWindForce());

    for (let layer of scene.layers) {
      ctx.save();
      const offset = scene.computeLayerOffset(layer.parallaxFactor);
      layer.render(ctx, time, offset, { w: cw, h: ch });
      ctx.restore();
    }

    ctx.restore();

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  console.log('🏔️  青绿山水画卷已就绪');
  console.log('   🖱 移动鼠标 · 滚轮缩放 · 拖拽平移 · 点击楼阁/瀑布');
  console.log('   🖱 双击重置视角 · 闲置3秒自动漫游');
})();
