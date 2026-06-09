(function(){
  'use strict';

  var totalPages = 15;
  var currentPage = 0;
  var isAnimating = false;

  // ===== Page Navigation =====
  var wrapper = document.getElementById('pagesWrapper');
  var pages = document.querySelectorAll('.page');
  var navDotsContainer = document.getElementById('navDots');
  var pageIndicator = document.getElementById('pageIndicator');

  // Create nav dots
  for (var i = 0; i < totalPages; i++) {
    var dot = document.createElement('button');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('data-page', i);
    navDotsContainer.appendChild(dot);
  }
  var navDots = document.querySelectorAll('.nav-dot');

  function goToPage(index) {
    if (index < 0 || index >= totalPages || isAnimating) return;
    isAnimating = true;
    currentPage = index;
    wrapper.style.transform = 'translateY(-' + (index * 100) + 'vh)';
    pageIndicator.textContent = (index + 1) + ' / ' + totalPages;

    navDots.forEach(function(d, idx) {
      d.classList.toggle('active', idx === index);
    });

    triggerPageAnimations(index);
    // Brand number animation
    if (index === 13) animateBrandNumbers();

    setTimeout(function() { isAnimating = false; }, 650);
  }

  function triggerPageAnimations(index) {
    pages.forEach(function(p, idx) {
      if (idx === index) {
        p.classList.add('active');
      } else {
        p.classList.remove('active');
      }
    });
  }

  // Nav dot click
  navDotsContainer.addEventListener('click', function(e) {
    var dot = e.target.closest('.nav-dot');
    if (!dot) return;
    goToPage(parseInt(dot.getAttribute('data-page')));
  });

  // ===== Touch & Mouse Swipe =====
  var touchStartY = 0, touchStartX = 0, touchStartTime = 0;
  var interactiveSelectors = '.battle-grid,.compare-slider,.family-scroll,.reviews-carousel,.lab-ingredients,.stories-scroll,.tooth-area,.checkup-viewport';

  document.addEventListener('touchstart', function(e) {
    if (e.target.closest(interactiveSelectors)) return;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    touchStartTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', function(e) {
    if (e.target.closest(interactiveSelectors)) return;
    var dy = touchStartY - e.changedTouches[0].clientY;
    var dx = touchStartX - e.changedTouches[0].clientX;
    var dt = Date.now() - touchStartTime;
    var absDy = Math.abs(dy), absDx = Math.abs(dx);

    if (absDy < 30) return;
    if (absDx / absDy > 0.6) return;

    // Quick swipe
    if (dt < 1200 && absDy > 30) {
      goToPage(currentPage + (dy > 0 ? 1 : -1));
    }
    // Slow drag
    else if (absDy > 80) {
      goToPage(currentPage + (dy > 0 ? 1 : -1));
    }
  }, { passive: true });

  // Mouse wheel
  var wheelTimer;
  document.addEventListener('wheel', function(e) {
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function() {
      if (Math.abs(e.deltaY) > 30) {
        goToPage(currentPage + (e.deltaY > 0 ? 1 : -1));
      }
    }, 80);
  }, { passive: true });

  // ===== Screen 1: Opening Leaves =====
  function createLeaves() {
    var opening = document.querySelector('.page-opening');
    var leafEmojis = ['🍃', '🌿', '☘️'];
    for (var i = 0; i < 8; i++) {
      var leaf = document.createElement('div');
      leaf.className = 'leaf-particle';
      leaf.textContent = leafEmojis[Math.floor(Math.random() * leafEmojis.length)];
      leaf.style.left = Math.random() * 100 + '%';
      leaf.style.fontSize = (16 + Math.random() * 16) + 'px';
      leaf.style.animationDuration = (6 + Math.random() * 6) + 's';
      leaf.style.animationDelay = (Math.random() * 8) + 's';
      opening.appendChild(leaf);
    }
  }
  createLeaves();

  // ===== Screen 2: 口腔自检 =====
  var checkupScore = 100;
  var checkupZones = document.querySelectorAll('.checkup-zone');
  checkupZones.forEach(function(zone) {
    zone.addEventListener('click', function() {
      if (zone.classList.contains('revealed')) return;
      zone.classList.add('revealed');
      checkupScore -= 20;
      var scoreEl = document.getElementById('checkupScore');
      scoreEl.textContent = Math.max(checkupScore, 20);
      if (checkupScore <= 60) scoreEl.classList.add('warning');
    });
  });

  // ===== Screen 3: Root Cause =====
  var pressArea = document.getElementById('rootPressArea');
  var depthBar = document.getElementById('rootDepthBar');
  var rootReveal = document.getElementById('rootReveal');
  var pressTimer = null;
  var pressDepth = 0;
  var rootRevealed = false;

  function startPress() {
    if (rootRevealed) return;
    pressArea.classList.add('pressing');
    pressDepth = 0;
    pressTimer = setInterval(function() {
      pressDepth += 2;
      if (pressDepth > 100) pressDepth = 100;
      pressArea.style.setProperty('--depth', pressDepth + '%');
      if (pressDepth >= 100) {
        clearInterval(pressTimer);
        endPress();
      }
    }, 40);
  }
  function endPress() {
    clearInterval(pressTimer);
    if (pressDepth >= 100 && !rootRevealed) {
      rootRevealed = true;
      rootReveal.classList.add('show');
      // Animate the tree healing
      var heals = rootReveal.querySelectorAll('.root-heal');
      heals.forEach(function(h) { h.classList.add('root-heal-active'); });
      var crownHeal = rootReveal.querySelector('.root-crown-heal');
      if (crownHeal) crownHeal.style.opacity = '1';
    } else {
      pressArea.classList.remove('pressing');
      pressArea.style.setProperty('--depth', '0%');
    }
  }
  pressArea.addEventListener('mousedown', startPress);
  pressArea.addEventListener('mouseup', endPress);
  pressArea.addEventListener('mouseleave', function() { if (pressTimer) endPress(); });
  pressArea.addEventListener('touchstart', function(e) { e.stopPropagation(); startPress(); }, { passive: true });
  pressArea.addEventListener('touchend', function(e) { e.stopPropagation(); endPress(); }, { passive: true });

  // ===== Screen 5: GUM4X Tech =====
  var techBtns = document.querySelectorAll('.tech-node-btn');
  var techPanels = document.querySelectorAll('.tech-demo-panel');
  techBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var tech = btn.getAttribute('data-tech');
      techBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      techPanels.forEach(function(p) {
        p.classList.toggle('active', p.getAttribute('data-panel') === tech);
      });
    });
  });

  // ===== Screen 6: 成分实验室 =====
  var labBottles = document.querySelectorAll('.lab-bottle');
  var labMixer = document.getElementById('labMixer');
  var labPaste = document.getElementById('labPaste');
  var labMixerLabel = document.getElementById('labMixerLabel');
  var labCountEl = document.getElementById('labCount');
  var labEffect = document.getElementById('labEffect');
  var labComplete = document.getElementById('labComplete');
  var labIngredients = document.getElementById('labIngredients');
  var labAdded = 0;
  var ingredientEffects = {
    honeysuckle: { name: '金银花', effect: '清热解毒，减少牙龈红肿', color: 'rgba(255,179,71,0.15)' },
    mint: { name: '薄荷', effect: '清凉舒缓，消除口腔异味', color: 'rgba(45,184,123,0.2)' },
    notoginseng: { name: '三七', effect: '活血化瘀，修护牙龈微损伤', color: 'rgba(78,205,196,0.15)' },
    strontium: { name: '氯化锶', effect: '封闭牙本质小管，根源抗敏', color: 'rgba(100,149,237,0.15)' }
  };

  labBottles.forEach(function(bottle) {
    bottle.addEventListener('click', function() {
      if (bottle.classList.contains('used')) return;
      var ing = bottle.getAttribute('data-ingredient');
      bottle.classList.add('used');
      labAdded++;
      labMixer.classList.add('has-ingredient', 'has-' + labAdded);
      labMixerLabel.textContent = ingredientEffects[ing].name + '已加入';
      labCountEl.textContent = labAdded + '/4';
      labEffect.innerHTML = '<strong>' + ingredientEffects[ing].name + '</strong>：' + ingredientEffects[ing].effect;

      if (labAdded >= 4) {
        setTimeout(function() {
          labComplete.classList.add('show');
        }, 600);
      }
    });

    // Touch drag support
    bottle.addEventListener('touchstart', function(e) {
      e.stopPropagation();
    }, { passive: true });
  });

  // ===== Screen 7: Data Cards =====
  var dataCards = document.querySelectorAll('.data-card');
  dataCards.forEach(function(card) {
    card.addEventListener('click', function() {
      // Calculate height for flip
      var front = card.querySelector('.data-card-front');
      var back = card.querySelector('.data-card-back');
      var h = Math.max(front.scrollHeight, back.scrollHeight);
      card.querySelector('.data-card-inner').style.height = h + 'px';
      card.classList.toggle('flipped');
    });
  });
  // Set initial heights
  function fixDataCardHeights() {
    dataCards.forEach(function(card) {
      var front = card.querySelector('.data-card-front');
      var back = card.querySelector('.data-card-back');
      var h = Math.max(front.scrollHeight, back.scrollHeight);
      card.querySelector('.data-card-inner').style.height = h + 'px';
    });
  }
  setTimeout(fixDataCardHeights, 100);

  // ===== Screen 8: 牙菌斑大战 =====
  var battleRunning = false;
  var battleScore = 0;
  var battleLives = 5;
  var activePlagues = {};
  var battleTimerVal = null;
  var battleSpawnTimer = null;
  var waveCooldown = false;
  var plagueTypes = [
    { type: 'small', emoji: '🦠', hp: 1, score: 1, class: 'small' },
    { type: 'big', emoji: '👾', hp: 2, score: 3, class: 'big' },
    { type: 'golden', emoji: '👑', hp: 1, score: 5, class: 'golden' }
  ];

  function spawnPlague() {
    var available = [];
    for (var i = 0; i < 9; i++) {
      if (!activePlagues[i]) available.push(i);
    }
    if (available.length === 0) return;
    var cellIdx = available[Math.floor(Math.random() * available.length)];
    var typeIdx = Math.random() < 0.1 ? 2 : (Math.random() < 0.3 ? 1 : 0);
    var plague = plagueTypes[typeIdx];
    activePlagues[cellIdx] = { type: plague.type, hp: plague.hp, score: plague.score };

    var cell = document.querySelector('.battle-cell[data-cell="' + cellIdx + '"]');
    cell.classList.add('has-plague');
    var plagueEl = document.createElement('div');
    plagueEl.className = 'battle-plague ' + plague.class;
    plagueEl.textContent = plague.emoji;
    cell.appendChild(plagueEl);

    // Auto disappear
    var timeout = plague.type === 'golden' ? 2000 : (plague.type === 'big' ? 3500 : 3000);
    setTimeout(function() {
      if (activePlagues[cellIdx] && activePlagues[cellIdx].type === plague.type) {
        removePlague(cellIdx, true);
      }
    }, timeout);
  }

  function removePlague(idx, damaged) {
    var cell = document.querySelector('.battle-cell[data-cell="' + idx + '"]');
    if (!cell) return;
    var plagueEl = cell.querySelector('.battle-plague');
    if (plagueEl) plagueEl.remove();
    cell.classList.remove('has-plague');
    delete activePlagues[idx];

    if (damaged && battleRunning) {
      battleLives--;
      document.getElementById('battleLives').textContent = battleLives;
      cell.classList.add('damaged');
      setTimeout(function() { cell.classList.remove('damaged'); }, 500);
      if (battleLives <= 0) endBattle();
    }
  }

  function hitPlague(idx) {
    var plague = activePlagues[idx];
    if (!plague) return;
    plague.hp--;
    var cell = document.querySelector('.battle-cell[data-cell="' + idx + '"]');
    cell.classList.add('hit');
    setTimeout(function() { cell.classList.remove('hit'); }, 300);

    if (plague.hp <= 0) {
      battleScore += plague.score;
      document.getElementById('battleScore').textContent = battleScore;
      removePlague(idx, false);
    }
  }

  function triggerWave(cellIdx) {
    if (waveCooldown || !battleRunning) return;
    waveCooldown = true;
    var cooldownEl = document.getElementById('battleCooldown');
    cooldownEl.textContent = '冷却中...';
    cooldownEl.classList.add('cooling');

    // Get adjacent cells (3x3 grid)
    var row = Math.floor(cellIdx / 3);
    var col = cellIdx % 3;
    var targets = [];
    for (var r = row - 1; r <= row + 1; r++) {
      for (var c = col - 1; c <= col + 1; c++) {
        if (r >= 0 && r < 3 && c >= 0 && c < 3) {
          targets.push(r * 3 + c);
        }
      }
    }

    targets.forEach(function(t) {
      var cell = document.querySelector('.battle-cell[data-cell="' + t + '"]');
      cell.classList.add('wave-hit');
      setTimeout(function() { cell.classList.remove('wave-hit'); }, 500);
      if (activePlagues[t]) {
        battleScore += activePlagues[t].score;
        removePlague(t, false);
      }
    });
    document.getElementById('battleScore').textContent = battleScore;

    setTimeout(function() {
      waveCooldown = false;
      cooldownEl.textContent = '冲击波就绪';
      cooldownEl.classList.remove('cooling');
    }, 8000);
  }

  var longPressCell = null;
  var longPressTimer = null;

  function endBattle() {
    battleRunning = false;
    clearInterval(battleTimerVal);
    clearTimeout(battleSpawnTimer);
    // Clear all plagues
    document.querySelectorAll('.battle-cell').forEach(function(c) {
      c.classList.remove('has-plague', 'damaged');
      var p = c.querySelector('.battle-plague');
      if (p) p.remove();
    });
    activePlagues = {};
    document.getElementById('battleResultScore').textContent = battleScore;
    var resultText = '';
    if (battleScore >= 25) resultText = '🎉 口腔卫士！牙菌斑闻风丧胆！';
    else if (battleScore >= 15) resultText = '💪 修护达人！继续保持！';
    else if (battleScore >= 8) resultText = '🌱 初露锋芒，再来一次？';
    else resultText = '😂 牙菌斑太狡猾了，再试试？';
    document.getElementById('battleResultText').textContent = resultText;
    document.getElementById('battleResult').classList.add('show');
  }

  function initBattleGame() {
    var grid = document.getElementById('battleGrid');

    grid.addEventListener('click', function(e) {
      var cell = e.target.closest('.battle-cell');
      if (!cell || !battleRunning) return;
      var idx = parseInt(cell.getAttribute('data-cell'));
      if (activePlagues[idx]) {
        hitPlague(idx);
      }
    });

    // Long press for wave
    grid.addEventListener('touchstart', function(e) {
      var cell = e.target.closest('.battle-cell');
      if (!cell || !battleRunning) return;
      e.stopPropagation();
      longPressCell = parseInt(cell.getAttribute('data-cell'));
      longPressTimer = setTimeout(function() {
        triggerWave(longPressCell);
        longPressCell = null;
      }, 800);
    }, { passive: true });

    grid.addEventListener('touchend', function(e) {
      clearTimeout(longPressTimer);
      var cell = e.target.closest('.battle-cell');
      if (!cell || !battleRunning) return;
      e.stopPropagation();
      var idx = parseInt(cell.getAttribute('data-cell'));
      if (activePlagues[idx] && longPressCell === idx) {
        hitPlague(idx);
      }
      longPressCell = null;
    }, { passive: true });

    grid.addEventListener('touchmove', function() {
      clearTimeout(longPressTimer);
      longPressCell = null;
    }, { passive: true });

    // Start button
    document.getElementById('battleStartBtn').addEventListener('click', startBattle);
    document.getElementById('battleRestartBtn').addEventListener('click', function() {
      document.getElementById('battleResult').classList.remove('show');
      startBattle();
    });
  }

  function startBattle() {
    if (battleRunning) return;
    battleRunning = true;
    battleScore = 0;
    battleLives = 5;
    activePlagues = {};
    waveCooldown = false;
    var timeLeft = 25;
    document.getElementById('battleStartBtn').style.display = 'none';
    document.getElementById('battleResult').classList.remove('show');
    document.getElementById('battleScore').textContent = '0';
    document.getElementById('battleLives').textContent = '5';
    document.getElementById('battleTimer').textContent = '25';
    document.getElementById('battleCooldown').textContent = '冲击波就绪';
    document.getElementById('battleCooldown').classList.remove('cooling');

    document.querySelectorAll('.battle-cell').forEach(function(c) {
      c.className = 'battle-cell';
      c.querySelector('.battle-tooth').style.filter = '';
    });

    battleTimerVal = setInterval(function() {
      timeLeft--;
      document.getElementById('battleTimer').textContent = timeLeft;
      if (timeLeft <= 0) endBattle();
    }, 1000);

    var spawnRate = 1400;
    function scheduleSpawn() {
      if (!battleRunning) return;
      spawnPlague();
      var elapsed = 25 - parseInt(document.getElementById('battleTimer').textContent);
      spawnRate = Math.max(600, 1400 - elapsed * 40);
      battleSpawnTimer = setTimeout(scheduleSpawn, spawnRate);
    }
    scheduleSpawn();
  }

  // ===== Screen 9: Brushing =====
  function initBrushing() {
    var toothArea = document.getElementById('toothArea');
    var progressBar = document.getElementById('brushProgressBar');
    var directionEl = document.getElementById('brushDirection');
    var directions = [
      { arrow: '⬆️', text: '上下刷' },
      { arrow: '⬇️', text: '内侧刷' },
      { arrow: '🔄', text: '咬合面刷' }
    ];
    var dirIdx = 0;
    var brushProgress = 0;
    var teeth = toothArea.querySelectorAll('.tooth');
    var gums = toothArea.querySelectorAll('.tooth-gum');
    var cleaned = 0;
    var total = teeth.length;

    toothArea.addEventListener('touchstart', function(e) { e.stopPropagation(); }, { passive: true });
    toothArea.addEventListener('touchmove', function(e) {
      e.stopPropagation();
      e.preventDefault();
      var touch = e.touches[0];
      var el = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!el) return;
      var tooth = el.closest('.tooth') || (el.classList.contains('tooth') ? el : null);
      if (tooth && tooth.classList.contains('dirty')) {
        tooth.classList.remove('dirty');
        tooth.classList.add('clean');
        cleaned++;
        brushProgress = (cleaned / total) * 100;
        progressBar.style.width = brushProgress + '%';

        // Foam particle
        var foam = document.createElement('div');
        foam.className = 'foam-particle';
        foam.style.left = (Math.random() * 80 + 10) + '%';
        foam.style.top = (Math.random() * 80 + 10) + '%';
        foam.style.width = foam.style.height = (8 + Math.random() * 12) + 'px';
        foam.style.pointerEvents = 'none';
        toothArea.appendChild(foam);
        setTimeout(function() { foam.remove(); }, 800);

        // Change direction hint
        if (cleaned % 5 === 0 && dirIdx < directions.length - 1) {
          dirIdx++;
          directionEl.innerHTML = '<span class="brush-arrow">' + directions[dirIdx].arrow + '</span> ' + directions[dirIdx].text;
        }

        // Heal gums when enough teeth cleaned
        if (brushProgress >= 60) {
          gums.forEach(function(g) {
            g.classList.remove('inflamed');
            g.classList.add('healthy');
          });
        }
      }
    });

    // Mouse support
    var mouseDown = false;
    toothArea.addEventListener('mousedown', function() { mouseDown = true; });
    document.addEventListener('mouseup', function() { mouseDown = false; });
    toothArea.addEventListener('mousemove', function(e) {
      if (!mouseDown) return;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var tooth = el ? el.closest('.tooth') : null;
      if (tooth && tooth.classList.contains('dirty')) {
        tooth.classList.remove('dirty');
        tooth.classList.add('clean');
        cleaned++;
        brushProgress = (cleaned / total) * 100;
        progressBar.style.width = brushProgress + '%';
        if (brushProgress >= 60) {
          gums.forEach(function(g) { g.classList.remove('inflamed'); g.classList.add('healthy'); });
        }
      }
    });
  }

  // ===== Screen 10: Before/After =====
  function initCompareSlider() {
    var container = document.querySelector('.compare-container');
    var slider = document.getElementById('compareSlider');
    var afterEl = document.getElementById('compareAfter');
    var feelingEl = document.getElementById('compareFeeling');
    var isDragging = false;
    var days = document.querySelectorAll('.compare-day');
    var feelings = {
      0: '刚开始使用，坚持就是胜利',
      7: '第7天，牙龈开始舒适',
      14: '第14天，牙齿逐渐亮白',
      28: '第28天，笑容自信绽放！'
    };

    function updateSlider(x) {
      var rect = container.getBoundingClientRect();
      var pos = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
      slider.style.left = (pos * 100) + '%';
      afterEl.style.clipPath = 'inset(0 ' + ((1 - pos) * 100) + '% 0 0)';
    }

    slider.addEventListener('touchstart', function(e) { e.stopPropagation(); isDragging = true; }, { passive: true });
    document.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      updateSlider(e.touches[0].clientX);
    }, { passive: true });
    document.addEventListener('touchend', function() { isDragging = false; });

    slider.addEventListener('mousedown', function() { isDragging = true; });
    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      updateSlider(e.clientX);
    });
    document.addEventListener('mouseup', function() { isDragging = false; });

    // Click to position
    container.addEventListener('click', function(e) {
      updateSlider(e.clientX);
    });

    // Timeline days
    days.forEach(function(day) {
      day.addEventListener('click', function() {
        days.forEach(function(d) { d.classList.remove('active'); });
        day.classList.add('active');
        var dayVal = parseInt(day.getAttribute('data-day'));
        feelingEl.textContent = feelings[dayVal] || '';
        // Move slider to correspond
        var pct = dayVal / 28;
        slider.style.left = (pct * 100) + '%';
        afterEl.style.clipPath = 'inset(0 ' + ((1 - pct) * 100) + '% 0 0)';
      });
    });
  }

  // ===== Screen 11: Product Family =====
  var familyScroll = document.querySelector('.family-scroll');
  if (familyScroll) {
    familyScroll.addEventListener('touchstart', function(e) { e.stopPropagation(); }, { passive: true });
  }

  // ===== Screen 12: 笑容故事 =====
  var storyCards = document.querySelectorAll('.story-card');
  var currentStory = 0;
  var storiesScroll = document.querySelector('.stories-scroll');

  function showStory(idx) {
    currentStory = idx;
    storyCards.forEach(function(card, i) {
      if (i === idx) {
        card.style.display = 'flex';
        card.style.opacity = '1';
        card.style.transform = 'translateX(0)';
      } else {
        card.style.display = 'none';
      }
    });
  }
  showStory(0);

  if (storiesScroll) {
    var storyTouchStartX = 0;
    storiesScroll.addEventListener('touchstart', function(e) {
      e.stopPropagation();
      storyTouchStartX = e.touches[0].clientX;
    }, { passive: true });
    storiesScroll.addEventListener('touchend', function(e) {
      e.stopPropagation();
      var dx = storyTouchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 40) {
        var next = currentStory + (dx > 0 ? 1 : -1);
        if (next >= 0 && next < storyCards.length) showStory(next);
      }
    }, { passive: true });
  }

  // ===== Screen 13: Reviews Carousel =====
  var reviewsTrack = document.getElementById('reviewsTrack');
  var reviewsDotsContainer = document.getElementById('reviewsDots');
  var reviewCards = document.querySelectorAll('.review-card');
  var currentReview = 0;
  var reviewAutoTimer;

  // Create dots
  for (var ri = 0; ri < reviewCards.length; ri++) {
    var rdot = document.createElement('div');
    rdot.className = 'reviews-dot' + (ri === 0 ? ' active' : '');
    reviewsDotsContainer.appendChild(rdot);
  }
  var reviewDots = document.querySelectorAll('.reviews-dot');

  function goToReview(idx) {
    currentReview = idx;
    reviewsTrack.style.transform = 'translateX(-' + (idx * 100) + '%)';
    reviewDots.forEach(function(d, i) { d.classList.toggle('active', i === idx); });
  }

  function startReviewAuto() {
    reviewAutoTimer = setInterval(function() {
      goToReview((currentReview + 1) % reviewCards.length);
    }, 4000);
  }
  startReviewAuto();

  var reviewsCarousel = document.querySelector('.reviews-carousel');
  if (reviewsCarousel) {
    var reviewTouchStartX = 0;
    reviewsCarousel.addEventListener('touchstart', function(e) {
      e.stopPropagation();
      reviewTouchStartX = e.touches[0].clientX;
      clearInterval(reviewAutoTimer);
    }, { passive: true });
    reviewsCarousel.addEventListener('touchend', function(e) {
      e.stopPropagation();
      var dx = reviewTouchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 40) {
        var next = currentReview + (dx > 0 ? 1 : -1);
        if (next >= 0 && next < reviewCards.length) goToReview(next);
      }
      startReviewAuto();
    }, { passive: true });
  }

  // ===== Screen 14: Brand Number Animation =====
  var brandAnimated = false;
  function animateBrandNumbers() {
    if (brandAnimated) return;
    brandAnimated = true;
    var nums = document.querySelectorAll('.brand-stat-num');
    nums.forEach(function(num) {
      var target = parseInt(num.getAttribute('data-target'));
      var current = 0;
      var duration = 1500;
      var start = Date.now();
      function update() {
        var elapsed = Date.now() - start;
        var progress = Math.min(elapsed / duration, 1);
        // Ease out
        progress = 1 - Math.pow(1 - progress, 3);
        current = Math.round(target * progress);
        num.textContent = current;
        if (elapsed < duration) requestAnimationFrame(update);
      }
      update();
    });
  }

  // ===== Screen 15: CTA Ripple =====
  var ctaArea = document.getElementById('ctaRippleArea');
  var smileEmojis = ['😊', '😁', '😄', '🥰', '😆', '✨', '💚'];
  if (ctaArea) {
    ctaArea.addEventListener('click', function(e) {
      // Create floating smile
      var smile = document.createElement('div');
      smile.textContent = smileEmojis[Math.floor(Math.random() * smileEmojis.length)];
      smile.style.cssText = 'position:absolute;font-size:28px;pointer-events:none;z-index:10;' +
        'left:' + (Math.random() * 80 + 10) + '%;bottom:50%;' +
        'animation:ctaSmileFloat 1.5s ease-out forwards;';
      ctaArea.appendChild(smile);
      setTimeout(function() { smile.remove(); }, 1500);
    });
  }

  // Add CTA smile float keyframes
  var style = document.createElement('style');
  style.textContent = '@keyframes ctaSmileFloat{0%{transform:translateY(0) scale(0.5);opacity:1}100%{transform:translateY(-80px) scale(1.2);opacity:0}}';
  document.head.appendChild(style);

  // ===== Init =====
  function init() {
    initBrushing();
    initCompareSlider();
    initBattleGame();
    fixDataCardHeights();
    triggerPageAnimations(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
