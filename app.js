(function () {
  'use strict';

  var content = window.NY2027_CONTENT;
  if (!content) return;

  var root = document.documentElement;
  var state = {
    lang: root.dataset.lang === 'en' ? 'en' : 'vi',
    theme: root.dataset.theme === 'dark' ? 'dark' : 'light',
    motion: root.dataset.motion === 'off' ? 'off' : 'on',
    tz: 'local',
    previewMidnight: false,
    blocTorn: false,
    lastTemporalKey: '',
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function pad(num) {
    var s = String(Math.floor(Math.abs(num)));
    return s.length < 2 ? '0' + s : s;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach(function (k) {
      node.setAttribute(k, String(attrs[k]));
    });
    return node;
  }

  function safeStore(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      // Restricted browsing mode.
    }
  }

  function buildCoverBurst() {
    var group = byId('cover-burst-rays');
    if (!group || group.childNodes.length > 0) return;

    var rays = 32;
    for (var i = 0; i < rays; i++) {
      var angle = (i * Math.PI * 2) / rays;
      var isMajor = i % 2 === 0;
      var r1 = isMajor ? 52 : 76;
      var r2 = isMajor ? 168 : 136;
      group.appendChild(
        svgEl('line', {
          x1: (210 + r1 * Math.cos(angle)).toFixed(1),
          y1: (210 + r1 * Math.sin(angle)).toFixed(1),
          x2: (210 + r2 * Math.cos(angle)).toFixed(1),
          y2: (210 + r2 * Math.sin(angle)).toFixed(1),
          'stroke-width': isMajor ? '1.1' : '0.8',
          class: isMajor ? 'burst-ray-major' : 'burst-ray-minor',
        })
      );
    }
  }

  function getClockState() {
    if (state.previewMidnight) {
      return { post: true, preview: true, diffSec: 0 };
    }
    var nowMs = Date.now();
    var targetMs =
      state.tz === 'vn'
        ? Date.UTC(2027, 0, 1, -7, 0, 0)
        : new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
    var post = nowMs >= targetMs;
    return {
      post: post,
      preview: false,
      diffSec: Math.floor(Math.abs(nowMs - targetMs) / 1000),
    };
  }

  function renderMemories(t) {
    var list = byId('timeline');
    if (!list) return;
    list.textContent = '';

    t.memories.forEach(function (item) {
      var row = el('article', 'timeline-item');
      row.appendChild(el('p', 'timeline-when', item.when));
      var wrap = el('div', 'timeline-content');
      wrap.appendChild(el('h3', 'timeline-title', item.title));
      wrap.appendChild(el('p', 'timeline-body', item.body));
      row.appendChild(wrap);
      list.appendChild(row);
    });
  }

  function renderLetter(t) {
    var body = byId('letter-body');
    if (!body) return;
    body.textContent = '';

    t.letterParagraphs.forEach(function (para) {
      body.appendChild(el('p', '', para));
    });
  }

  function renderMonthSheet(t) {
    var headRow = byId('month-thead-row');
    var tbody = byId('month-tbody');
    if (!headRow || !tbody) return;

    headRow.textContent = '';
    t.calWeekdays.forEach(function (label) {
      var th = el('th', '', label);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    });

    tbody.textContent = '';
    // Verified Gregorian alignment: January 1, 2027 is Friday (column index 4, Mon-Sun)
    var day = 1;
    for (var week = 0; week < 5; week++) {
      var tr = el('tr', '');
      for (var col = 0; col < 7; col++) {
        var td = el('td', '');
        if ((week === 0 && col < 4) || day > 31) {
          td.className = 'is-empty';
          td.textContent = '';
        } else if (day === 1) {
          td.className = 'is-new-year';
          td.appendChild(el('span', '', '1'));
          day++;
        } else {
          if (col >= 5) td.className = 'is-weekend';
          td.textContent = String(day);
          day++;
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
  }

  function updateBlocState() {
    var t = content[state.lang];
    var btn = byId('bloc-toggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', state.blocTorn ? 'true' : 'false');
    btn.setAttribute('aria-label', state.blocTorn ? t.blocAriaNew : t.blocAriaOld);
  }

  function updateThemeButton() {
    var t = content[state.lang];
    var btn = byId('theme-toggle');
    var label = byId('theme-label');
    if (state.theme === 'light') {
      if (btn) btn.setAttribute('aria-label', t.themeToDark);
      if (label) label.textContent = t.themeTextDark;
    } else {
      if (btn) btn.setAttribute('aria-label', t.themeToLight);
      if (label) label.textContent = t.themeTextLight;
    }
  }

  function updateMotionButton() {
    var t = content[state.lang];
    var btn = byId('motion-toggle');
    if (btn) {
      btn.textContent =
        t.motionLabel + ': ' + (state.motion === 'on' ? t.motionOn : t.motionOff);
    }
  }

  function updateTemporalCopy(clock) {
    var t = content[state.lang];
    var isCelebrate = clock.preview || clock.post;
    root.dataset.celebrate = isCelebrate ? 'true' : 'false';

    var dateEl = byId('cover-date');
    var kickerEl = byId('cover-kicker');
    var headEl = byId('cover-headline');
    var leadEl = byId('cover-lead');
    var cdLabel = byId('countdown-label');
    var celBtn = byId('celebrate-btn');

    if (dateEl) {
      dateEl.textContent = clock.preview
        ? t.coverDatePreview
        : clock.post
          ? t.coverDatePost
          : t.coverDatePre;
    }
    if (kickerEl) {
      kickerEl.textContent = clock.preview
        ? t.coverKickerPreview
        : clock.post
          ? t.coverKickerPost
          : t.coverKickerPre;
    }
    if (headEl) headEl.textContent = isCelebrate ? t.coverHeadlinePost : t.coverHeadlinePre;
    if (leadEl) leadEl.textContent = isCelebrate ? t.coverLeadPost : t.coverLeadPre;
    if (cdLabel) {
      cdLabel.textContent = clock.preview
        ? t.countdownLabelPreview
        : clock.post
          ? t.countdownLabelPost
          : t.countdownLabelPre;
    }
    if (celBtn) {
      celBtn.setAttribute('aria-pressed', state.previewMidnight ? 'true' : 'false');
      celBtn.textContent = state.previewMidnight ? t.ctaExitCelebrate : t.ctaCelebrate;
    }
    if (clock.post && !state.blocTorn) {
      state.blocTorn = true;
      updateBlocState();
    }
  }

  function updateCountdown() {
    var clock = getClockState();
    var days = Math.floor(clock.diffSec / 86400);
    var hours = Math.floor((clock.diffSec % 86400) / 3600);
    var minutes = Math.floor((clock.diffSec % 3600) / 60);
    var seconds = clock.diffSec % 60;

    var daysGroup = byId('cd-days-group');
    var dEl = byId('cd-days');
    var hEl = byId('cd-hours');
    var mEl = byId('cd-minutes');
    var sEl = byId('cd-seconds');

    if (daysGroup) daysGroup.hidden = days === 0;
    if (dEl) dEl.textContent = String(days);
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(minutes);
    if (sEl) sEl.textContent = pad(seconds);

    var key = clock.preview + ':' + clock.post + ':' + state.lang;
    if (key !== state.lastTemporalKey) {
      state.lastTemporalKey = key;
      updateTemporalCopy(clock);
    }
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'vi';
    root.lang = state.lang;
    root.dataset.lang = state.lang;
    safeStore('ny2027-lang', state.lang);

    var t = content[state.lang];
    document.title = t.pageTitle;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.metaDescription);

    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var k = node.getAttribute('data-i18n');
      if (k && typeof t[k] === 'string') node.textContent = t[k];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (node) {
      var k = node.getAttribute('data-i18n-aria');
      if (k && typeof t[k] === 'string') node.setAttribute('aria-label', t[k]);
    });
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute(
        'aria-pressed',
        btn.getAttribute('data-lang-choice') === state.lang ? 'true' : 'false'
      );
    });

    renderMemories(t);
    renderLetter(t);
    renderMonthSheet(t);
    updateBlocState();
    updateThemeButton();
    updateMotionButton();
    state.lastTemporalKey = '';
    updateCountdown();
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = state.theme;
    safeStore('ny2027-theme', state.theme);
    updateThemeButton();
  }

  /* Gentle Festive Canvas: warm floating lantern embers + subtle chrysanthemum bursts */
  var canvas = byId('festive-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var motes = [];
  var bursts = [];
  var rafId = null;
  var lastTs = 0;
  var burstCooldown = 0;

  function seedMotes(w, h) {
    motes = [];
    var count = Math.min(46, Math.max(20, Math.floor((w * h) / 30000)));
    for (var i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 1.9,
        vy: 0.012 + Math.random() * 0.022,
        vx: (Math.random() - 0.5) * 0.01,
        alpha: 0.14 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
        isBlossom: Math.random() > 0.72,
      });
    }
  }

  function spawnBurst(w, h) {
    var cx = w * (0.1 + Math.random() * 0.8);
    var cy = h * (0.12 + Math.random() * 0.44);
    var radius = 58 + Math.random() * 54;
    var palette = Math.random() > 0.35 ? 'gold' : 'red';
    var rays = 16 + Math.floor(Math.random() * 8);
    bursts.push({
      x: cx,
      y: cy,
      r: radius,
      rays: rays,
      age: 0,
      life: 2400 + Math.random() * 800,
      color: palette,
    });
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedMotes(w, h);
    if (state.motion === 'off') ctx.clearRect(0, 0, w, h);
  }

  function drawFrame(dt) {
    if (!canvas || !ctx) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    var isDark = state.theme === 'dark';
    var celebrating = root.dataset.celebrate === 'true';

    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.y -= m.vy * dt;
      m.x += m.vx * dt + Math.sin(m.phase) * 0.08;
      m.phase += dt * 0.0012;
      if (m.y < -8) {
        m.y = h + 8;
        m.x = Math.random() * w;
      }
      var glow = (0.7 + 0.3 * Math.sin(m.phase)) * m.alpha * (isDark ? 1.25 : 0.72);
      if (m.isBlossom) {
        ctx.fillStyle = isDark
          ? 'rgba(223, 142, 138, ' + glow.toFixed(3) + ')'
          : 'rgba(182, 74, 72, ' + (glow * 0.68).toFixed(3) + ')';
      } else {
        ctx.fillStyle = isDark
          ? 'rgba(224, 189, 116, ' + glow.toFixed(3) + ')'
          : 'rgba(128, 95, 33, ' + (glow * 0.68).toFixed(3) + ')';
      }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (celebrating) {
      burstCooldown -= dt;
      if (burstCooldown <= 0 && bursts.length < 3) {
        spawnBurst(w, h);
        burstCooldown = 1400 + Math.random() * 1400;
      }
    }

    for (var b = bursts.length - 1; b >= 0; b--) {
      var f = bursts[b];
      f.age += dt;
      var t = f.age / f.life;
      if (t >= 1) {
        bursts.splice(b, 1);
        continue;
      }
      var ease = 1 - Math.pow(1 - t, 3);
      var fade = (1 - t) * (isDark ? 0.55 : 0.36);
      var strokeColor =
        f.color === 'gold'
          ? isDark
            ? 'rgba(224, 189, 116, ' + fade.toFixed(3) + ')'
            : 'rgba(128, 95, 33, ' + fade.toFixed(3) + ')'
          : isDark
            ? 'rgba(239, 145, 139, ' + fade.toFixed(3) + ')'
            : 'rgba(159, 37, 36, ' + fade.toFixed(3) + ')';

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.1;
      var innerR = f.r * ease * 0.42;
      var outerR = f.r * ease;
      for (var k = 0; k < f.rays; k++) {
        var a = (k * Math.PI * 2) / f.rays;
        ctx.beginPath();
        ctx.moveTo(f.x + Math.cos(a) * innerR, f.y + Math.sin(a) * innerR);
        ctx.lineTo(f.x + Math.cos(a) * outerR, f.y + Math.sin(a) * outerR);
        ctx.stroke();
      }
    }
  }

  function tick(ts) {
    if (state.motion !== 'on' || document.hidden) {
      rafId = null;
      return;
    }
    var diff = ts - lastTs;
    if (diff >= 32) {
      lastTs = ts;
      drawFrame(Math.min(diff, 120));
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!ctx || state.motion !== 'on' || rafId !== null || document.hidden) return;
    lastTs = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function bindEvents() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.getAttribute('data-lang-choice'));
      });
    });

    var themeBtn = byId('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        applyTheme(state.theme === 'light' ? 'dark' : 'light');
      });
    }

    document.querySelectorAll('.tz-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tz = btn.getAttribute('data-tz') === 'vn' ? 'vn' : 'local';
        document.querySelectorAll('.tz-btn').forEach(function (b) {
          b.setAttribute(
            'aria-pressed',
            b.getAttribute('data-tz') === state.tz ? 'true' : 'false'
          );
        });
        state.lastTemporalKey = '';
        updateCountdown();
      });
    });

    var blocBtn = byId('bloc-toggle');
    if (blocBtn) {
      blocBtn.addEventListener('click', function () {
        state.blocTorn = !state.blocTorn;
        updateBlocState();
      });
    }

    var celBtn = byId('celebrate-btn');
    if (celBtn) {
      celBtn.addEventListener('click', function () {
        state.previewMidnight = !state.previewMidnight;
        state.blocTorn = state.previewMidnight;
        updateBlocState();
        state.lastTemporalKey = '';
        updateCountdown();
        if (state.previewMidnight && state.motion === 'on') {
          spawnBurst(window.innerWidth, window.innerHeight);
          spawnBurst(window.innerWidth, window.innerHeight);
          burstCooldown = 1400;
        } else {
          bursts = [];
        }
      });
    }

    var motionBtn = byId('motion-toggle');
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        state.motion = state.motion === 'on' ? 'off' : 'on';
        root.dataset.motion = state.motion;
        safeStore('ny2027-motion', state.motion);
        updateMotionButton();
        if (state.motion === 'on') {
          startLoop();
        } else {
          bursts = [];
          stopLoop();
        }
      });
    }

    var printBtn = byId('print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    var copyBtn = byId('copy-btn');
    if (copyBtn) {
      var timer = null;
      copyBtn.addEventListener('click', function () {
        var t = content[state.lang];
        var payload = t.copyPayload(window.location.href);
        function finish(ok) {
          copyBtn.textContent = ok ? t.copiedLabel : t.copyFailLabel;
          window.clearTimeout(timer);
          timer = window.setTimeout(function () {
            copyBtn.textContent = content[state.lang].copyLabel;
          }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(payload).then(
            function () {
              finish(true);
            },
            function () {
              finish(false);
            }
          );
        } else {
          finish(false);
        }
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopLoop();
      } else if (state.motion === 'on') {
        startLoop();
      }
    });

    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  buildCoverBurst();
  applyLanguage(state.lang);
  bindEvents();
  resizeCanvas();
  if (state.motion === 'on') startLoop();
  window.setInterval(updateCountdown, 500);
})();
