(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function isMobile() {
    return window.matchMedia('(max-width: 1024px)').matches;
  }
  function isGalleryMobile() {
    return window.matchMedia('(max-width: 680px)').matches;
  }

  (function initTheme(){
    var root = document.documentElement;
    var KEY  = 'erem-theme-v2';
    var mq   = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function saved() {
      try {
        var v = localStorage.getItem(KEY);
        return (v === 'light' || v === 'dark') ? v : null;
      } catch (e) { return null; }
    }
    function systemTheme() { return (mq && mq.matches) ? 'light' : 'dark'; }

    function paint(theme) {
      root.setAttribute('data-theme', theme);
      if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');

      var tgl = document.getElementById('themeToggle');
      if (tgl) {
        var next = theme === 'light' ? 'Karanlık moda geç' : 'Aydınlık moda geç';
        tgl.setAttribute('aria-label', next);
        tgl.setAttribute('title', next);
      }
    }

    function apply(theme, persist, animate) {
      if (animate && !reduce) {
        root.classList.add('theme-anim');
        clearTimeout(apply._t);
        apply._t = setTimeout(function () { root.classList.remove('theme-anim'); }, 450);
      }
      paint(theme);
      if (persist) {
        try { localStorage.setItem(KEY, theme); } catch (e) {}
      }
    }

    apply(saved() || systemTheme(), false, false);

    var tgl = document.getElementById('themeToggle');
    if (tgl) {
      tgl.addEventListener('click', function () {
        var cur = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        apply(cur === 'light' ? 'dark' : 'light', true, true);
      });
    }

    if (mq) {
      var onSys = function () { if (!saved()) apply(systemTheme(), false, true); };
      if (mq.addEventListener) mq.addEventListener('change', onSys);
      else if (mq.addListener) mq.addListener(onSys);
    }

    window.addEventListener('storage', function (e) {
      if (e.key === KEY) apply(saved() || systemTheme(), false, true);
    });
  })();

  var yil = $('#yil');
  if (yil) yil.textContent = new Date().getFullYear();

  (function initIntro(){
    var intro = document.getElementById('intro');
    var video = document.getElementById('introVideo');
    if (!intro || !video) return;

    video.muted = true;
    video.playsInline = true;
    video.loop = false;
    video.autoplay = true;

    var p = video.play();
    if (p && p.catch) p.catch(function(){});

    var progress = 0;
    var closing = false;
    var raf = null;

    function lockBody() {
      document.body.style.position = 'fixed';
      document.body.style.top = '0';
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.classList.add('no-scroll');
    }

    function unlockBody() {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.classList.remove('no-scroll');
    }

    function onWheel(e) {
      if (closing) return;
      e.preventDefault();
      progress += e.deltaY * 0.0005;
      if (progress < 0) progress = 0;
      if (progress > 1) progress = 1;
      scheduleApply();
    }

    var touchStartY = 0;
    var touching = false;

    function onTouchStart(e) {
      if (closing) return;
      touching = true;
      touchStartY = e.touches[0].clientY;
    }

    function onTouchMove(e) {
      if (closing || !touching) return;
      var dy = touchStartY - e.touches[0].clientY;
      if (dy > 0) {
        e.preventDefault();
        progress += dy * 0.004;
        if (progress > 1) progress = 1;
        touchStartY = e.touches[0].clientY;
        scheduleApply();
      }
    }

    function onTouchEnd() { touching = false; }

    function scheduleApply() {
      if (raf) return;
      raf = requestAnimationFrame(apply);
    }

    function apply() {
      raf = null;
      var t = Math.max(0, Math.min(1, progress));
      intro.style.opacity = 1 - t;

      var hint = document.getElementById('introHint');
      if (hint) hint.style.opacity = Math.max(0, 1 - t * 2.5).toFixed(2);

      if (t >= 1 && !closing) finishIntro();
    }

    function finishIntro() {
      closing = true;
      intro.style.transition = 'opacity .45s ease';
      intro.style.opacity = '0';

      setTimeout(function () {
        intro.style.visibility = 'hidden';
        intro.style.pointerEvents = 'none';
        intro.style.transition = '';
        if (!video.paused) video.pause();
      }, 470);

      unlockBody();
      window.scrollTo({ top: 0, behavior: 'auto' });

      window.removeEventListener('wheel', onWheel, { passive: false });
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove, { passive: false });
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    }

    var skipBtn = document.getElementById('introSkip');
    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        if (closing) return;
        progress = 1;
        apply();
      });
    }

    lockBody();
    window.scrollTo(0, 0);
    apply();

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
  })();

  var header = $('#header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var burger  = $('#burger');
  var nav     = $('#nav');
  var overlay = $('#overlay');
  var menuScrollY = 0;
  var menuOpen = false;

  function lockBodyForMenu() {
    menuScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.position = 'fixed';
    document.body.style.top = (-menuScrollY) + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.classList.add('no-scroll');
  }

  function unlockBodyForMenu() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    document.body.classList.remove('no-scroll');
  }

  function openMenu() {
    if (!nav || menuOpen) return;
    menuOpen = true;
    lockBodyForMenu();
    nav.classList.add('open');
    if (overlay) overlay.classList.add('show');
    if (burger) {
      burger.classList.add('active');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Menüyü kapat');
    }
  }

  function closeMenu() {
    if (!nav || !menuOpen) return;
    menuOpen = false;
    nav.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
    if (burger) {
      burger.classList.remove('active');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Menüyü aç');
    }
    unlockBodyForMenu();
    window.scrollTo(0, menuScrollY);
  }

  function toggleMenu() {
    if (menuOpen) closeMenu();
    else openMenu();
  }

  if (burger) {
    burger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu();
    });
  }
  if (overlay) {
    overlay.addEventListener('click', function () {
      closeMenu();
    });
  }

  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (isMobile() && menuOpen) closeMenu();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth > 1024 && menuOpen) {
        closeMenu();
      }
    }, 150);
  });

  var sections = $$('section[id]');
  var navLinks = $$('.nav a.nav-link');
  function setActiveLink() {
    if (!sections.length) return;
    var pos = window.scrollY + 140;
    var cur = '';
    sections.forEach(function (s) {
      if (pos >= s.offsetTop) cur = s.id;
    });
    navLinks.forEach(function (l) {
      var href = l.getAttribute('href') || '';
      l.classList.toggle('active', href === '#' + cur);
    });
  }
  setActiveLink();
  window.addEventListener('scroll', setActiveLink, { passive: true });

  var revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  }

  function GallerySlider(opts) {
    this.root      = opts.root;
    this.viewport  = opts.viewport;
    this.track     = opts.track;
    this.prevBtn   = opts.prevBtn;
    this.nextBtn   = opts.nextBtn;
    this.dotsWrap  = opts.dotsWrap;
    this.allSlides = $$('.g-item', this.track);
    this.current   = 0;
    this.perView   = 1;

    this.bind();
    this.resize();
  }

  GallerySlider.prototype.getVisible = function () {
    return this.allSlides.filter(function (s) {
      return !s.classList.contains('hide');
    });
  };

  GallerySlider.prototype.calcPerView = function () {
    var w = window.innerWidth;
    if (w >= 1101) return 3;
    if (w >= 681)  return 2;
    return 1;
  };

  GallerySlider.prototype.maxIndex = function () {
    return Math.max(0, this.getVisible().length - this.perView);
  };

  GallerySlider.prototype.resize = function () {
    this.perView = this.calcPerView();
    this.track.style.setProperty('--per-view', this.perView);
    if (this.current > this.maxIndex()) this.current = this.maxIndex();
    this.update();
  };

  GallerySlider.prototype.update = function () {
    var visible = this.getVisible();
    if (!visible.length) {
      this.track.style.transform = '';
      if (this.prevBtn) this.prevBtn.disabled = true;
      if (this.nextBtn) this.nextBtn.disabled = true;
      if (this.dotsWrap) this.dotsWrap.innerHTML = '';
      return;
    }

    if (this.current > this.maxIndex()) this.current = this.maxIndex();
    if (this.current < 0) this.current = 0;

    var first = visible[0];
    var rect = first.getBoundingClientRect();
    var gapStr = getComputedStyle(this.track).columnGap || getComputedStyle(this.track).gap || '20px';
    var gap = parseFloat(gapStr) || 20;
    var step = rect.width + gap;

    this.track.classList.add('no-anim');
    this.track.style.transform = 'translateX(-' + (this.current * step) + 'px)';
    void this.track.offsetWidth;
    this.track.classList.remove('no-anim');

    if (this.prevBtn) this.prevBtn.disabled = this.current <= 0;
    if (this.nextBtn) this.nextBtn.disabled = this.current >= this.maxIndex();

    this.renderDots();
  };

  GallerySlider.prototype.renderDots = function () {
    if (!this.dotsWrap) return;

    var total = this.maxIndex() + 1;

    if (this.dotsWrap.children.length !== total) {
      this.dotsWrap.innerHTML = '';
      for (var i = 0; i < total; i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'slider-dot';
        b.setAttribute('aria-label', 'Slayt ' + (i + 1));
        b.dataset.index = i;
        this.dotsWrap.appendChild(b);
      }
    }

    var self = this;
    Array.prototype.forEach.call(this.dotsWrap.children, function (d, i) {
      d.classList.toggle('active', i === self.current);
    });
  };

  GallerySlider.prototype.goTo = function (i) {
    var max = this.maxIndex();
    this.current = Math.max(0, Math.min(max, i));
    this.update();
  };

  GallerySlider.prototype.prev = function () { this.goTo(this.current - 1); };
  GallerySlider.prototype.next = function () { this.goTo(this.current + 1); };

  GallerySlider.prototype.refresh = function () {
    this.current = 0;
    this.resize();
  };

  GallerySlider.prototype.bind = function () {
    var self = this;

    if (this.prevBtn) this.prevBtn.addEventListener('click', function () { self.prev(); });
    if (this.nextBtn) this.nextBtn.addEventListener('click', function () { self.next(); });

    if (this.dotsWrap) {
      this.dotsWrap.addEventListener('click', function (e) {
        var t = e.target.closest('.slider-dot');
        if (!t) return;
        var i = parseInt(t.dataset.index, 10);
        if (!isNaN(i)) self.goTo(i);
      });
    }

    var startX = 0, startY = 0, isDown = false, lockedAxis = null;

    function onTouchStart(e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isDown = true;
      lockedAxis = null;
    }

    function onTouchMove(e) {
      if (!isDown) return;
      var dx = e.touches[0].clientX - startX;
      var dy = e.touches[0].clientY - startY;
      if (!lockedAxis) {
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
          lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (lockedAxis === 'x') self.viewport.classList.add('dragging');
        }
      }
      if (lockedAxis === 'x') e.preventDefault();
    }

    function onTouchEnd(e) {
      if (!isDown) return;
      isDown = false;
      self.viewport.classList.remove('dragging');
      if (lockedAxis !== 'x') return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) self.next();
        else self.prev();
      }
    }

    if (this.viewport) {
      this.viewport.addEventListener('touchstart', onTouchStart, { passive: true });
      this.viewport.addEventListener('touchmove', onTouchMove, { passive: false });
      this.viewport.addEventListener('touchend', onTouchEnd);
      this.viewport.addEventListener('touchcancel', onTouchEnd);
    }

    document.addEventListener('keydown', function (e) {
      var r = self.root.getBoundingClientRect();
      var inView = r.top < window.innerHeight && r.bottom > 0;
      if (!inView) return;
      if (e.key === 'ArrowLeft')  self.prev();
      if (e.key === 'ArrowRight') self.next();
    });

    var tid;
    window.addEventListener('resize', function () {
      clearTimeout(tid);
      tid = setTimeout(function () { self.resize(); }, 120);
    });

    var imgs = $$('img', this.track);
    var pending = imgs.length;
    if (pending) {
      imgs.forEach(function (img) {
        if (img.complete) {
          pending--;
        } else {
          img.addEventListener('load', function () {
            pending--;
            if (pending <= 0) self.update();
          }, { once: true });
          img.addEventListener('error', function () {
            pending--;
            if (pending <= 0) self.update();
          }, { once: true });
        }
      });
    }
  };

  var sliderRoot = $('#gallerySlider');
  var sliderInstance = null;

  if (sliderRoot) {
    sliderInstance = new GallerySlider({
      root:     sliderRoot,
      viewport: $('.slider-viewport', sliderRoot),
      track:    $('#sliderTrack'),
      prevBtn:  $('#sliderPrev'),
      nextBtn:  $('#sliderNext'),
      dotsWrap: $('#sliderDots')
    });

    window.addEventListener('load', function () { sliderInstance.resize(); });
  }

  var filterBtns = $$('.filter-btn');
  var allSlides  = $$('.g-item');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      var cat = btn.dataset.filter;

      allSlides.forEach(function (item) {
        var match = (cat === 'all' || item.dataset.cat === cat);
        item.classList.toggle('hide', !match);
      });

      if (sliderInstance) sliderInstance.refresh();

      if (sliderInstance && sliderInstance.viewport) {
        sliderInstance.viewport.scrollTo({ left: 0, behavior: 'auto' });
      }
    });
  });

  var lightbox = $('#lightbox');
  var lbImg    = $('#lbImg');
  var lbCap    = $('#lbCap');
  var lbClose  = $('#lbClose');
  var lbPrev   = $('#lbPrev');
  var lbNext   = $('#lbNext');

  var currentLB = 0;
  var visibleItems = [];
  var lbScrollY = 0;

  function refreshVisible() {
    visibleItems = allSlides.filter(function (s) {
      return !s.classList.contains('hide');
    });
  }

  function showLB(index) {
    if (!visibleItems.length) return;
    var n = visibleItems.length;
    if (index < 0) index = n - 1;
    if (index >= n) index = 0;

    if (!lightbox.classList.contains('show')) {
      lbScrollY = window.scrollY || window.pageYOffset || 0;
    }

    currentLB = index;

    var fig = visibleItems[index];
    var img = fig.querySelector('img');
    var full = fig.dataset.full || (img ? img.src : '');
    var cap  = fig.dataset.cap || (img ? img.alt : '');

    lbImg.src = full;
    lbImg.alt = cap;
    lbCap.textContent = cap;

    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeLB() {
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    window.scrollTo(0, lbScrollY);
    setTimeout(function () { lbImg.src = ''; }, 300);
  }

  allSlides.forEach(function (item) {
    var tStartX = 0, tStartY = 0, tMoved = false, lastTouchTime = 0;

    item.addEventListener('touchstart', function (e) {
      tStartX = e.touches[0].clientX;
      tStartY = e.touches[0].clientY;
      tMoved = false;
    }, { passive: true });

    item.addEventListener('touchmove', function (e) {
      var dx = Math.abs(e.touches[0].clientX - tStartX);
      var dy = Math.abs(e.touches[0].clientY - tStartY);
      if (dx > 10 || dy > 10) tMoved = true;
    }, { passive: true });

    item.addEventListener('touchend', function (e) {
      lastTouchTime = Date.now();
      if (tMoved) return;
      refreshVisible();
      var idx = visibleItems.indexOf(item);
      showLB(idx >= 0 ? idx : 0);
    });

    item.addEventListener('click', function (e) {
      if (Date.now() - lastTouchTime < 500) return;
      refreshVisible();
      var idx = visibleItems.indexOf(item);
      showLB(idx >= 0 ? idx : 0);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLB);
  if (lbPrev)  lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showLB(currentLB - 1); });
  if (lbNext)  lbNext.addEventListener('click', function (e) { e.stopPropagation(); showLB(currentLB + 1); });

  if (lightbox) lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLB();
  });

  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('show')) return;
    if (e.key === 'Escape')     closeLB();
    if (e.key === 'ArrowLeft')  showLB(currentLB - 1);
    if (e.key === 'ArrowRight') showLB(currentLB + 1);
  });

  var waForm = $('#waForm');
  if (waForm) {
    waForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var ad    = ($('#ad').value || '').trim();
      var tel   = ($('#tel').value || '').trim();
      var tur   = ($('#tur').value || '').trim();
      var tarih = ($('#tarih').value || '').trim();
      var mesaj = ($('#mesaj').value || '').trim();

      if (!ad || !tel) {
        alert('Lütfen Ad Soyad ve Telefon alanlarını doldurun.');
        return;
      }

      var metin = 'Merhaba Erem Home, web sitesi üzerinden teklif almak istiyorum.\n\n';
      metin += '*Ad Soyad:* ' + ad + '\n';
      metin += '*Telefon:* ' + tel + '\n';
      metin += '*Etkinlik Türü:* ' + tur + '\n';
      if (tarih) metin += '*Tarih:* ' + tarih + '\n';
      if (mesaj) metin += '*Mesaj:* ' + mesaj + '\n';

      window.open('https://wa.me/905058391818?text=' + encodeURIComponent(metin), '_blank');
    });
  }

  $$('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      var hh = window.innerWidth <= 1024 ? 74 : 96;
      var top = target.getBoundingClientRect().top + window.scrollY - hh;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

})();
// ME
