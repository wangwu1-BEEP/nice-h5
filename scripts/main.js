/* ========================================
   纳爱斯·根源修护力 · 全新交互逻辑
   ======================================== */
document.addEventListener('DOMContentLoaded', function(){
'use strict';

  /* ===== 全局状态 ===== */
  const PAGES = document.querySelectorAll('.page');
  const TOTAL = PAGES.length;
  let currentPage = 0;
  let isTransitioning = false;

  /* ===== 页面滑动切换 ===== */
  let touchStartY = 0, touchStartX = 0, touchStartTime = 0;

  function goToPage(idx) {
    if (idx < 0 || idx >= TOTAL || idx === currentPage || isTransitioning) return;
    isTransitioning = true;
    PAGES[currentPage].classList.remove('active');
    PAGES[idx].classList.add('active');
    currentPage = idx;
    updateNav();
    triggerPageEnter(idx);
    setTimeout(() => { isTransitioning = false; }, 900);
  }

  function updateNav() {
    document.querySelectorAll('.nav-dot').forEach((d,i) => {
      d.classList.toggle('active', i === currentPage);
    });
  }

  // 创建导航
  const nav = document.getElementById('pageNav');
  if (nav) {
    for (let i = 0; i < TOTAL; i++) {
      const dot = document.createElement('button');
      dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goToPage(i));
      nav.appendChild(dot);
    }
  }

  // 触摸滑动
  document.addEventListener('touchstart', e => {
    if (isExcluded(e.target)) return;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    touchStartTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (isExcluded(e.target)) return;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dt = Date.now() - touchStartTime;
    const absDy = Math.abs(dy), absDx = Math.abs(dx);
    if (absDx > absDy * 1.2) return; // 横向手势不翻页
    if ((absDy > 30 && dt < 1200) || absDy > 80) {
      if (dy < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // 滚轮
  let wheelCooldown = false;
  document.addEventListener('wheel', e => {
    if (wheelCooldown || isExcluded(e.target)) return;
    wheelCooldown = true;
    setTimeout(() => wheelCooldown = false, 1200);
    if (e.deltaY > 20) goToPage(currentPage + 1);
    else if (e.deltaY < -20) goToPage(currentPage - 1);
  }, { passive: true });

  // 排除交互区域
  function isExcluded(el) {
    const ids = ['battleGrid','endoscopeScene','brushArea','parallelHandle','chainContainer','battleResult'];
    let node = el;
    while (node && node !== document) {
      if (ids.includes(node.id) || node.classList.contains('battle-cell') || node.classList.contains('battle-start-btn') || node.classList.contains('br-retry') || node.classList.contains('cause-dot')) return true;
      node = node.parentElement;
    }
    return false;
  }

  /* ===== 页面入场触发 ===== */
  const pageEntered = new Set();
  function triggerPageEnter(idx) {
    if (pageEntered.has(idx)) return;
    pageEntered.add(idx);
    switch(idx) {
      case 0: initOpening(); break;
      case 1: initEndoscope(); break;
      case 4: initCauses(); break;
      case 5: initChain(); break;
      case 7: animateDataCards(); break;
    }
  }

  /* ========================================
     节点1：呼吸开屏
     ======================================== */
  function initOpening() {
    const opening = document.getElementById('page-opening');
    let pressed = false;
    opening.addEventListener('pointerdown', () => {
      if (currentPage !== 0) return;
      pressed = true;
      opening.classList.add('pressing');
    });
    opening.addEventListener('pointerup', () => {
      if (pressed && currentPage === 0) {
        pressed = false;
        goToPage(1);
      }
    });
  }

  /* ========================================
     节点2：口腔内窥镜
     ======================================== */
  function initEndoscope() {
    const scene = document.getElementById('endoscopeScene');
    const hiValue = document.getElementById('healthIndex');
    let healthIdx = 100;
    let foundProblems = new Set();
    let sceneX = 0, sceneY = 0;
    let dragging = false, dragStartX = 0, dragStartY = 0, sceneStartX = 0, sceneStartY = 0;

    // 拖动内窥镜探头
    scene.addEventListener('pointerdown', e => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const t = scene.style.transform.match(/translate\((.+?)px,\s*(.+?)px\)/);
      sceneStartX = t ? parseFloat(t[1]) : 0;
      sceneStartY = t ? parseFloat(t[2]) : 0;
      scene.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      const nx = Math.max(-100, Math.min(100, sceneStartX + dx));
      const ny = Math.max(-100, Math.min(100, sceneStartY + dy));
      scene.style.transform = `translate(${nx}px, ${ny}px)`;
      sceneX = nx; sceneY = ny;
      checkProblems(nx, ny);
    });
    scene.addEventListener('pointerup', () => { dragging = false; });

    function checkProblems(x, y) {
      // 牙龈问题区
      if (x < -30 && y > 10 && !foundProblems.has('gum')) {
        revealProblem('gum', -20, 20);
      }
      // 菌斑区
      if (Math.abs(x) < 30 && y > 0 && !foundProblems.has('plaque')) {
        revealProblem('plaque', 10, -10);
      }
      // 牙根区
      if (x > 30 && y > 5 && !foundProblems.has('root')) {
        revealProblem('root', 40, 15);
      }
    }

    function revealProblem(name, offX, offY) {
      foundProblems.add(name);
      const fx = document.getElementById('fx' + name.charAt(0).toUpperCase() + name.slice(1));
      if (fx) {
        fx.style.left = `calc(50% + ${offX}px)`;
        fx.style.top = `calc(50% + ${offY}px)`;
        fx.classList.add('revealed');
      }
      healthIdx -= 25;
      hiValue.textContent = healthIdx;
      hiValue.className = 'hi-value' + (healthIdx <= 50 ? ' danger' : healthIdx <= 75 ? ' warning' : '');
      if (foundProblems.size === 3) {
        setTimeout(() => goToPage(2), 1500);
      }
    }
  }

  /* ========================================
     节点3：深潜牙根
     ======================================== */
  (function initDeepdive() {
    const layers = document.querySelectorAll('.dd-layer');
    const fill = document.getElementById('ddDepthFill');
    let currentDepth = 0;
    const maxDepth = 3; // 0-3 四层
    let lastPinchDist = 0;

    function setDepth(d) {
      d = Math.max(0, Math.min(3, d));
      if (d === currentDepth) return;
      layers[currentDepth].classList.remove('active');
      layers[d].classList.add('active');
      currentDepth = d;
      fill.style.height = (d / 3 * 100) + '%';
      if (d === 3) {
        const reveal = layers[3].querySelector('.dd-root-reveal');
        if (reveal) reveal.style.opacity = '1';
        setTimeout(() => goToPage(3), 2500);
      }
    }

    // 双指捏合
    document.getElementById('page-deepdive').addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    document.getElementById('page-deepdive').addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastPinchDist > 0) {
          const delta = lastPinchDist - dist;
          if (delta > 30) { setDepth(currentDepth + 1); lastPinchDist = dist; }
        }
        lastPinchDist = dist;
      }
    }, { passive: true });

    // 滚轮
    document.getElementById('page-deepdive').addEventListener('wheel', e => {
      if (e.deltaY > 15) setDepth(currentDepth + 1);
    }, { passive: true });

    // 双击
    document.getElementById('page-deepdive').addEventListener('dblclick', () => {
      setDepth(currentDepth + 1);
    });
  })();

  /* ========================================
     节点4：病因剧场
     ======================================== */
  function initCauses() {
    const acts = document.querySelectorAll('.cause-act');
    const dots = document.querySelectorAll('.cause-dot');
    let currentAct = 0;
    let autoTimer = null;
    let isPaused = false;

    function showAct(idx) {
      acts.forEach(a => a.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      acts[idx].classList.add('active');
      dots[idx].classList.add('active');
      currentAct = idx;
    }

    dots.forEach(d => {
      d.addEventListener('click', () => {
        clearInterval(autoTimer);
        showAct(parseInt(d.dataset.act) - 1);
        startAuto();
      });
    });

    // 按住暂停
    const stage = document.getElementById('causesStage');
    stage.addEventListener('pointerdown', () => { isPaused = true; });
    stage.addEventListener('pointerup', () => { isPaused = false; });

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (isPaused) return;
        const next = (currentAct + 1) % 4;
        showAct(next);
        if (next === 0) {
          clearInterval(autoTimer);
          setTimeout(() => goToPage(4), 2000);
        }
      }, 3500);
    }
    startAuto();
  }

  /* ========================================
     节点5：根源解码链
     ======================================== */
  function initChain() {
    const nodes = document.querySelectorAll('.chain-node');
    const lines = document.querySelectorAll('.chain-line');
    const conclusion = document.querySelector('.chain-conclusion');
    let currentStep = 0;

    function lightStep(step) {
      if (step >= nodes.length) {
        conclusion.classList.add('show');
        setTimeout(() => goToPage(5), 2000);
        return;
      }
      nodes[step].classList.add('lit');
      if (step > 0) lines[step - 1].classList.add('lit');
      currentStep = step;
    }

    // 自动播放
    let step = 0;
    const chainTimer = setInterval(() => {
      lightStep(step);
      step++;
      if (step > nodes.length) clearInterval(chainTimer);
    }, 1200);

    // 反向拖动（简单实现：点击已亮节点取消后面的）
    nodes.forEach((n, i) => {
      n.addEventListener('click', () => {
        if (!n.classList.contains('lit')) return;
        for (let j = i + 1; j < nodes.length; j++) {
          nodes[j].classList.remove('lit');
        }
        for (let j = i; j < lines.length; j++) {
          lines[j].classList.remove('lit');
        }
        conclusion.classList.remove('show');
        currentStep = i;
        // 重新自动播放
        clearInterval(chainTimer);
        let s = i + 1;
        const reTimer = setInterval(() => {
          lightStep(s);
          s++;
          if (s > nodes.length) clearInterval(reTimer);
        }, 1200);
      });
    });
  }

  /* ========================================
     节点6：产品降临
     ======================================== */
  (function initDescent() {
    const product = document.getElementById('descentProduct');
    const paste = document.getElementById('descentPaste');
    const cracks = document.getElementById('descentCracks');
    let descended = false;

    // 当进入此页时触发降临
    const observer = new MutationObserver(() => {
      if (document.getElementById('page-descent').classList.contains('active') && !descended) {
        descended = true;
        setTimeout(() => {
          product.classList.add('descended');
          setTimeout(() => paste.classList.add('flowing'), 2000);
          setTimeout(() => cracks.classList.add('healing'), 3000);
        }, 500);
      }
    });
    observer.observe(document.getElementById('page-descent'), { attributes: true, attributeFilter: ['class'] });

    // 手指滑动加速
    let slideProgress = 0;
    document.getElementById('page-descent').addEventListener('touchmove', e => {
      const touch = e.touches[0];
      if (touch.clientY < window.innerHeight * 0.5) {
        slideProgress = Math.min(1, slideProgress + 0.05);
        if (slideProgress >= 1) cracks.classList.add('healing');
      }
    }, { passive: true });
  })();

  /* ========================================
     节点7：修复可视化
     ======================================== */
  (function initRepair() {
    const layers = document.querySelectorAll('.repair-layer');
    const glow = document.getElementById('repairGlow');
    const complete = document.getElementById('repairComplete');
    let currentLayer = 0;
    let repairDone = false;

    function repairLayer(idx) {
      if (idx >= layers.length) return;
      layers[idx].classList.add('active');
      const bar = document.getElementById('rlBar' + (idx + 1));
      let progress = 0;
      const interval = setInterval(() => {
        progress += 2;
        if (bar) bar.style.width = progress + '%';
        if (progress >= 100) {
          clearInterval(interval);
          layers[idx].classList.add('repaired');
          currentLayer = idx + 1;
          if (currentLayer < layers.length) {
            setTimeout(() => repairLayer(currentLayer), 600);
          } else {
            // 全部修复完成
            glow.classList.add('complete');
            complete.classList.add('show');
            repairDone = true;
            setTimeout(() => goToPage(7), 2500);
          }
        }
      }, 40);
    }

    // 双指张开加速修复
    let lastSpreadDist = 0;
    document.getElementById('page-repair').addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        lastSpreadDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    document.getElementById('page-repair').addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (dist - lastSpreadDist > 20 && !repairDone) {
          // 加速：直接完成当前层
          const bar = document.getElementById('rlBar' + (currentLayer + 1));
          if (bar) bar.style.width = '100%';
        }
        lastSpreadDist = dist;
      }
    }, { passive: true });

    // 进入修复页时启动
    const observer = new MutationObserver(() => {
      if (document.getElementById('page-repair').classList.contains('active') && !repairDone) {
        setTimeout(() => repairLayer(0), 800);
      }
    });
    observer.observe(document.getElementById('page-repair'), { attributes: true, attributeFilter: ['class'] });
  })();

  /* ========================================
     节点8：3D数据立体墙
     ======================================== */
  function animateDataCards() {
    const cards = document.querySelectorAll('.data-card-v3');
    cards.forEach(card => {
      const target = parseInt(card.dataset.target);
      const digit = card.querySelector('.dc3-digit');
      let current = 0;
      const duration = 2000;
      const start = Date.now();
      const tick = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        current = Math.round(eased * target);
        digit.textContent = current;
        if (progress < 1) requestAnimationFrame(tick);
      };
      setTimeout(tick, 300);

      // 翻转
      card.addEventListener('click', () => {
        card.classList.toggle('flipped');
      });
    });
  }

  /* ========================================
     节点9：牙菌斑防御战
     ======================================== */
  (function initBattle() {
    const grid = document.getElementById('battleGrid');
    const scoreEl = document.getElementById('battleScore');
    const timerEl = document.getElementById('battleTimer');
    const startBtn = document.getElementById('battleStartBtn');
    const resultEl = document.getElementById('battleResult');
    const waveStatus = document.getElementById('waveStatus');
    const waveCooldownEl = document.getElementById('waveCooldown');
    const cdTimeEl = document.getElementById('cdTime');

    let score = 0, timeLeft = 25, gameActive = false, timer = null;
    let waveCooldown = false, waveCpTimer = null;

    // 3种菌斑SVG（不规则有机形状）
    const plaqueSVGs = [
      `<svg viewBox="0 0 40 40"><path d="M12,8 Q18,4 24,8 Q30,6 32,14 Q36,20 30,26 Q28,34 20,32 Q12,36 8,28 Q4,20 8,14 Z" fill="#C4A000" opacity="0.8"/></svg>`,
      `<svg viewBox="0 0 40 40"><path d="M10,10 Q16,4 22,10 Q30,8 32,16 Q36,24 28,28 Q22,34 14,30 Q6,26 8,18 Z" fill="#8B6914" opacity="0.8"/></svg>`,
      `<svg viewBox="0 0 40 40"><path d="M14,6 Q22,2 28,10 Q34,16 30,24 Q28,34 18,32 Q8,30 6,20 Q4,12 10,8 Z" fill="#D4A017" opacity="0.8"/></svg>`
    ];

    // 牙齿SVG
    const toothSVG = `<svg viewBox="0 0 40 50"><path d="M20,4 C14,4 8,10 7,18 C6,26 9,32 11,38 C13,42 16,46 20,46 C24,46 27,42 29,38 C31,32 34,26 33,18 C32,10 26,4 20,4 Z" fill="#FFF" stroke="#E0E0E0" stroke-width="0.5"/></svg>`;

    // 构建3x3网格
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'battle-cell';
      cell.innerHTML = `<div class="cell-tooth">${toothSVG}</div><div class="plaque-shape"></div>`;
      cell.addEventListener('click', () => onCellClick(cell));
      cell.addEventListener('pointerdown', () => onCellHold(cell));
      grid.appendChild(cell);
    }

    function spawnPlaque() {
      if (!gameActive) return;
      const empty = [...grid.children].filter(c => !c.classList.contains('has-plaque'));
      if (empty.length === 0) return;
      const cell = empty[Math.floor(Math.random() * empty.length)];
      const plaque = cell.querySelector('.plaque-shape');
      plaque.innerHTML = plaqueSVGs[Math.floor(Math.random() * plaqueSVGs.length)];
      cell.classList.add('has-plaque');
    }

    function onCellClick(cell) {
      if (!gameActive || !cell.classList.contains('has-plaque')) return;
      cell.classList.remove('has-plaque');
      cell.classList.add('repairing');
      setTimeout(() => cell.classList.remove('repairing'), 400);
      score++;
      scoreEl.textContent = score;
    }

    let holdTimer = null;
    function onCellHold(cell) {
      if (!gameActive || waveCooldown) return;
      holdTimer = setTimeout(() => {
        // 释放修复波：消灭所有菌斑
        if (!gameActive) return;
        [...grid.children].forEach(c => {
          if (c.classList.contains('has-plaque')) {
            c.classList.remove('has-plaque');
            c.classList.add('repairing');
            setTimeout(() => c.classList.remove('repairing'), 400);
            score++;
          }
        });
        scoreEl.textContent = score;
        waveCooldown = true;
        waveStatus.textContent = '修复波已释放';
        let cd = 8;
        waveCooldownEl.style.display = 'block';
        cdTimeEl.textContent = cd;
        waveCpTimer = setInterval(() => {
          cd--;
          cdTimeEl.textContent = cd;
          if (cd <= 0) {
            clearInterval(waveCpTimer);
            waveCooldown = false;
            waveStatus.textContent = '';
            waveCooldownEl.style.display = 'none';
          }
        }, 1000);
      }, 800);
    }

    document.addEventListener('pointerup', () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    });

    startBtn.addEventListener('click', startGame);

    function startGame() {
      score = 0; timeLeft = 25; gameActive = true;
      scoreEl.textContent = '0';
      timerEl.textContent = '25';
      startBtn.style.display = 'none';
      resultEl.style.display = 'none';
      [...grid.children].forEach(c => c.classList.remove('has-plaque','repairing'));

      timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0) endGame();
      }, 1000);

      // 菌斑生成
      const spawnTimer = setInterval(() => {
        if (!gameActive) { clearInterval(spawnTimer); return; }
        spawnPlaque();
        if (Math.random() > 0.5) spawnPlaque();
      }, 1200);
    }

    function endGame() {
      gameActive = false;
      clearInterval(timer);
      resultEl.style.display = 'flex';
      resultEl.querySelector('.br-score').textContent = '修复 ' + score + ' 处';
      const evalText = score >= 10 ? '口腔卫士！' : score >= 6 ? '不错的防御！' : '还需努力！';
      resultEl.querySelector('.br-eval').textContent = evalText;
    }

    resultEl.querySelector('.br-retry').addEventListener('click', () => {
      resultEl.style.display = 'none';
      startBtn.style.display = 'inline-block';
    });
  })();

  /* ========================================
     节点10：刷牙实验室
     ======================================== */
  (function initBrush() {
    const area = document.getElementById('brushArea');
    const canvas = document.getElementById('brushFoamCanvas');
    const progFill = document.getElementById('brushProgFill');
    const percentEl = document.getElementById('brushPercent');
    const toothPath = document.getElementById('bigToothPath');
    const gumPath = document.getElementById('bigGumPath');
    const ctx = canvas.getContext('2d');
    let cleanPercent = 0;
    let foams = [];

    function resizeCanvas() {
      canvas.width = area.offsetWidth;
      canvas.height = area.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 泡沫粒子
    class Foam {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.r = Math.random() * 8 + 4;
        this.life = 1;
        this.decay = 0.01 + Math.random() * 0.02;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
      }
      update() {
        this.life -= this.decay;
        this.x += this.vx;
        this.y += this.vy;
        this.r *= 0.995;
      }
      draw(c) {
        c.beginPath();
        c.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        c.fillStyle = `rgba(255,255,255,${this.life * 0.6})`;
        c.fill();
      }
    }

    function animFoam() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      foams = foams.filter(f => f.life > 0);
      foams.forEach(f => { f.update(); f.draw(ctx); });
      requestAnimationFrame(animFoam);
    }
    animFoam();

    function onBrushMove(x, y) {
      const rect = area.getBoundingClientRect();
      const cx = x - rect.left;
      const cy = y - rect.top;
      // 生成泡沫
      for (let i = 0; i < 3; i++) {
        foams.push(new Foam(cx + (Math.random()-0.5)*20, cy + (Math.random()-0.5)*20));
      }
      // 增加清洁度
      cleanPercent = Math.min(100, cleanPercent + 0.5);
      progFill.style.width = cleanPercent + '%';
      percentEl.textContent = Math.round(cleanPercent) + '%';

      // 牙齿颜色变化
      const yellow = Math.max(0, 1 - cleanPercent / 100);
      const g = Math.round(245 - yellow * 30);
      const b = Math.round(225 - yellow * 90);
      toothPath.setAttribute('fill', `rgb(255,${g},${b})`);

      // 牙龈颜色变化
      const redFade = Math.max(0.3, 1 - cleanPercent / 150);
      gumPath.setAttribute('fill', `rgba(${Math.round(232*redFade)},${Math.round(160 + (100-cleanPercent)*0.3)},${Math.round(160 + (100-cleanPercent)*0.5)},0.6)`);

      if (cleanPercent >= 80) {
        toothPath.style.filter = 'drop-shadow(0 0 8px rgba(45,184,123,.4))';
      }
    }

    area.addEventListener('touchmove', e => {
      e.preventDefault();
      onBrushMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    area.addEventListener('mousemove', e => {
      if (e.buttons) onBrushMove(e.clientX, e.clientY);
    });
  })();

  /* ========================================
     节点11：平行世界
     ======================================== */
  (function initParallel() {
    const container = document.querySelector('.parallel-container');
    const divider = document.getElementById('parallelDivider');
    let dragging = false;

    function setSplit(percent) {
      percent = Math.max(20, Math.min(80, percent));
      divider.style.left = percent + '%';
      container.querySelector('.parallel-left').style.width = percent + '%';
      container.querySelector('.parallel-right').style.width = (100 - percent) + '%';
    }

    divider.addEventListener('pointerdown', e => {
      dragging = true;
      divider.setPointerCapture(e.pointerId);
    });
    divider.addEventListener('pointermove', e => {
      if (!dragging) return;
      const rect = container.getBoundingClientRect();
      setSplit((e.clientX - rect.left) / rect.width * 100);
    });
    divider.addEventListener('pointerup', () => { dragging = false; });
  })();

  /* ========================================
     节点12：笑容涟漪
     ======================================== */
  (function initSmile() {
    const canvas = document.getElementById('smileCanvas');
    const arc = document.getElementById('smileArc');
    const brand = document.getElementById('smileBrand');
    const smilePage = document.getElementById('page-smile');
    let ripples = [];
    let clickCount = 0;
    let brandShown = false;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Ripple {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.r = 0;
        this.maxR = 120;
        this.life = 1;
      }
      update() {
        this.r += 2;
        this.life = 1 - this.r / this.maxR;
      }
      draw(c) {
        c.beginPath();
        c.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        c.strokeStyle = `rgba(45,184,123,${this.life * 0.5})`;
        c.lineWidth = 2;
        c.stroke();
      }
    }

    function animRipples() {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ripples = ripples.filter(r => r.life > 0);
      ripples.forEach(r => { r.update(); r.draw(ctx); });
      requestAnimationFrame(animRipples);
    }
    animRipples();

    smilePage.addEventListener('click', e => {
      if (currentPage !== 11) return;
      const rect = smilePage.getBoundingClientRect();
      ripples.push(new Ripple(e.clientX - rect.left, e.clientY - rect.top));
      clickCount++;
      // 逐渐点亮笑容弧线
      const brightness = Math.min(1, clickCount / 8);
      arc.style.stroke = `rgba(255,215,0,${0.15 + brightness * 0.85})`;
      arc.style.strokeWidth = (4 + brightness * 3) + 'px';
      if (brightness >= 0.5) arc.classList.add('lit');
      // 完全点亮后展示品牌
      if (clickCount >= 10 && !brandShown) {
        brandShown = true;
        brand.style.opacity = '1';
        arc.style.stroke = 'rgba(255,215,0,1)';
        arc.style.filter = 'drop-shadow(0 0 15px rgba(255,215,0,.6))';
      }
    });
  })();

  /* ========================================
     全局氛围粒子
     ======================================== */
  (function initAmbient() {
    const canvas = document.getElementById('ambientCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 10;
        this.r = Math.random() * 2 + 1;
        this.speed = Math.random() * 0.5 + 0.2;
        this.opacity = Math.random() * 0.3 + 0.1;
        this.drift = (Math.random() - 0.5) * 0.5;
      }
      update() {
        this.y -= this.speed;
        this.x += Math.sin(this.y * 0.01) * this.drift;
        if (this.y < -10) this.reset();
      }
      draw(c) {
        const gradient = c.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 3);
        gradient.addColorStop(0, `rgba(45,184,123,${this.opacity})`);
        gradient.addColorStop(1, 'rgba(45,184,123,0)');
        c.beginPath();
        c.arc(this.x, this.y, this.r * 3, 0, Math.PI * 2);
        c.fillStyle = gradient;
        c.fill();
      }
    }

    for (let i = 0; i < 20; i++) {
      const p = new Particle();
      p.y = Math.random() * canvas.height; // 初始分散
      particles.push(p);
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(ctx); });
      requestAnimationFrame(animate);
    }
    animate();
  })();

  /* ===== 初始化 ===== */
  PAGES[0].classList.add('active');
  triggerPageEnter(0);

});
