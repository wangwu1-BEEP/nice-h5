/**
 * 纳爱斯牙膏互动广告 H5 - 交互逻辑
 * 纯原生JS，零依赖
 */

(function () {
  'use strict';

  // ========== Global State ==========
  let currentPage = 0;
  const totalPages = 13;
  let isTransitioning = false;
  let touchStartY = 0;
  let touchStartX = 0;
  let touchStartTime = 0;

  const wrapper = document.getElementById('pagesWrapper');
  const navDots = document.getElementById('navDots');
  const pageIndicator = document.getElementById('pageIndicator');

  // ========== Initialize ==========
  function init() {
    createNavDots();
    createOpeningLeaves();
    initPageSwitching();
    initRootPress();
    initBrushing();
    initCompareSlider();
    initReviewsCarousel();
    initParticleCanvas();
  }

  // ========== Navigation Dots ==========
  function createNavDots() {
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goToPage(i));
      navDots.appendChild(dot);
    }
  }

  function updateNavDots() {
    const dots = navDots.querySelectorAll('.nav-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentPage));
  }

  function updatePageIndicator() {
    pageIndicator.textContent = (currentPage + 1) + ' / ' + totalPages;
  }

  // ========== Page Switching ==========
  function goToPage(index) {
    if (isTransitioning || index < 0 || index >= totalPages || index === currentPage) return;
    isTransitioning = true;
    currentPage = index;
    wrapper.style.transform = 'translateY(-' + (currentPage * 100) + 'vh)';
    updateNavDots();
    updatePageIndicator();
    setTimeout(() => { isTransitioning = false; }, 700);
  }

  function nextPage() { goToPage(currentPage + 1); }
  function prevPage() { goToPage(currentPage - 1); }

  function initPageSwitching() {
    // Touch events - avoid conflict with interactive areas
    const interactiveSelectors = '.tooth-area, .compare-slider, .game-area, .family-scroll, .reviews-carousel';

    document.addEventListener('touchstart', function (e) {
      if (e.target.closest(interactiveSelectors)) return;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      touchStartTime = Date.now();
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
      if (e.target.closest(interactiveSelectors)) return;
      if (!touchStartTime) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      const deltaX = touchStartX - e.changedTouches[0].clientX;
      const elapsed = Date.now() - touchStartTime;

      // Only handle vertical swipes
      if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 50 && elapsed < 500) {
        if (deltaY > 0) nextPage();
        else prevPage();
      }
      touchStartTime = 0;
    }, { passive: true });

    // Mouse wheel
    let wheelTimeout = null;
    document.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (wheelTimeout) return;
      wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 800);
      if (e.deltaY > 30) nextPage();
      else if (e.deltaY < -30) prevPage();
    }, { passive: false });

    // Keyboard
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); nextPage(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); prevPage(); }
    });

    // Start button
    document.getElementById('startBtn').addEventListener('click', nextPage);
  }

  // ========== Screen 1: Opening Leaves ==========
  function createOpeningLeaves() {
    const page = document.querySelector('.page-opening');
    const leaves = ['🍃', '🌿', '☘️', '🍀'];
    for (let i = 0; i < 12; i++) {
      const leaf = document.createElement('div');
      leaf.className = 'leaf-particle';
      leaf.textContent = leaves[Math.floor(Math.random() * leaves.length)];
      leaf.style.left = Math.random() * 100 + '%';
      leaf.style.fontSize = (16 + Math.random() * 20) + 'px';
      leaf.style.animationDuration = (6 + Math.random() * 8) + 's';
      leaf.style.animationDelay = (Math.random() * 10) + 's';
      leaf.style.opacity = 0.4 + Math.random() * 0.4;
      page.appendChild(leaf);
    }
  }

  // ========== Screen 2: Pain Points ==========
  window.togglePain = function (el) {
    el.classList.toggle('revealed');
    addRipple(el);
  };

  // ========== Screen 3: Root Press ==========
  function initRootPress() {
    const area = document.getElementById('rootPressArea');
    const reveal = document.getElementById('rootReveal');
    let pressTimer = null;

    function startPress() {
      area.classList.add('pressing');
      pressTimer = setTimeout(() => {
        reveal.classList.add('show');
      }, 1200);
    }

    function endPress() {
      area.classList.remove('pressing');
      if (pressTimer) clearTimeout(pressTimer);
    }

    area.addEventListener('mousedown', startPress);
    area.addEventListener('mouseup', endPress);
    area.addEventListener('mouseleave', endPress);
    area.addEventListener('touchstart', startPress, { passive: true });
    area.addEventListener('touchend', endPress);
  }

  // ========== Screen 5: GUM4X Tech ==========
  window.toggleTech = function (el) {
    const wasActive = el.classList.contains('active');
    document.querySelectorAll('.tech-node').forEach(n => n.classList.remove('active'));
    if (!wasActive) el.classList.add('active');
    addRipple(el);
  };

  // ========== Screen 6: Ingredients ==========
  window.toggleIngredient = function (el) {
    const wasActive = el.classList.contains('active');
    document.querySelectorAll('.ingredient-card').forEach(c => c.classList.remove('active'));
    if (!wasActive) el.classList.add('active');
  };

  // ========== Screen 7: Flip Cards ==========
  window.flipCard = function (el) {
    el.classList.toggle('flipped');
  };

  // ========== Screen 8: Brushing ==========
  function initBrushing() {
    const area = document.getElementById('toothArea');
    const progressBar = document.getElementById('brushProgress');
    const brushText = document.getElementById('brushText');
    const teeth = area.querySelectorAll('.tooth');
    let cleanedCount = 0;
    const totalTeeth = teeth.length;
    let isBrushing = false;

    function cleanTooth(tooth) {
      if (tooth.classList.contains('clean')) return;
      tooth.classList.remove('dirty');
      tooth.classList.add('clean');
      const gum = tooth.querySelector('.tooth-gum');
      if (gum) {
        gum.classList.remove('inflamed');
        gum.classList.add('healthy');
      }
      cleanedCount++;
      const progress = (cleanedCount / totalTeeth) * 100;
      progressBar.style.width = progress + '%';

      // Add foam
      const rect = tooth.getBoundingClientRect();
      const areaRect = area.getBoundingClientRect();
      for (let i = 0; i < 3; i++) {
        const foam = document.createElement('div');
        foam.className = 'foam-particle';
        foam.style.left = (rect.left - areaRect.left + rect.width / 2 + (Math.random() - 0.5) * 20) + 'px';
        foam.style.top = (rect.top - areaRect.top + rect.height / 2 + (Math.random() - 0.5) * 20) + 'px';
        foam.style.width = (8 + Math.random() * 12) + 'px';
        foam.style.height = foam.style.width;
        area.appendChild(foam);
        setTimeout(() => foam.remove(), 800);
      }

      if (cleanedCount >= totalTeeth) {
        brushText.textContent = '✨ 刷牙完成！牙齿焕然一新！';
        brushText.style.color = '#2DB87B';
        brushText.style.fontWeight = '600';
      } else {
        brushText.textContent = '刷牙进度 ' + Math.round(progress) + '%';
      }
    }

    function handleBrushMove(clientX, clientY) {
      if (!isBrushing) return;
      const el = document.elementFromPoint(clientX, clientY);
      if (el) {
        const tooth = el.closest('.tooth');
        if (tooth && tooth.classList.contains('dirty')) {
          cleanTooth(tooth);
        }
      }
    }

    area.addEventListener('mousedown', function (e) {
      isBrushing = true;
      handleBrushMove(e.clientX, e.clientY);
    });
    document.addEventListener('mousemove', function (e) {
      handleBrushMove(e.clientX, e.clientY);
    });
    document.addEventListener('mouseup', function () { isBrushing = false; });

    area.addEventListener('touchstart', function (e) {
      isBrushing = true;
      const t = e.touches[0];
      handleBrushMove(t.clientX, t.clientY);
    }, { passive: true });
    area.addEventListener('touchmove', function (e) {
      e.preventDefault();
      const t = e.touches[0];
      handleBrushMove(t.clientX, t.clientY);
    }, { passive: false });
    area.addEventListener('touchend', function () { isBrushing = false; });
  }

  // ========== Screen 9: Compare Slider ==========
  function initCompareSlider() {
    const container = document.getElementById('compareContainer');
    const slider = document.getElementById('compareSlider');
    const afterLayer = document.getElementById('compareAfter');
    let isDragging = false;

    function updateSlider(clientX) {
      const rect = container.getBoundingClientRect();
      let x = clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const pct = (x / rect.width) * 100;
      slider.style.left = pct + '%';
      afterLayer.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
    }

    slider.addEventListener('mousedown', function (e) {
      isDragging = true;
      e.preventDefault();
    });
    document.addEventListener('mousemove', function (e) {
      if (isDragging) updateSlider(e.clientX);
    });
    document.addEventListener('mouseup', function () { isDragging = false; });

    slider.addEventListener('touchstart', function (e) {
      isDragging = true;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (isDragging) {
        e.preventDefault();
        updateSlider(e.touches[0].clientX);
      }
    }, { passive: false });
    document.addEventListener('touchend', function () { isDragging = false; });
  }

  // ========== Screen 11: Mint Game ==========
  let gameScore = 0;
  let gameTimer = null;
  let gameLeafInterval = null;
  let gameRunning = false;

  window.resetGame = function () {
    gameScore = 0;
    document.getElementById('gameScore').textContent = '0';
    document.getElementById('gameTimer').textContent = '15';
    document.getElementById('gameResult').classList.remove('show');
    document.getElementById('gameStartBtn').style.display = '';
    document.getElementById('gameArea').innerHTML = '';
    gameRunning = false;
    if (gameTimer) clearInterval(gameTimer);
    if (gameLeafInterval) clearInterval(gameLeafInterval);
  };

  document.getElementById('gameStartBtn').addEventListener('click', function () {
    if (gameRunning) return;
    gameRunning = true;
    gameScore = 0;
    let timeLeft = 15;
    this.style.display = 'none';
    document.getElementById('gameResult').classList.remove('show');
    document.getElementById('gameScore').textContent = '0';

    // Timer
    gameTimer = setInterval(function () {
      timeLeft--;
      document.getElementById('gameTimer').textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(gameTimer);
        clearInterval(gameLeafInterval);
        gameRunning = false;
        showGameResult();
      }
    }, 1000);

    // Spawn leaves
    const area = document.getElementById('gameArea');
    gameLeafInterval = setInterval(function () {
      if (!gameRunning) return;
      const leaf = document.createElement('div');
      leaf.className = 'game-leaf';
      const leafEmojis = ['🍃', '🌿', '☘️', '🍀', '🧴'];
      leaf.textContent = leafEmojis[Math.floor(Math.random() * leafEmojis.length)];
      leaf.style.left = (10 + Math.random() * 80) + '%';
      const duration = 2.5 + Math.random() * 2;
      leaf.style.animationDuration = duration + 's';

      leaf.addEventListener('click', function () {
        if (!gameRunning) return;
        gameScore++;
        document.getElementById('gameScore').textContent = gameScore;
        this.style.transform = 'scale(1.8)';
        this.style.opacity = '0';
        setTimeout(() => this.remove(), 200);
      });

      leaf.addEventListener('touchstart', function (e) {
        e.stopPropagation();
        if (!gameRunning) return;
        gameScore++;
        document.getElementById('gameScore').textContent = gameScore;
        this.style.transform = 'scale(1.8)';
        this.style.opacity = '0';
        setTimeout(() => this.remove(), 200);
      }, { passive: true });

      area.appendChild(leaf);
      setTimeout(() => { if (leaf.parentNode) leaf.remove(); }, duration * 1000);
    }, 600);
  });

  function showGameResult() {
    const result = document.getElementById('gameResult');
    document.getElementById('gameResultScore').textContent = gameScore;
    result.classList.add('show');
    const area = document.getElementById('gameArea');
    area.innerHTML = '';
  }

  // ========== Screen 12: Reviews Carousel ==========
  function initReviewsCarousel() {
    const track = document.getElementById('reviewsTrack');
    const dots = document.querySelectorAll('#reviewsDots .reviews-dot');
    let currentReview = 0;
    const totalReviews = 3;

    function goToReview(index) {
      currentReview = index;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }

    // Auto-play
    setInterval(function () {
      if (currentPage !== 11) return; // Only auto-play when visible
      goToReview((currentReview + 1) % totalReviews);
    }, 4000);

    // Dot click
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => goToReview(i));
    });

    // Swipe on reviews
    let reviewStartX = 0;
    const carousel = document.querySelector('.reviews-carousel');
    carousel.addEventListener('touchstart', function (e) {
      reviewStartX = e.touches[0].clientX;
    }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      const delta = reviewStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) {
        if (delta > 0) goToReview(Math.min(currentReview + 1, totalReviews - 1));
        else goToReview(Math.max(currentReview - 1, 0));
      }
    }, { passive: true });
  }

  // ========== Screen 13: CTA Actions ==========
  window.shareAction = function () {
    if (navigator.share) {
      navigator.share({
        title: '纳爱斯 · 根源修护之旅',
        text: '纳爱斯养龈健齿牙膏，根源修护力，笑容超元气！',
        url: window.location.href
      }).catch(() => { });
    } else {
      // Fallback: copy URL
      const input = document.createElement('input');
      input.value = window.location.href;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      showToast('链接已复制，快去分享吧！');
    }
  };

  window.buyAction = function () {
    showToast('正在前往购买页面...');
  };

  function showToast(msg) {
    const existing = document.querySelector('.h5-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'h5-toast';
    toast.textContent = msg;
    toast.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);' +
      'padding:12px 24px;background:rgba(13,59,46,0.9);color:#fff;border-radius:12px;' +
      'font-size:14px;z-index:10000;animation:fadeInUp 0.3s ease;pointer-events:none;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  // ========== Ripple Effect ==========
  function addRipple(el) {
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = '50%';
    ripple.style.top = '50%';
    ripple.style.marginLeft = -(size / 2) + 'px';
    ripple.style.marginTop = -(size / 2) + 'px';
    el.style.position = 'relative';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }

  // ========== Particle Canvas (Bubbles) ==========
  function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let bubbles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function Bubble() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + 20;
      this.r = 2 + Math.random() * 4;
      this.speed = 0.3 + Math.random() * 0.8;
      this.opacity = 0.1 + Math.random() * 0.2;
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = 0.01 + Math.random() * 0.02;
    }

    for (let i = 0; i < 20; i++) {
      const b = new Bubble();
      b.y = Math.random() * canvas.height;
      bubbles.push(b);
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubbles.forEach(function (b) {
        b.y -= b.speed;
        b.wobble += b.wobbleSpeed;
        b.x += Math.sin(b.wobble) * 0.5;
        if (b.y < -20) {
          b.y = canvas.height + 20;
          b.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45,184,123,' + b.opacity + ')';
        ctx.fill();
      });
      requestAnimationFrame(animate);
    }
    animate();
  }

  // ========== DOM Ready ==========
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
