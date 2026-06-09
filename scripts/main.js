(function() {
  'use strict';

  // ===== Page Navigation =====
  const pages = document.querySelectorAll('.page');
  const totalPages = pages.length;
  let currentPage = 0;
  let isAnimating = false;

  // Nav dots
  const navDots = document.getElementById('navDots');
  for (let i = 0; i < totalPages; i++) {
    const dot = document.createElement('div');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToPage(i));
    navDots.appendChild(dot);
  }

  function goToPage(index) {
    if (isAnimating || index === currentPage || index < 0 || index >= totalPages) return;
    isAnimating = true;
    pages[currentPage].classList.remove('active');
    currentPage = index;
    pages[currentPage].classList.add('active');
    updateNavDots();
    triggerPageEffects(currentPage);
    setTimeout(() => { isAnimating = false; }, 500);
  }

  function updateNavDots() {
    const dots = navDots.querySelectorAll('.nav-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentPage));
  }

  // Touch swipe
  let startY = 0, startX = 0, startTime = 0;
  const excludeSelectors = ['.brush-area', '.battle-grid', '.family-slider', '.root-zoom-area', '.parallel-world'];

  function isExcluded(el) {
    return excludeSelectors.some(sel => el.closest(sel));
  }

  document.addEventListener('touchstart', (e) => {
    if (isExcluded(e.target)) return;
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    startTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (isExcluded(e.target)) return;
    const dy = e.changedTouches[0].clientY - startY;
    const dx = e.changedTouches[0].clientX - startX;
    const dt = Date.now() - startTime;
    const absDy = Math.abs(dy), absDx = Math.abs(dx);

    if (absDy > 30 && absDy > absDx * 0.6 && dt < 1200) {
      dy < 0 ? goToPage(currentPage + 1) : goToPage(currentPage - 1);
    } else if (absDy > 80 && absDy > absDx * 0.6) {
      dy < 0 ? goToPage(currentPage + 1) : goToPage(currentPage - 1);
    }
  }, { passive: true });

  // Mouse wheel
  let wheelTimer = null;
  document.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (wheelTimer) return;
    wheelTimer = setTimeout(() => { wheelTimer = null; }, 800);
    e.deltaY > 0 ? goToPage(currentPage + 1) : goToPage(currentPage - 1);
  }, { passive: false });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === ' ') goToPage(currentPage + 1);
    if (e.key === 'ArrowUp') goToPage(currentPage - 1);
  });

  // ===== Page Effects =====
  const brandAnimated = new Set();

  function triggerPageEffects(index) {
    // Data cards number animation (page index 7 = Screen 8)
    if (index === 7 && !brandAnimated.has(7)) {
      brandAnimated.add(7);
      animateDataCards();
    }
    // Brand numbers animation (page index 13 = Screen 14)
    if (index === 13 && !brandAnimated.has(13)) {
      brandAnimated.add(13);
      animateBrandNumbers();
    }
  }

  // ===== Opening Canvas - Falling Leaves =====
  const canvas = document.getElementById('leafCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let leaves = [];
    let sparkles = [];
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Leaves with gradient colors
    for (let i = 0; i < 14; i++) {
      leaves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        size: 6 + Math.random() * 14,
        speed: 0.3 + Math.random() * 1.2,
        sway: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        opacity: 0.12 + Math.random() * 0.2,
        hue: Math.random() > 0.5 ? '#2DB87B' : '#4ECDC4',
        rotSpeed: 0.5 + Math.random() * 1.5,
        swayPhase: Math.random() * Math.PI * 2
      });
    }

    // Sparkles
    for (let i = 0; i < 20; i++) {
      sparkles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 1 + Math.random() * 2.5,
        opacity: 0,
        maxOpacity: 0.3 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03
      });
    }

    let frameCount = 0;
    function drawLeaves() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frameCount++;

      // Draw sparkles
      sparkles.forEach(s => {
        s.phase += s.speed;
        s.opacity = s.maxOpacity * Math.abs(Math.sin(s.phase));
        ctx.save();
        ctx.globalAlpha = s.opacity;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Draw leaves
      leaves.forEach(leaf => {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation * Math.PI / 180);
        ctx.globalAlpha = leaf.opacity;

        // Leaf shape with gradient
        const grad = ctx.createLinearGradient(-leaf.size * 0.4, -leaf.size, leaf.size * 0.4, leaf.size);
        grad.addColorStop(0, leaf.hue);
        grad.addColorStop(1, leaf.hue === '#2DB87B' ? '#1A9B63' : '#3BB5AC');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size * 0.35, leaf.size, 0, 0, Math.PI * 2);
        ctx.fill();

        // Leaf vein
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, -leaf.size * 0.8);
        ctx.lineTo(0, leaf.size * 0.8);
        ctx.stroke();
        ctx.restore();

        leaf.y += leaf.speed;
        leaf.swayPhase += 0.02;
        leaf.x += Math.sin(leaf.swayPhase) * 0.8;
        leaf.rotation += leaf.rotSpeed;
        if (leaf.y > canvas.height + 20) {
          leaf.y = -20;
          leaf.x = Math.random() * canvas.width;
        }
      });
      requestAnimationFrame(drawLeaves);
    }
    drawLeaves();
  }

  // ===== Screen 2: Oral Checkup =====
  let healthScore = 100;
  let checkedZones = new Set();
  const breathMistContainer = document.getElementById('breathMistContainer');
  const breathProblem = document.getElementById('breathProblem');
  const blowStartBtn = document.getElementById('blowStartBtn');
  const mistOverlay = document.getElementById('mistOverlay');
  const blowHintText = document.getElementById('blowHintText');
  let blowAudioCtx = null;
  let blowAnalyser = null;
  let blowStream = null;
  let mistOpacity = 1;

  document.querySelectorAll('.checkup-zone').forEach(zone => {
    const zoneName = zone.dataset.zone;

    if (zoneName === 'breath') {
      // Special handling for breath zone: show mist + blow interaction
      zone.addEventListener('click', () => {
        if (checkedZones.has('breath')) return;
        // Show mist container instead of immediately revealing problem
        if (breathMistContainer) {
          breathMistContainer.classList.remove('hidden');
        }
        // Mark as partially checked (problem not yet revealed)
        zone.classList.add('checked');
        healthScore -= 5;
        const scoreEl = document.getElementById('healthScore');
        if (scoreEl) scoreEl.textContent = Math.max(0, healthScore);
      });
    } else {
      // Normal zone click
      zone.addEventListener('click', () => {
        if (checkedZones.has(zoneName)) return;
        checkedZones.add(zoneName);

        zone.classList.add('checked');
        const problem = zone.querySelector('.zone-problem');
        if (problem) problem.classList.remove('hidden');

        healthScore -= 15;
        const scoreEl = document.getElementById('healthScore');
        if (scoreEl) {
          scoreEl.textContent = Math.max(0, healthScore);
          if (healthScore <= 55) scoreEl.style.color = 'var(--orange)';
        }
      });
    }
  });

  // Blow to dispel mist
  if (blowStartBtn) {
    blowStartBtn.addEventListener('click', async () => {
      try {
        blowStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        blowAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const source = blowAudioCtx.createMediaStreamSource(blowStream);
        blowAnalyser = blowAudioCtx.createAnalyser();
        blowAnalyser.fftSize = 256;
        source.connect(blowAnalyser);

        blowStartBtn.textContent = '吹气中...';
        blowStartBtn.style.pointerEvents = 'none';
        blowStartBtn.style.opacity = '0.7';
        if (blowHintText) blowHintText.textContent = '持续吹气...';

        detectBlow();
      } catch(err) {
        // Mic not available, fallback: tap to clear
        if (blowHintText) blowHintText.textContent = '点击按钮清除雾气';
        blowStartBtn.textContent = '点击清除';
        blowStartBtn.addEventListener('click', () => {
          clearMist();
        }, { once: true });
      }
    });
  }

  function detectBlow() {
    if (!blowAnalyser) return;
    const data = new Uint8Array(blowAnalyser.frequencyBinCount);

    function check() {
      blowAnalyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      const avg = sum / data.length;

      // Detect blowing (higher volume)
      if (avg > 25) {
        mistOpacity -= 0.015;
        if (mistOpacity < 0) mistOpacity = 0;
        if (mistOverlay) mistOverlay.style.opacity = mistOpacity.toString();
      }

      if (mistOpacity > 0) {
        requestAnimationFrame(check);
      } else {
        clearMist();
      }
    }
    check();
  }

  function clearMist() {
    if (mistOverlay) mistOverlay.style.opacity = '0';
    mistOpacity = 0;
    if (breathProblem) breathProblem.classList.remove('hidden');
    checkedZones.add('breath');
    if (blowStartBtn) {
      blowStartBtn.textContent = '✓ 已检测';
      blowStartBtn.style.opacity = '0.5';
      blowStartBtn.style.pointerEvents = 'none';
    }
    if (blowHintText) blowHintText.textContent = '雾气已散去';
    // Update health score for full reveal
    healthScore -= 10;
    const scoreEl = document.getElementById('healthScore');
    if (scoreEl) {
      scoreEl.textContent = Math.max(0, healthScore);
      if (healthScore <= 55) scoreEl.style.color = 'var(--orange)';
    }
    // Clean up audio
    if (blowStream) {
      blowStream.getTracks().forEach(t => t.stop());
    }
    if (blowAudioCtx) {
      blowAudioCtx.close().catch(() => {});
    }
  }

  // ===== Screen 3: Root Exploration (Pinch to Zoom) =====
  const rootZoomArea = document.getElementById('rootZoomArea');
  const rootDepthFill = document.getElementById('rootDepthFill');
  const rootDepthLabel = document.getElementById('rootDepthLabel');
  const rootLayers = document.querySelectorAll('.root-layer');
  const rootResultNew = document.getElementById('rootResultNew');
  const rootZoomHint = document.getElementById('rootZoomHint');
  let rootPinchStartDist = 0;
  let rootZoomLevel = 1; // 1 = surface, 4 = deepest
  let rootPinchActive = false;

  function getPinchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function updateRootZoom() {
    const depth = Math.min(100, ((rootZoomLevel - 1) / 3) * 100);
    if (rootDepthFill) rootDepthFill.style.width = depth + '%';

    // Activate layer labels
    const activeLayer = Math.min(4, Math.floor(depth / 25) + 1);
    rootLayers.forEach((l, i) => l.classList.toggle('active', i < activeLayer));

    // Update depth label text
    const depthLabels = ['表层', '微血管', '神经根', '牙槽骨'];
    if (rootDepthLabel) {
      const idx = Math.min(3, Math.floor(depth / 25));
      rootDepthLabel.textContent = depthLabels[idx];
    }

    // Reveal visual layers
    const visualLayers = document.querySelectorAll('.root-visual-layer');
    visualLayers.forEach((layer, i) => {
      const threshold = (i) * 25; // layer 0 always shown, layer 1 at 25%, etc.
      if (depth >= threshold) {
        layer.classList.add('revealed');
      }
    });

    // Hide hint after first interaction
    if (depth > 5 && rootZoomHint) rootZoomHint.style.opacity = '0';

    // Show result when fully zoomed
    if (depth >= 95 && rootResultNew) {
      rootResultNew.classList.remove('hidden');
    }
  }

  if (rootZoomArea) {
    // Touch pinch
    rootZoomArea.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        rootPinchStartDist = getPinchDistance(e.touches);
        rootPinchActive = true;
      }
    }, { passive: false });

    rootZoomArea.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && rootPinchActive) {
        e.preventDefault();
        const currentDist = getPinchDistance(e.touches);
        const scale = currentDist / rootPinchStartDist;
        const newLevel = Math.max(1, Math.min(4, rootZoomLevel * (scale < 1 ? 1 - (1 - scale) * 0.5 : 1 + (scale - 1) * 0.3)));
        rootZoomLevel = newLevel;
        rootPinchStartDist = currentDist;
        updateRootZoom();
      }
    }, { passive: false });

    rootZoomArea.addEventListener('touchend', () => {
      rootPinchActive = false;
    });

    // Mouse wheel fallback for desktop
    rootZoomArea.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      rootZoomLevel += e.deltaY < 0 ? 0.2 : -0.2;
      rootZoomLevel = Math.max(1, Math.min(4, rootZoomLevel));
      updateRootZoom();
    }, { passive: false });

    // Double-tap to quickly zoom in (mobile)
    let lastTap = 0;
    rootZoomArea.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTap < 300 && e.changedTouches.length === 1) {
        rootZoomLevel = Math.min(4, rootZoomLevel + 1);
        updateRootZoom();
      }
      lastTap = now;
    });
  }

  // ===== Screen 5: Plaque Battle =====
  const battleGrid = document.getElementById('battleGrid');
  const battleScoreEl = document.getElementById('battleScore');
  const battleLivesEl = document.getElementById('battleLives');
  const battleTimerEl = document.getElementById('battleTimer');
  const battleStartBtn = document.getElementById('battleStartBtn');
  const battleResult = document.getElementById('battleResult');
  const battleRetryBtn = document.getElementById('battleRetryBtn');

  let battleActive = false;
  let battleScore = 0;
  let battleLives = 5;
  let battleTimeLeft = 25;
  let battleInterval = null;
  let battleSpawnInterval = null;
  const plaqueTypes = [
    { emoji: '🦠', hits: 1, score: 1, name: '小菌斑' },
    { emoji: '👾', hits: 2, score: 3, name: '大菌斑' },
    { emoji: '👑', hits: 1, score: 5, name: '金色菌斑' },
  ];
  let cellStates = new Array(9).fill(null);

  function resetBattle() {
    battleActive = false;
    battleScore = 0;
    battleLives = 5;
    battleTimeLeft = 25;
    cellStates = new Array(9).fill(null);
    if (battleScoreEl) battleScoreEl.textContent = '0';
    if (battleLivesEl) battleLivesEl.textContent = '5';
    if (battleTimerEl) battleTimerEl.textContent = '25s';
    if (battleResult) battleResult.classList.add('hidden');
    if (battleStartBtn) { battleStartBtn.classList.remove('hidden'); battleStartBtn.style.display = ''; }
    document.querySelectorAll('.battle-cell').forEach(cell => { cell.textContent = '🦷'; cell.style.background = ''; });
  }

  function startBattle() {
    battleActive = true;
    battleScore = 0;
    battleLives = 5;
    battleTimeLeft = 25;
    cellStates = new Array(9).fill(null);
    if (battleScoreEl) battleScoreEl.textContent = '0';
    if (battleLivesEl) battleLivesEl.textContent = '5';
    if (battleResult) battleResult.classList.add('hidden');
    if (battleStartBtn) { battleStartBtn.classList.add('hidden'); battleStartBtn.style.display = 'none'; }
    document.querySelectorAll('.battle-cell').forEach(cell => { cell.textContent = '🦷'; cell.style.background = ''; });

    battleInterval = setInterval(() => {
      battleTimeLeft--;
      if (battleTimerEl) battleTimerEl.textContent = battleTimeLeft + 's';
      if (battleTimeLeft <= 0) endBattle();
    }, 1000);

    // Spawn plaque
    const spawnRate = () => Math.max(600, 1500 - battleScore * 30);
    function spawnLoop() {
      if (!battleActive) return;
      spawnPlaque();
      battleSpawnInterval = setTimeout(spawnLoop, spawnRate());
    }
    spawnLoop();
  }

  function spawnPlaque() {
    const emptyCells = [];
    for (let i = 0; i < 9; i++) {
      if (!cellStates[i]) emptyCells.push(i);
    }
    if (emptyCells.length === 0) return;
    const idx = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const type = plaqueTypes[Math.random() < 0.15 ? 2 : (Math.random() < 0.4 ? 1 : 0)];
    cellStates[idx] = { type, hitsLeft: type.hits, timer: null };

    const cell = document.querySelector(`.battle-cell[data-cell="${idx}"]`);
    if (cell) {
      cell.textContent = type.emoji;
      cell.style.background = 'rgba(255,200,200,0.3)';
    }

    // Auto expire
    const expireTime = type.name === '金色菌斑' ? 1500 : 3000;
    cellStates[idx].timer = setTimeout(() => {
      if (cellStates[idx] && cellStates[idx].type === type) {
        cellStates[idx] = null;
        if (cell) { cell.textContent = '🦷'; cell.style.background = ''; }
        if (battleActive) {
          battleLives--;
          if (battleLivesEl) battleLivesEl.textContent = battleLives;
          if (battleLives <= 0) endBattle();
        }
      }
    }, expireTime);
  }

  function endBattle() {
    battleActive = false;
    if (battleInterval) clearInterval(battleInterval);
    if (battleSpawnInterval) clearTimeout(battleSpawnInterval);
    // Clear all cell timers
    cellStates.forEach((state, i) => {
      if (state && state.timer) clearTimeout(state.timer);
    });
    cellStates = new Array(9).fill(null);
    document.querySelectorAll('.battle-cell').forEach(cell => { cell.textContent = '🦷'; cell.style.background = ''; });

    if (battleResult) battleResult.classList.remove('hidden');
    const resultTitle = document.getElementById('battleResultTitle');
    const resultScore = document.getElementById('battleResultScore');
    if (resultScore) resultScore.textContent = `消灭 ${battleScore} 个牙菌斑`;
    if (resultTitle) {
      if (battleScore >= 15) resultTitle.textContent = '🏆 口腔守护神!';
      else if (battleScore >= 8) resultTitle.textContent = '🥈 口腔卫士!';
      else resultTitle.textContent = '🥉 继续加油!';
    }
  }

  // Battle cell click
  document.querySelectorAll('.battle-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      if (!battleActive) return;
      const idx = parseInt(cell.dataset.cell);
      const state = cellStates[idx];
      if (!state) return;

      state.hitsLeft--;
      if (state.hitsLeft <= 0) {
        battleScore += state.type.score;
        if (battleScoreEl) battleScoreEl.textContent = battleScore;
        if (state.timer) clearTimeout(state.timer);
        cellStates[idx] = null;
        cell.textContent = '🦷';
        cell.style.background = '';
        // Brief green flash
        cell.style.background = 'rgba(45,184,123,0.2)';
        setTimeout(() => { cell.style.background = ''; }, 300);
      }
    });
  });

  if (battleStartBtn) battleStartBtn.addEventListener('click', startBattle);
  if (battleRetryBtn) battleRetryBtn.addEventListener('click', () => { resetBattle(); startBattle(); });

  // ===== Screen 6: GUM4X Tech =====
  const techDetails = {
    repair: {
      title: '修护牙龈微损伤',
      desc: '重建牙龈保护屏障，从根源修复牙龈微损伤',
      num: '86%'
    },
    strengthen: {
      title: '强固牙根附着',
      desc: '提升牙齿稳固度，强固牙根与牙龈连接',
      num: '92%'
    },
    antibac: {
      title: '深层抑菌',
      desc: '减少99.7%口腔有害菌，抑制厌氧菌深层滋生',
      num: '99.7%'
    },
    soothe: {
      title: '清火舒缓',
      desc: '金银花+薄荷草本配方，清火降燥舒缓牙龈',
      num: '94%'
    }
  };

  document.querySelectorAll('.tech-item').forEach(item => {
    item.addEventListener('click', () => {
      const tech = item.dataset.tech;
      document.querySelectorAll('.tech-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const detail = techDetails[tech];
      const detailEl = document.getElementById('techDetail');
      if (detailEl && detail) {
        detailEl.innerHTML = `
          <div class="tech-detail-content">
            <div class="tech-detail-num">${detail.num}</div>
            <div class="tech-detail-text">${detail.title}</div>
            <div class="tech-detail-text" style="color:var(--gray);font-size:12px">${detail.desc}</div>
          </div>
        `;
      }
    });
  });

  // ===== Screen 7: Ingredient Lab =====
  let addedIngredients = new Set();
  const labBowlInner = document.getElementById('labBowlInner');
  const labBowlHint = document.getElementById('labBowlHint');
  const labProgressEl = document.getElementById('labProgress');
  const labBowl = document.getElementById('labBowl');
  const labResult = document.getElementById('labResult');

  const ingredientInfo = {
    honeysuckle: { name: '金银花', effect: '清火降燥' },
    mint: { name: '薄荷', effect: '清新口气' },
    sanqi: { name: '三七', effect: '修护止血' },
    strontium: { name: '氯化锶', effect: '抗敏舒缓' }
  };

  document.querySelectorAll('.lab-ingredient').forEach(ing => {
    ing.addEventListener('click', () => {
      const key = ing.dataset.ingredient;
      if (addedIngredients.has(key)) return;
      addedIngredients.add(key);
      ing.classList.add('added');

      const info = ingredientInfo[key];
      if (labBowlHint) labBowlHint.textContent = '';
      if (labBowlInner) {
        const tag = document.createElement('div');
        tag.style.cssText = 'font-size:12px;color:var(--mint-dark);margin:2px 0;';
        tag.textContent = `✓ ${info.name} · ${info.effect}`;
        labBowlInner.appendChild(tag);
      }

      const count = addedIngredients.size;
      if (labProgressEl) labProgressEl.textContent = `${count} / 4`;
      if (labBowl && count >= 3) labBowl.classList.add('filled');

      if (count >= 4 && labResult) {
        labResult.classList.remove('hidden');
      }
    });
  });

  // ===== Screen 8: Clinical Data Cards (flip + animate) =====
  let dataCardsAnimated = false;
  function animateDataCards() {
    if (dataCardsAnimated) return;
    dataCardsAnimated = true;
    const targets = [86, 92, 99.7, 96.8];
    const nums = document.querySelectorAll('.dcv2-num');
    const cards = document.querySelectorAll('.data-card-v2');
    cards.forEach((card, i) => {
      setTimeout(() => {
        card.classList.add('animated');
        let current = 0;
        const target = targets[i];
        const isDecimal = target % 1 !== 0;
        const step = target / 30;
        const interval = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(interval);
          }
          nums[i].textContent = isDecimal ? current.toFixed(1) + '%' : Math.round(current) + '%';
        }, 30);
      }, i * 200);
    });
  }
  document.querySelectorAll('.data-card-v2').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
    });
  });

  // ===== Screen 9: Brushing =====
  const brushArea = document.getElementById('brushArea');
  const brushProgress = document.getElementById('brushProgress');
  const brushProgressText = document.getElementById('brushProgressText');
  const brushGum = document.getElementById('brushGum');
  let brushCleaned = new Set();
  let brushMoveCount = 0;

  if (brushArea) {
    function handleBrushMove(clientX, clientY) {
      const rect = brushArea.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      document.querySelectorAll('.brush-tooth').forEach(tooth => {
        const tr = tooth.getBoundingClientRect();
        const tx = tr.left + tr.width / 2 - rect.left;
        const ty = tr.top + tr.height / 2 - rect.top;
        const dist = Math.sqrt((x - tx) ** 2 + (y - ty) ** 2);
        if (dist < 30) {
          const id = tooth.dataset.tooth;
          if (!brushCleaned.has(id)) {
            brushCleaned.add(id);
            tooth.classList.add('cleaned');
          }
          // Add foam
          addBrushFoam(x, y, rect);
        }
      });

      // Update progress
      const totalTeeth = 6;
      const cleaned = brushCleaned.size;
      const pct = Math.round((cleaned / totalTeeth) * 100);
      if (brushProgress) brushProgress.style.width = pct + '%';
      if (brushProgressText) brushProgressText.textContent = `清洁度 ${pct}%`;

      // Gum health
      if (brushGum && cleaned >= 4) {
        brushGum.classList.add('healthy');
      }
    }

    function addBrushFoam(x, y, rect) {
      brushMoveCount++;
      if (brushMoveCount % 3 !== 0) return;
      const foam = document.createElement('div');
      foam.style.cssText = `
        position:absolute; left:${x - 4}px; top:${y - 4}px;
        width:8px; height:8px; border-radius:50%;
        background:rgba(255,255,255,0.8);
        pointer-events:none; z-index:4;
        animation:brushFoamFade 1s ease forwards;
      `;
      brushArea.appendChild(foam);
      setTimeout(() => foam.remove(), 1000);
    }

    // Add foam animation
    const style = document.createElement('style');
    style.textContent = `@keyframes brushFoamFade{0%{opacity:0.8;transform:scale(1)}100%{opacity:0;transform:scale(2)}}`;
    document.head.appendChild(style);

    brushArea.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleBrushMove(touch.clientX, touch.clientY);
    }, { passive: false });

    brushArea.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleBrushMove(touch.clientX, touch.clientY);
    }, { passive: false });

    // Mouse support
    let mouseDown = false;
    brushArea.addEventListener('mousedown', (e) => { mouseDown = true; handleBrushMove(e.clientX, e.clientY); });
    brushArea.addEventListener('mousemove', (e) => { if (mouseDown) handleBrushMove(e.clientX, e.clientY); });
    brushArea.addEventListener('mouseup', () => { mouseDown = false; });
    brushArea.addEventListener('mouseleave', () => { mouseDown = false; });
  }

  // ===== Screen 10: Parallel World Split =====
  const parallelWorld = document.getElementById('parallelWorld');
  const parallelDivider = document.getElementById('parallelDivider');
  const parallelBad = document.getElementById('parallelBad');
  const parallelGood = document.getElementById('parallelGood');

  if (parallelWorld && parallelDivider) {
    let isDragging = false;
    let dividerPos = 50; // percentage

    function updateDividerPos(clientX) {
      const rect = parallelWorld.getBoundingClientRect();
      let pos = ((clientX - rect.left) / rect.width) * 100;
      pos = Math.max(20, Math.min(80, pos));
      dividerPos = pos;

      parallelBad.style.flex = 'none';
      parallelGood.style.flex = 'none';
      parallelBad.style.width = pos + '%';
      parallelGood.style.width = (100 - pos) + '%';
      parallelDivider.style.left = pos + '%';
    }

    // Touch drag
    parallelDivider.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
    }, { passive: false });

    document.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      updateDividerPos(e.touches[0].clientX);
    }, { passive: true });

    document.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Mouse drag
    parallelDivider.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      updateDividerPos(e.clientX);
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  // ===== Screen 11: Product Family =====
  const familySlider = document.getElementById('familySlider');
  const familyDots = document.getElementById('familyDots');
  let currentFamily = 0;

  function showFamilyCard(index) {
    const cards = familySlider.querySelectorAll('.family-card');
    const dots = familyDots.querySelectorAll('.family-dot');
    cards.forEach((c, i) => c.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    currentFamily = index;
  }

  if (familySlider) {
    let familyStartX = 0;
    familySlider.addEventListener('touchstart', (e) => {
      familyStartX = e.touches[0].clientX;
    });
    familySlider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - familyStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0 && currentFamily < 2) showFamilyCard(currentFamily + 1);
        if (dx > 0 && currentFamily > 0) showFamilyCard(currentFamily - 1);
      }
    });
  }
  if (familyDots) {
    familyDots.querySelectorAll('.family-dot').forEach((dot, i) => {
      dot.addEventListener('click', () => showFamilyCard(i));
    });
  }

  // ===== Screen 13: Reviews Carousel =====
  const reviewsCarousel = document.getElementById('reviewsCarousel');
  let reviewIndex = 0;
  let reviewAutoTimer = null;

  function showReview(index) {
    if (!reviewsCarousel) return;
    const cards = reviewsCarousel.querySelectorAll('.review-card');
    cards.forEach((c, i) => {
      c.style.display = i === index ? 'block' : 'none';
    });
    reviewIndex = index;
  }

  function startReviewAuto() {
    if (reviewAutoTimer) clearInterval(reviewAutoTimer);
    reviewAutoTimer = setInterval(() => {
      const cards = reviewsCarousel ? reviewsCarousel.querySelectorAll('.review-card') : [];
      const next = (reviewIndex + 1) % cards.length;
      showReview(next);
    }, 3000);
  }

  if (reviewsCarousel) {
    showReview(0);
    startReviewAuto();
  }

  // ===== Screen 14: Brand Power - Number Animation =====
  function animateBrandNumbers() {
    document.querySelectorAll('.brand-stat-num').forEach(el => {
      const target = parseInt(el.dataset.target);
      if (!target) return;
      let current = 0;
      const step = Math.max(1, Math.floor(target / 40));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = current;
      }, 40);
    });
  }

  // ===== Screen 15: CTA Ripple =====
  const ctaRippleArea = document.getElementById('ctaRippleArea');
  if (ctaRippleArea) {
    ctaRippleArea.addEventListener('click', (e) => {
      const smiley = document.createElement('div');
      const emojis = ['😊', '😁', '😄', '🥰', '💚'];
      smiley.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      smiley.style.cssText = `
        position:fixed; left:${e.clientX}px; top:${e.clientY}px;
        font-size:28px; pointer-events:none; z-index:999;
        animation:ctaSmileUp 1.5s ease forwards;
      `;
      document.body.appendChild(smiley);
      setTimeout(() => smiley.remove(), 1500);
    });
  }

  // Add smile animation
  const smileStyle = document.createElement('style');
  smileStyle.textContent = `@keyframes ctaSmileUp{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-80px) scale(1.5)}}`;
  document.head.appendChild(smileStyle);

  // ===== Global Ambient Particles =====
  const ambientCanvas = document.createElement('canvas');
  ambientCanvas.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;opacity:0.5;';
  document.body.appendChild(ambientCanvas);
  const actx = ambientCanvas.getContext('2d');
  let ambientParticles = [];

  function resizeAmbient() {
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
  }
  resizeAmbient();
  window.addEventListener('resize', resizeAmbient);

  // Create floating particles
  for (let i = 0; i < 25; i++) {
    ambientParticles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 1 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: -0.2 - Math.random() * 0.4,
      opacity: 0.1 + Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2
    });
  }

  function drawAmbient() {
    actx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
    ambientParticles.forEach(p => {
      p.phase += 0.015;
      p.x += p.speedX + Math.sin(p.phase) * 0.3;
      p.y += p.speedY;
      
      // Wrap around
      if (p.y < -10) { p.y = ambientCanvas.height + 10; p.x = Math.random() * ambientCanvas.width; }
      if (p.x < -10) p.x = ambientCanvas.width + 10;
      if (p.x > ambientCanvas.width + 10) p.x = -10;

      const op = p.opacity * (0.5 + 0.5 * Math.sin(p.phase));
      actx.save();
      actx.globalAlpha = op;
      // Soft glow circle
      const grad = actx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      grad.addColorStop(0, 'rgba(45,184,123,0.6)');
      grad.addColorStop(0.5, 'rgba(78,205,196,0.2)');
      grad.addColorStop(1, 'rgba(45,184,123,0)');
      actx.fillStyle = grad;
      actx.beginPath();
      actx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      actx.fill();
      // Core dot
      actx.fillStyle = 'rgba(255,255,255,0.8)';
      actx.beginPath();
      actx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
      actx.fill();
      actx.restore();
    });
    requestAnimationFrame(drawAmbient);
  }
  drawAmbient();

})();
