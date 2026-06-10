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
    const ids = ['battleGrid','endoscopeScene','brushArea','pmDivider','pmClipGood','chainContainer','battleResult','familyScroll','labBottles','dataWall'];
    let node = el;
    while (node && node !== document) {
      if (ids.includes(node.id) || node.classList.contains('battle-cell') || node.classList.contains('battle-start-btn') || node.classList.contains('br-retry') || node.classList.contains('cause-dot') || node.classList.contains('lab-bottle') || node.classList.contains('fd') || node.classList.contains('data-card-v3') || node.classList.contains('pm-divider-handle') || node.classList.contains('dd-dot') || node.classList.contains('dd-next-btn')) return true;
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
      case 0: initHome(); break;
      case 1: initOpening(); break;
      case 2: initEndoscope(); break;
      case 4: initCauses(); break;
      case 5: initChain(); break;
      case 7: initLab(); break;
      case 9: animateDataCards(); break;
      case 13: initFamily(); break;
      case 14: break; // brand page - timeline only, no dynamic init needed
      case 15: initSmileTrigger(); break;
    }
  }

  /* ===== 工具函数 ===== */
  function safeInit(name, fn) { try { fn(); } catch(e) { console.error('[init]', name, e); } }

  /* ========================================
     节点0：品牌首页
     ======================================== */
  function initHome() {
    const canvas = document.getElementById('homeLeafCanvas');
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width || window.innerWidth;
    canvas.height = rect.height || window.innerHeight;
    const ctx = canvas.getContext('2d');

    const leaves = [];
    for (let i = 0; i < 12; i++) {
      leaves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        size: 6 + Math.random() * 10,
        speed: 0.3 + Math.random() * 0.6,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.01 + Math.random() * 0.02,
        opacity: 0.2 + Math.random() * 0.4,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 2
      });
    }

    function drawLeaf(leaf) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation * Math.PI / 180);
      ctx.globalAlpha = leaf.opacity;
      ctx.fillStyle = '#2DB87B';
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size * 0.35, leaf.size, 0, 0, Math.PI * 2);
      ctx.fill();
      // leaf vein
      ctx.strokeStyle = 'rgba(255,255,255,.15)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -leaf.size);
      ctx.lineTo(0, leaf.size);
      ctx.stroke();
      ctx.restore();
    }

    function animLeaves() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      leaves.forEach(l => {
        l.y += l.speed;
        l.sway += l.swaySpeed;
        l.x += Math.sin(l.sway) * 0.5;
        l.rotation += l.rotSpeed;
        if (l.y > canvas.height + 20) {
          l.y = -20;
          l.x = Math.random() * canvas.width;
        }
        drawLeaf(l);
      });
      requestAnimationFrame(animLeaves);
    }
    animLeaves();
  }

  /* ========================================
     节点7：成分实验室
     ======================================== */
  function initLab() {
    const bottles = document.querySelectorAll('.lab-bottle');
    const result = document.getElementById('labResult');
    const counter = document.getElementById('labCount');
    const detail = document.getElementById('labDetail');
    let unlocked = 0;

    bottles.forEach(b => {
      b.addEventListener('click', () => {
        if (b.classList.contains('unlocked')) {
          // Show detail again on re-click
          if (detail) detail.textContent = b.dataset.effect || '';
          return;
        }
        b.classList.add('unlocked');
        unlocked++;
        if (counter) counter.textContent = unlocked;
        // Show detail text
        if (detail) {
          detail.textContent = b.dataset.effect || '';
          detail.style.opacity = '1';
          setTimeout(() => { detail.style.opacity = '0.6'; }, 2000);
        }
        if (unlocked >= 4 && result) {
          setTimeout(() => {
            result.style.opacity = '1';
            result.classList.add('show');
          }, 600);
        }
      });
    });
  }

  /* ========================================
     节点13：产品家族（静态展示，无需额外交互）
     ======================================== */
  function initFamily() {
    const slider = document.getElementById('familyScroll');
    const dots = document.querySelectorAll('.fi');
    if (!slider) return;

    function updateDots() {
      const scrollLeft = slider.scrollLeft;
      const width = slider.offsetWidth;
      const idx = Math.round(scrollLeft / width);
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }

    dots.forEach(d => {
      d.addEventListener('click', () => {
        const idx = parseInt(d.dataset.idx) || 0;
        const cards = slider.querySelectorAll('.family-card');
        if (cards[idx]) {
          cards[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    });

    slider.addEventListener('scroll', () => { requestAnimationFrame(updateDots); }, { passive: true });
    updateDots();
  }

  /* ========================================
     节点14：品牌实力 - 数字滚动
     ======================================== */
  function initBrand() {
    const items = document.querySelectorAll('.brand-item');
    items.forEach(item => {
      const target = parseInt(item.dataset.target) || 0;
      const digit = item.querySelector('.brand-digit');
      if (!digit) return;
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 60));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        digit.textContent = current;
      }, 30);
    });
  }

  /* ========================================
     节点1：呼吸开屏
     ======================================== */
  function initOpening() {
    const opening = document.getElementById('page-opening');
    let pressed = false;
    opening.addEventListener('pointerdown', () => {
      if (currentPage !== 1) return;
      pressed = true;
      opening.classList.add('pressing');
    });
    opening.addEventListener('pointerup', () => {
      if (pressed && currentPage === 1) {
        pressed = false;
        goToPage(2);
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
        setTimeout(() => goToPage(3), 1500);
      }
    }
  }

  /* ========================================
     节点4：病因剧场
     ======================================== */
  function initCauses() {
    const acts = document.querySelectorAll('.cause-act');
    const dots = document.querySelectorAll('.cause-dot');
    if (acts.length === 0) return;
    let currentAct = 0;
    let autoTimer = null;
    let isPaused = false;

    function showAct(idx) {
      acts.forEach(a => a.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      if (acts[idx]) acts[idx].classList.add('active');
      if (dots[idx]) dots[idx].classList.add('active');
      currentAct = idx;
    }

    dots.forEach(d => {
      d.addEventListener('click', () => {
        clearInterval(autoTimer);
        showAct(parseInt(d.dataset.act) - 1);
        startAuto();
      });
    });

    const stage = document.getElementById('causesStage');
    if (stage) {
      stage.addEventListener('pointerdown', () => { isPaused = true; });
      stage.addEventListener('pointerup', () => { isPaused = false; });
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (isPaused) return;
        const next = (currentAct + 1) % 4;
        showAct(next);
        if (next === 0) {
          clearInterval(autoTimer);
          setTimeout(() => goToPage(5), 2000);
        }
      }, 3500);
    }
    startAuto();
  }

  /* ========================================
     节点5：根源解码链
     ======================================== */
  function initChain() {
    const tiles = document.querySelectorAll('.domino-tile');
    const breakMarker = document.getElementById('chainBreakMarker');
    if (tiles.length === 0) return;
    let currentStep = 0;

    function fallStep(step) {
      if (step >= tiles.length) {
        if (breakMarker) {
          breakMarker.classList.add('show');
        }
        setTimeout(() => goToPage(6), 2500);
        return;
      }
      tiles[step].classList.add('fallen');
      currentStep = step;
    }

    let step = 0;
    const chainTimer = setInterval(() => {
      fallStep(step);
      step++;
      if (step > tiles.length) clearInterval(chainTimer);
    }, 1000);

    document.querySelector('.page-chain')?.addEventListener('click', () => {
      if (currentStep < tiles.length && tiles[currentStep]) {
        fallStep(currentStep);
        currentStep++;
        step = currentStep + 1;
      }
    });
  }

  /* ========================================
     节点8：3D数据立体墙
     ======================================== */
  function animateDataCards() {
    const cards = document.querySelectorAll('.data-card-v3');
    if (cards.length === 0) return;
    cards.forEach(card => {
      const target = parseInt(card.dataset.target) || 0;
      const digit = card.querySelector('.dc3-digit');
      if (!digit) return;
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
      card.addEventListener('click', () => { card.classList.toggle('flipped'); });
    });
  }

  /* ===== 初始化 ===== */
  try { PAGES[0].classList.add('active'); } catch(e) { console.error('[init] page0 active', e); }
  try { triggerPageEnter(0); } catch(e) { console.error('[init] triggerPageEnter', e); }

  /* ===== 安全包裹各IIFE ===== */

  safeInit('deepdive', function initDeepdive() {
    const ddPage = document.getElementById('page-deepdive');
    if (!ddPage) return;
    const layers = ddPage.querySelectorAll('.dd-layer');
    const fill = document.getElementById('ddDepthFill');
    const dots = ddPage.querySelectorAll('.dd-dot');
    const nextBtn = document.getElementById('ddNextBtn');
    let currentDepth = 0;
    layers.forEach((l, i) => { if (l.classList.contains('active')) currentDepth = i; });
    let lastPinchDist = 0;

    function setDepth(d) {
      d = Math.max(0, Math.min(3, d));
      if (d === currentDepth) return;
      if (layers[currentDepth]) layers[currentDepth].classList.remove('active');
      if (layers[d]) layers[d].classList.add('active');
      currentDepth = d;
      if (fill) fill.style.height = (d / 3 * 100) + '%';
      dots.forEach((dot, i) => dot.classList.toggle('active', i === d));
      if (nextBtn) { nextBtn.textContent = d === 3 ? '已到达根源' : '深入下一层'; nextBtn.style.opacity = d === 3 ? '0.5' : '1'; }
      if (d === 3) {
        const reveal = layers[3] ? layers[3].querySelector('.dd-root-reveal') : null;
        if (reveal) reveal.style.opacity = '1';
        setTimeout(() => goToPage(4), 2500);
      }
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', e => { e.stopPropagation(); setDepth(i); });
    });
    if (nextBtn) {
      nextBtn.addEventListener('click', e => { e.stopPropagation(); setDepth(currentDepth + 1); });
    }

    let touchStartY = 0;
    ddPage.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      } else if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    ddPage.addEventListener('touchmove', e => {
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

    ddPage.addEventListener('wheel', e => {
      if (e.deltaY > 15) setDepth(currentDepth + 1);
    }, { passive: true });

    ddPage.addEventListener('touchend', e => {
      if (e.changedTouches.length === 1 && touchStartY) {
        const dy = touchStartY - e.changedTouches[0].clientY;
        if (dy > 50) setDepth(currentDepth + 1);
      }
    }, { passive: true });

    ddPage.addEventListener('dblclick', () => {
      setDepth(currentDepth + 1);
    });
  });

  safeInit('descent', function initDescent() {
    const dsPage = document.getElementById('page-descent');
    const product = document.getElementById('descentProduct');
    const paste = document.getElementById('descentPaste');
    const cracks = document.getElementById('descentCracks');
    if (!dsPage) return;
    let descended = false;

    const observer = new MutationObserver(() => {
      if (dsPage.classList.contains('active') && !descended) {
        descended = true;
        setTimeout(() => {
          if (cracks) cracks.style.opacity = '0.6';
          setTimeout(() => { if (product) product.classList.add('descended'); }, 500);
          setTimeout(() => { if (paste) paste.classList.add('flowing'); }, 2500);
          setTimeout(() => { if (cracks) cracks.classList.add('healing'); }, 3500);
        }, 300);
      }
    });
    observer.observe(dsPage, { attributes: true, attributeFilter: ['class'] });

    let slideProgress = 0;
    dsPage.addEventListener('touchmove', e => {
      const touch = e.touches[0];
      if (touch.clientY < window.innerHeight * 0.5) {
        slideProgress = Math.min(1, slideProgress + 0.05);
        if (slideProgress >= 1 && cracks) cracks.classList.add('healing');
      }
    }, { passive: true });
  });

  safeInit('repair', function initRepair() {
    const rpPage = document.getElementById('page-repair');
    const glow = document.getElementById('repairGlow');
    const complete = document.getElementById('repairComplete');
    const layers = rpPage ? rpPage.querySelectorAll('.repair-layer') : [];
    let currentLayer = 0;
    let repairDone = false;
    if (!rpPage || layers.length === 0) return;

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
            if (glow) glow.classList.add('complete');
            if (complete) complete.classList.add('show');
            repairDone = true;
            setTimeout(() => goToPage(9), 2500);
          }
        }
      }, 40);
    }

    let lastSpreadDist = 0;
    rpPage.addEventListener('touchstart', e => {
      if (e.touches.length === 2) {
        lastSpreadDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    rpPage.addEventListener('touchmove', e => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (dist - lastSpreadDist > 20 && !repairDone) {
          const bar = document.getElementById('rlBar' + (currentLayer + 1));
          if (bar) bar.style.width = '100%';
        }
        lastSpreadDist = dist;
      }
    }, { passive: true });

    const observer = new MutationObserver(() => {
      if (rpPage.classList.contains('active') && !repairDone) {
        setTimeout(() => repairLayer(0), 800);
      }
    });
    observer.observe(rpPage, { attributes: true, attributeFilter: ['class'] });
  });

  safeInit('battle', function initBattle() {
    const grid = document.getElementById('battleGrid');
    const scoreEl = document.getElementById('battleScore');
    const timerEl = document.getElementById('battleTimer');
    const startBtn = document.getElementById('battleStartBtn');
    const resultEl = document.getElementById('battleResult');
    const waveStatus = document.getElementById('waveStatus');
    const waveCooldownEl = document.getElementById('waveCooldown');
    const cdTimeEl = document.getElementById('cdTime');
    if (!grid) return;

    let score = 0, timeLeft = 25, gameActive = false, timer = null;
    let waveCooldown = false, waveCpTimer = null;

    const plaqueSVGs = [
      '<svg viewBox="0 0 40 40"><path d="M12,8 Q18,4 24,8 Q30,6 32,14 Q36,20 30,26 Q28,34 20,32 Q12,36 8,28 Q4,20 8,14 Z" fill="#C4A000" opacity="0.8"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M10,10 Q16,4 22,10 Q30,8 32,16 Q36,24 28,28 Q22,34 14,30 Q6,26 8,18 Z" fill="#8B6914" opacity="0.8"/></svg>',
      '<svg viewBox="0 0 40 40"><path d="M14,6 Q22,2 28,10 Q34,16 30,24 Q28,34 18,32 Q8,30 6,20 Q4,12 10,8 Z" fill="#D4A017" opacity="0.8"/></svg>'
    ];

    const toothSVG = '<svg viewBox="0 0 40 50"><path d="M20,4 C14,4 8,10 7,18 C6,26 9,32 11,38 C13,42 16,46 20,46 C24,46 27,42 29,38 C31,32 34,26 33,18 C32,10 26,4 20,4 Z" fill="#FFF" stroke="#E0E0E0" stroke-width="0.5"/></svg>';

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'battle-cell';
      cell.innerHTML = '<div class="cell-tooth">' + toothSVG + '</div><div class="plaque-shape"></div>';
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
      if (plaque) plaque.innerHTML = plaqueSVGs[Math.floor(Math.random() * plaqueSVGs.length)];
      cell.classList.add('has-plaque');
    }

    function onCellClick(cell) {
      if (!gameActive || !cell.classList.contains('has-plaque')) return;
      cell.classList.remove('has-plaque');
      cell.classList.add('repairing');
      setTimeout(() => cell.classList.remove('repairing'), 400);
      score++;
      if (scoreEl) scoreEl.textContent = score;
    }

    let holdTimer = null;
    function onCellHold(cell) {
      if (!gameActive || waveCooldown) return;
      holdTimer = setTimeout(() => {
        if (!gameActive) return;
        [...grid.children].forEach(c => {
          if (c.classList.contains('has-plaque')) {
            c.classList.remove('has-plaque');
            c.classList.add('repairing');
            setTimeout(() => c.classList.remove('repairing'), 400);
            score++;
          }
        });
        if (scoreEl) scoreEl.textContent = score;
        waveCooldown = true;
        if (waveStatus) waveStatus.textContent = '修复波已释放';
        let cd = 8;
        if (waveCooldownEl) waveCooldownEl.style.display = 'block';
        if (cdTimeEl) cdTimeEl.textContent = cd;
        waveCpTimer = setInterval(() => {
          cd--;
          if (cdTimeEl) cdTimeEl.textContent = cd;
          if (cd <= 0) {
            clearInterval(waveCpTimer);
            waveCooldown = false;
            if (waveStatus) waveStatus.textContent = '';
            if (waveCooldownEl) waveCooldownEl.style.display = 'none';
          }
        }, 1000);
      }, 800);
    }

    document.addEventListener('pointerup', () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    });

    if (startBtn) startBtn.addEventListener('click', startGame);

    function startGame() {
      score = 0; timeLeft = 25; gameActive = true;
      if (scoreEl) scoreEl.textContent = '0';
      if (timerEl) timerEl.textContent = '25';
      if (startBtn) startBtn.style.display = 'none';
      if (resultEl) resultEl.style.display = 'none';
      [...grid.children].forEach(c => c.classList.remove('has-plaque','repairing'));

      timer = setInterval(() => {
        timeLeft--;
        if (timerEl) timerEl.textContent = timeLeft;
        if (timeLeft <= 0) endGame();
      }, 1000);

      const spawnTimer = setInterval(() => {
        if (!gameActive) { clearInterval(spawnTimer); return; }
        spawnPlaque();
        if (Math.random() > 0.5) spawnPlaque();
      }, 1200);
    }

    function endGame() {
      gameActive = false;
      clearInterval(timer);
      if (resultEl) {
        resultEl.style.display = 'flex';
        const brScore = resultEl.querySelector('.br-score');
        const brEval = resultEl.querySelector('.br-eval');
        if (brScore) brScore.textContent = '修复 ' + score + ' 处';
        if (brEval) brEval.textContent = score >= 10 ? '口腔卫士！' : score >= 6 ? '不错的防御！' : '还需努力！';
      }
    }

    if (resultEl) {
      const retry = resultEl.querySelector('.br-retry');
      if (retry) retry.addEventListener('click', () => {
        resultEl.style.display = 'none';
        if (startBtn) startBtn.style.display = 'inline-block';
      });
    }
  });

  safeInit('brush', function initBrush() {
    const area = document.getElementById('brushArea');
    const canvas = document.getElementById('brushFoamCanvas');
    const progFill = document.getElementById('brushProgFill');
    const percentEl = document.getElementById('brushPercent');
    const toothPath = document.getElementById('bigToothPath');
    const gumPath = document.getElementById('bigGumPath');
    if (!area || !canvas) return;
    const ctx = canvas.getContext('2d');
    let cleanPercent = 0;
    let foams = [];

    function resizeCanvas() {
      canvas.width = area.offsetWidth || 280;
      canvas.height = area.offsetHeight || 400;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Foam {
      constructor(x, y) { this.x = x; this.y = y; this.r = Math.random() * 8 + 4; this.life = 1; this.decay = 0.01 + Math.random() * 0.02; this.vx = (Math.random() - 0.5) * 2; this.vy = (Math.random() - 0.5) * 2; }
      update() { this.life -= this.decay; this.x += this.vx; this.y += this.vy; this.r *= 0.995; }
      draw(c) { c.beginPath(); c.arc(this.x, this.y, this.r, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,' + (this.life * 0.6) + ')'; c.fill(); }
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
      for (let i = 0; i < 3; i++) foams.push(new Foam(cx + (Math.random()-0.5)*20, cy + (Math.random()-0.5)*20));
      cleanPercent = Math.min(100, cleanPercent + 0.5);
      if (progFill) progFill.style.width = cleanPercent + '%';
      if (percentEl) percentEl.textContent = Math.round(cleanPercent) + '%';
      if (toothPath) {
        const yellow = Math.max(0, 1 - cleanPercent / 100);
        const g = Math.round(245 - yellow * 30);
        const b = Math.round(225 - yellow * 90);
        toothPath.setAttribute('fill', 'rgb(255,' + g + ',' + b + ')');
      }
      if (gumPath) {
        const redFade = Math.max(0.3, 1 - cleanPercent / 150);
        gumPath.setAttribute('fill', 'rgba(' + Math.round(232*redFade) + ',' + Math.round(160 + (100-cleanPercent)*0.3) + ',' + Math.round(160 + (100-cleanPercent)*0.5) + ',0.6)');
      }
      if (cleanPercent >= 80 && toothPath) toothPath.style.filter = 'drop-shadow(0 0 8px rgba(45,184,123,.4))';
    }

    area.addEventListener('touchmove', e => { e.preventDefault(); onBrushMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    area.addEventListener('mousemove', e => { if (e.buttons) onBrushMove(e.clientX, e.clientY); });
  });

  safeInit('parallel', function initParallel() {
    const clipWrap = document.querySelector('.pm-clip-wrap');
    const goodLayer = document.getElementById('pmClipGood');
    const divider = document.getElementById('pmDivider');
    if (!clipWrap || !goodLayer || !divider) return;

    let splitPct = 50;
    let dragging = false;

    function applySplit(pct) {
      pct = Math.max(15, Math.min(85, pct));
      splitPct = pct;
      goodLayer.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
      divider.style.left = pct + '%';
    }

    divider.addEventListener('pointerdown', function(e) {
      dragging = true;
      divider.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    divider.addEventListener('pointermove', function(e) {
      if (!dragging) return;
      var rect = clipWrap.getBoundingClientRect();
      applySplit((e.clientX - rect.left) / rect.width * 100);
    });
    divider.addEventListener('pointerup', function() { dragging = false; });

    // Also allow touch drag on divider
    divider.addEventListener('touchstart', function(e) {
      dragging = true;
      e.preventDefault();
    }, { passive: false });
    divider.addEventListener('touchmove', function(e) {
      if (!dragging) return;
      var rect = clipWrap.getBoundingClientRect();
      var touch = e.touches[0];
      applySplit((touch.clientX - rect.left) / rect.width * 100);
      e.preventDefault();
    }, { passive: false });
    divider.addEventListener('touchend', function() { dragging = false; });

    applySplit(50);
  });

  function initSmileTrigger() {
    const canvas = document.getElementById('smileCanvas');
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }

  safeInit('smile', function initSmile() {
    const canvas = document.getElementById('smileCanvas');
    const arc = document.getElementById('smileArc');
    const brand = document.getElementById('smileBrand');
    const smilePage = document.getElementById('page-smile');
    if (!canvas || !smilePage) return;
    let ripples = [];
    let clickCount = 0;
    let brandShown = false;

    function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Ripple {
      constructor(x, y) { this.x = x; this.y = y; this.r = 0; this.maxR = 120; this.life = 1; }
      update() { this.r += 2; this.life = 1 - this.r / this.maxR; }
      draw(c) { c.beginPath(); c.arc(this.x, this.y, this.r, 0, Math.PI * 2); c.strokeStyle = 'rgba(45,184,123,' + (this.life * 0.5) + ')'; c.lineWidth = 2; c.stroke(); }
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
      if (currentPage !== 15) return;
      const rect = smilePage.getBoundingClientRect();
      ripples.push(new Ripple(e.clientX - rect.left, e.clientY - rect.top));
      clickCount++;
      const brightness = Math.min(1, clickCount / 8);
      if (arc) {
        arc.style.stroke = 'rgba(255,215,0,' + (0.15 + brightness * 0.85) + ')';
        arc.style.strokeWidth = (4 + brightness * 3) + 'px';
        if (brightness >= 0.5) arc.classList.add('lit');
      }
      if (clickCount >= 10 && !brandShown) {
        brandShown = true;
        if (brand) brand.style.opacity = '1';
        if (arc) {
          arc.style.stroke = 'rgba(255,215,0,1)';
          arc.style.filter = 'drop-shadow(0 0 15px rgba(255,215,0,.6))';
        }
      }
    });
  });

  safeInit('ambient', function initAmbient() {
    const canvas = document.getElementById('ambientCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() { this.x = Math.random() * canvas.width; this.y = canvas.height + 10; this.r = Math.random() * 2 + 1; this.speed = Math.random() * 0.5 + 0.2; this.opacity = Math.random() * 0.3 + 0.1; this.drift = (Math.random() - 0.5) * 0.5; }
      update() { this.y -= this.speed; this.x += Math.sin(this.y * 0.01) * this.drift; if (this.y < -10) this.reset(); }
      draw(c) {
        const gradient = c.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 3);
        gradient.addColorStop(0, 'rgba(45,184,123,' + this.opacity + ')');
        gradient.addColorStop(1, 'rgba(45,184,123,0)');
        c.beginPath(); c.arc(this.x, this.y, this.r * 3, 0, Math.PI * 2); c.fillStyle = gradient; c.fill();
      }
    }

    for (let i = 0; i < 20; i++) { const p = new Particle(); p.y = Math.random() * canvas.height; particles.push(p); }

    function animate() { ctx.clearRect(0, 0, canvas.width, canvas.height); particles.forEach(p => { p.update(); p.draw(ctx); }); requestAnimationFrame(animate); }
    animate();
  });

});
