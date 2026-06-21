// particles.js — 粒子系统（云雾、飞鸟、落花）

class ParticleSystem {
  constructor() {
    this.clouds = [];
    this.birds = [];
    this.petals = [];
    this.burstParticles = [];
  }

  /** 初始化云雾粒子 */
  initClouds(w, h, count = 180) {
    this.clouds = [];
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: Math.random() * w,
        y: h * 0.1 + Math.random() * h * 0.4,
        radius: 20 + Math.random() * 55,
        alpha: 0.02 + Math.random() * 0.07,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        speed: 0.003 + Math.random() * 0.008,
        life: 1.0,
      });
    }
  }

  /** 初始化飞鸟 */
  initBirds(w, h, count = 6) {
    this.birds = [];
    for (let i = 0; i < count; i++) {
      this.birds.push({
        x: Math.random() * w,
        y: h * 0.15 + Math.random() * h * 0.25,
        vx: 0.3 + Math.random() * 0.6,
        vy: (Math.random() - 0.5) * 0.2,
        size: 6 + Math.random() * 6,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.06 + Math.random() * 0.04,
      });
    }
  }

  /** 初始化落花 */
  initPetals(w, h, count = 40) {
    this.petals = [];
    for (let i = 0; i < count; i++) {
      this.resetPetal(w, h, Math.random() > 0.5);
    }
  }

  resetPetal(w, h, startMid = false) {
    return {
      x: startMid ? w * (0.3 + Math.random() * 0.4) : Math.random() * w,
      y: startMid ? h * 0.4 + Math.random() * 0.2 : -10 - Math.random() * 100,
      size: 3 + Math.random() * 5,
      alpha: 0.4 + Math.random() * 0.5,
      // 物理参数
      vx: (Math.random() - 0.5) * 0.5,
      vy: 0.3 + Math.random() * 0.8,
      gravity: 0.01 + Math.random() * 0.02,
      wind: (Math.random() - 0.5) * 0.3,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      life: 1.0,
      color: this.petalColors[Math.floor(Math.random() * this.petalColors.length)],
    };
  }

  petalColors = [
    'rgba(220, 140, 140, _A_)',
    'rgba(230, 160, 150, _A_)',
    'rgba(240, 180, 160, _A_)',
    'rgba(210, 130, 130, _A_)',
    'rgba(245, 190, 170, _A_)',
  ];

  /** 更新所有粒子 */
  update(w, h, time, windForce = 0) {
    // 云雾
    for (let c of this.clouds) {
      c.x += c.vx + Math.sin(time * c.speed + c.phase) * 0.15 + windForce * 0.3;
      c.y += c.vy + Math.cos(time * c.speed * 1.3 + c.phase) * 0.06;
      if (c.x > w + 60) c.x = -60;
      if (c.x < -60) c.x = w + 60;
      if (c.y > h * 0.55) c.y = h * 0.1;
      if (c.y < h * 0.05) c.y = h * 0.5;
    }

    // 飞鸟
    for (let b of this.birds) {
      b.x += b.vx + windForce * 0.5;
      b.y += b.vy + Math.sin(time * 0.005 + b.wingPhase) * 0.15;
      b.wingPhase += b.wingSpeed;
      if (b.x > w + 30) b.x = -30;
      if (b.x < -30) b.x = w + 30;
      if (b.y < h * 0.05) b.y = h * 0.05;
      if (b.y > h * 0.4) b.y = h * 0.4;
    }

    // 落花
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.vy += p.gravity;
      p.vx += p.wind * 0.02 + windForce * 0.02;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life -= 0.00015;
      if (p.y > h + 20 || p.life <= 0) {
        this.petals[i] = this.resetPetal(w, h, false);
      }
    }

    // 爆发粒子（瀑布点击触发）
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const bp = this.burstParticles[i];
      bp.x += bp.vx;
      bp.y += bp.vy;
      bp.vy += 0.05;
      bp.alpha -= 0.008;
      if (bp.alpha <= 0) this.burstParticles.splice(i, 1);
    }
  }

  /** 触发爆发粒子（瀑布水花） */
  triggerBurst(x, y, count = 30) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.5 + Math.random() * 3;
      this.burstParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        radius: 1.5 + Math.random() * 3,
        alpha: 0.7 + Math.random() * 0.3,
      });
    }
  }

  /** 渲染所有粒子 */
  render(ctx, offset, w, h) {
    // 云雾
    for (let c of this.clouds) {
      ctx.beginPath();
      const grad = ctx.createRadialGradient(c.x + offset.x, c.y + offset.y, 0,
        c.x + offset.x, c.y + offset.y, c.radius);
      grad.addColorStop(0, `rgba(240, 235, 225, ${c.alpha * 1.3})`);
      grad.addColorStop(0.5, `rgba(230, 225, 215, ${c.alpha})`);
      grad.addColorStop(1, 'rgba(220, 215, 205, 0)');
      ctx.fillStyle = grad;
      ctx.arc(c.x + offset.x, c.y + offset.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 飞鸟
    for (let b of this.birds) {
      const bx = b.x + offset.x;
      const by = b.y + offset.y;
      const wingFlap = Math.sin(b.wingPhase) * 4;
      ctx.strokeStyle = 'rgba(50, 45, 38, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx - b.size * 0.8, by + wingFlap);
      ctx.quadraticCurveTo(bx - b.size * 0.3, by - b.size * 0.4 + wingFlap, bx, by);
      ctx.quadraticCurveTo(bx + b.size * 0.3, by - b.size * 0.4 - wingFlap, bx + b.size * 0.8, by - wingFlap);
      ctx.stroke();
    }

    // 落花
    for (let p of this.petals) {
      ctx.save();
      ctx.translate(p.x + offset.x, p.y + offset.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color.replace('_A_', String(p.alpha));
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 爆发粒子
    for (let bp of this.burstParticles) {
      ctx.fillStyle = `rgba(220, 230, 240, ${bp.alpha})`;
      ctx.beginPath();
      ctx.arc(bp.x + offset.x, bp.y + offset.y, bp.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
