/* ==========================================================================
   YANGWANG U9 Xtreme · Preloader, Header, Deferred Videos, Players & Lightbox (V2)
   ========================================================================== */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  /* 1. 1px Champagne-Gold Spine Preloader */
  var preloader = document.getElementById('preloader');
  if (preloader) {
    if (prefersReduced) {
      preloader.classList.add('is-done');
    } else {
      requestAnimationFrame(function () {
        preloader.classList.add('is-sweeping');
      });
      var closePre = function () { preloader.classList.add('is-done'); };
      setTimeout(closePre, 460);
      preloader.addEventListener('click', closePre);
    }
  }

  /* 2. Minimal Floating Header Scroll Backdrop */
  var header = document.getElementById('siteHeader');
  function syncHeader() {
    if (!header) return;
    var sy = window.scrollY || window.pageYOffset || 0;
    header.classList.toggle('is-scrolled', sy > 40);
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  /* 3. Scroll-Illuminated Manifesto Lines */
  var lines = Array.prototype.slice.call(document.querySelectorAll('.manifesto__line'));
  function syncManifesto() {
    if (!lines.length) return;
    var triggerY = window.innerHeight * 0.80;
    lines.forEach(function (line) {
      line.classList.toggle('is-lit', line.getBoundingClientRect().top < triggerY);
    });
  }
  window.addEventListener('scroll', syncManifesto, { passive: true });
  syncManifesto();

  /* 4. Fullscreen Index Overlay */
  var menuBtn = document.getElementById('menuBtn');
  var overlay = document.getElementById('indexOverlay');
  var closeBtn = document.getElementById('closeMenuBtn');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.index-link'));

  function setMenu(open) {
    if (!overlay || !menuBtn) return;
    overlay.classList.toggle('is-open', open);
    if (open) {
      overlay.removeAttribute('hidden');
      if (closeBtn) closeBtn.focus();
    } else {
      overlay.setAttribute('hidden', '');
    }
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(!(overlay && overlay.classList.contains('is-open')));
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      setMenu(false);
      if (menuBtn) menuBtn.focus();
    });
  }
  navLinks.forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });

  /* 5. High-Resolution Lightbox */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbCap = document.getElementById('lightboxCap');
  var lbClose = document.getElementById('lightboxClose');

  function openLightbox(src, alt, cap) {
    if (!lightbox || !lbImg || !src) return;
    lbImg.src = src;
    lbImg.alt = alt || '';
    if (lbCap) lbCap.textContent = cap || '';
    lightbox.removeAttribute('hidden');
    requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('hidden', '');
  }

  document.addEventListener('click', function (ev) {
    var trigger = ev.target.closest ? ev.target.closest('[data-lightbox]') : null;
    if (!trigger) return;
    var img = trigger.querySelector('img');
    var src = trigger.getAttribute('data-lightbox') || (img && img.getAttribute('src'));
    var alt = trigger.getAttribute('data-lb-alt') || (img && img.getAttribute('alt')) || '';
    var cap = trigger.getAttribute('data-lb-cap') || '';
    if (src) openLightbox(src, alt, cap);
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (overlay && overlay.classList.contains('is-open')) setMenu(false);
      if (lightbox && lightbox.classList.contains('is-open')) closeLightbox();
    }
  });

  /* 6. Smooth Reveals with Scroll Fallback */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal-fade, .reveal-curtain'));
  function revealVisible() {
    var vh = window.innerHeight || 900;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      if (el.getBoundingClientRect().top <= vh * 1.04) el.classList.add('is-in');
    });
  }
  if (!prefersReduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });
    reveals.forEach(function (el) { io.observe(el); });
    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 7. Viewport-Aware Background Videos (Deferred past window.load for clean networkidle) */
  function initVideos() {
    if (prefersReduced) return;
    var bgVideos = Array.prototype.slice.call(document.querySelectorAll('video[data-bg-video]'));
    if ('IntersectionObserver' in window && bgVideos.length) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var v = entry.target;
          var layer = v.closest('.cinema-stage__layer');
          var layerActive = !layer || layer.classList.contains('is-active');
          if (entry.isIntersecting && layerActive) {
            if (v.getAttribute('preload') === 'none') v.setAttribute('preload', 'metadata');
            v.muted = true;
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            v.pause();
          }
        });
      }, { threshold: 0.08 });
      bgVideos.forEach(function (v) { vio.observe(v); });
    }
  }
  if (document.readyState === 'complete') {
    setTimeout(initVideos, 650);
  } else {
    window.addEventListener('load', function () {
      setTimeout(initVideos, 650);
    }, { once: true });
  }

  /* 8. Clamped GPU Parallax (--px-y in [-14px, +14px]) */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!prefersReduced && parallaxEls.length) {
    var pxPending = false;
    var updateParallax = function () {
      pxPending = false;
      var vh = window.innerHeight || 900;
      parallaxEls.forEach(function (el) {
        var host = el.closest('section, .cinema-stage, .fullbleed-photo, .epilogue-stage') || el.parentElement;
        if (!host) return;
        var rect = host.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) return;
        var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh + rect.height);
        var shift = Math.max(-14, Math.min(14, progress * 24));
        el.style.setProperty('--px-y', shift.toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () {
      if (!pxPending) {
        pxPending = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
    updateParallax();
  }

  /* 9. One-Shot Numeric Roll-Up & Nordschleife Stopwatch */
  var countEls = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!prefersReduced && countEls.length && 'IntersectionObserver' in window) {
    var animateCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var prefix = el.getAttribute('data-prefix') || '';
      var suffixHtml = el.getAttribute('data-suffix') || '';
      var useComma = el.getAttribute('data-comma') === 'true';
      var start = performance.now();
      var dur = 820;
      var frame = function (now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        var val = target * eased;
        var str = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
        if (useComma && decimals === 0) str = Number(str).toLocaleString('en-US');
        el.innerHTML = prefix + str + suffixHtml;
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    countEls.forEach(function (el) { cio.observe(el); });
  }

  var lapWatch = document.querySelector('[data-laptime]');
  if (!prefersReduced && lapWatch && 'IntersectionObserver' in window) {
    var lapStarted = false;
    var lapIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || lapStarted) return;
        lapStarted = true;
        lapIo.unobserve(lapWatch);
        var target = parseFloat(lapWatch.getAttribute('data-laptime') || '419.157');
        var mm = lapWatch.querySelector('.lap-mm');
        var ss = lapWatch.querySelector('.lap-ss');
        var ms = lapWatch.querySelector('.lap-ms');
        var t0 = performance.now();
        var run = function (now) {
          var p = Math.min(1, (now - t0) / 1400);
          var v = target * (1 - Math.pow(1 - p, 3));
          var m = Math.floor(v / 60);
          var s = Math.floor(v % 60);
          var mi = Math.round((v - Math.floor(v)) * 1000) % 1000;
          if (mm) mm.textContent = String(m).padStart(2, '0');
          if (ss) ss.textContent = String(s).padStart(2, '0');
          if (ms) ms.textContent = String(mi).padStart(3, '0');
          if (p < 1) requestAnimationFrame(run);
          else {
            if (mm) mm.textContent = '06';
            if (ss) ss.textContent = '59';
            if (ms) ms.textContent = '157';
          }
        };
        requestAnimationFrame(run);
      });
    }, { threshold: 0.35 });
    lapIo.observe(lapWatch);
  }

  /* 10. Reusable 100vw Cinema Stage Switcher + Sound Toggle (#speed) */
  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));
  stages.forEach(function (stage) {
    var tabs = Array.prototype.slice.call(stage.querySelectorAll('.stage-tab[data-target]'));
    var layers = Array.prototype.slice.call(stage.querySelectorAll('.cinema-stage__layer[data-layer]'));
    var titleEl = stage.querySelector('[data-stage-title]');
    var copyEl = stage.querySelector('[data-stage-copy]');
    var swapTimer = null;
    if (titleEl) titleEl.classList.add('stage-swap-text');
    if (copyEl) copyEl.classList.add('stage-swap-text');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-target');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        layers.forEach(function (layer) {
          var active = layer.getAttribute('data-layer') === key;
          layer.classList.toggle('is-active', active);
          var vid = layer.querySelector('video');
          if (vid) {
            if (active && !prefersReduced) {
              if (vid.getAttribute('preload') === 'none') vid.setAttribute('preload', 'metadata');
              var p = vid.play();
              if (p && p.catch) p.catch(function () {});
            } else {
              vid.pause();
            }
          }
        });

        var nextTitle = tab.getAttribute('data-title');
        var nextCopy = tab.getAttribute('data-copy');
        if (swapTimer) clearTimeout(swapTimer);
        if (titleEl) titleEl.classList.add('is-swapping');
        if (copyEl) copyEl.classList.add('is-swapping');
        swapTimer = setTimeout(function () {
          if (titleEl && nextTitle) {
            titleEl.innerHTML = nextTitle;
            titleEl.classList.remove('is-swapping');
          }
          if (copyEl && nextCopy) {
            copyEl.textContent = nextCopy;
            copyEl.classList.remove('is-swapping');
          }
        }, 120);
      });
    });
  });

  var speedMuteBtn = document.getElementById('speedMuteBtn');
  var speedStage = document.getElementById('speedStage');
  if (speedMuteBtn && speedStage) {
    var speedMuteText = speedMuteBtn.querySelector('span');
    speedMuteBtn.addEventListener('click', function () {
      var vids = Array.prototype.slice.call(speedStage.querySelectorAll('video'));
      var nextMuted = !(vids.length ? vids[0].muted : true);
      vids.forEach(function (v) { v.muted = nextMuted; });
      speedMuteBtn.classList.toggle('is-active', !nextMuted);
      speedMuteBtn.setAttribute('aria-pressed', nextMuted ? 'false' : 'true');
      if (speedMuteText) {
        speedMuteText.textContent = nextMuted ? (isEn ? 'Sound' : '声效') : (isEn ? 'Sound On' : '声效开');
      }
    });
  }

  /* 11. #DriveTo500 Onboard Telemetry Cinema Player (On-Demand Load) */
  var obVid = document.getElementById('onboardVideo');
  var obPlayBtn = document.getElementById('onboardPlayBtn');
  var obMuteBtn = document.getElementById('onboardMuteBtn');
  var obScrub = document.getElementById('onboardScrub');
  var obTime = document.getElementById('onboardTime');
  var obChaps = Array.prototype.slice.call(document.querySelectorAll('[data-seek]'));

  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  if (obVid) {
    obVid.controls = false;
    var pendingSeek = null;
    var syncObTime = function (overrideCur) {
      var cur = (typeof overrideCur === 'number') ? overrideCur : (pendingSeek !== null ? pendingSeek : (obVid.currentTime || 0));
      var dur = (isFinite(obVid.duration) && obVid.duration > 0) ? obVid.duration : 150.4;
      var pct = Math.max(0, Math.min(100, (cur / dur) * 100));
      if (obScrub) {
        obScrub.value = String(pct.toFixed(2));
        obScrub.style.setProperty('--pct', pct.toFixed(2) + '%');
      }
      if (obTime) obTime.textContent = fmtSec(cur) + ' / ' + fmtSec(dur);
      obChaps.forEach(function (btn, idx) {
        var t0 = parseFloat(btn.getAttribute('data-seek') || '0');
        var nextBtn = obChaps[idx + 1];
        var t1 = nextBtn ? parseFloat(nextBtn.getAttribute('data-seek') || '999') : 999;
        btn.classList.toggle('is-active', cur >= t0 && cur < t1);
      });
    };

    var syncObPlayBtn = function () {
      if (!obPlayBtn) return;
      var playing = !obVid.paused && !obVid.ended;
      obPlayBtn.classList.toggle('is-active', playing);
      obPlayBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      var sp = obPlayBtn.querySelector('span');
      if (sp) sp.textContent = playing ? (isEn ? 'Pause' : '暂停') : (isEn ? 'Play Run' : '播放全程');
    };

    var ensureObLoadedAndSeek = function (targetT) {
      if (obVid.getAttribute('preload') === 'none') {
        obVid.setAttribute('preload', 'auto');
        if (obVid.readyState === 0) obVid.load();
      }
      if (obVid.readyState >= 1) {
        pendingSeek = null;
        obVid.currentTime = targetT;
      } else {
        pendingSeek = targetT;
      }
      syncObTime(targetT);
    };

    if (obPlayBtn) {
      obPlayBtn.addEventListener('click', function () {
        if (obVid.getAttribute('preload') === 'none') {
          obVid.setAttribute('preload', 'auto');
          if (obVid.readyState === 0) obVid.load();
        }
        if (obVid.paused || obVid.ended) {
          var p = obVid.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          obVid.pause();
        }
      });
    }

    if (obMuteBtn) {
      obMuteBtn.addEventListener('click', function () {
        obVid.muted = !obVid.muted;
        obMuteBtn.classList.toggle('is-active', !obVid.muted);
        obMuteBtn.setAttribute('aria-pressed', obVid.muted ? 'false' : 'true');
        var sp = obMuteBtn.querySelector('span');
        if (sp) sp.textContent = obVid.muted ? (isEn ? 'Sound' : '声浪') : (isEn ? 'Sound On' : '声浪开');
      });
    }

    if (obScrub) {
      obScrub.addEventListener('input', function () {
        var dur = (isFinite(obVid.duration) && obVid.duration > 0) ? obVid.duration : 150.4;
        var pct = parseFloat(obScrub.value) || 0;
        ensureObLoadedAndSeek((pct / 100) * dur);
      });
    }

    obChaps.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetT = parseFloat(btn.getAttribute('data-seek') || '0');
        ensureObLoadedAndSeek(targetT);
        var p = obVid.play();
        if (p && p.catch) p.catch(function () {});
      });
    });

    obVid.addEventListener('loadedmetadata', function () {
      if (pendingSeek !== null) {
        obVid.currentTime = pendingSeek;
        pendingSeek = null;
      }
      syncObTime();
    });
    obVid.addEventListener('timeupdate', function () {
      if (pendingSeek === null) syncObTime();
    });
    obVid.addEventListener('play', syncObPlayBtn);
    obVid.addEventListener('pause', syncObPlayBtn);
    obVid.addEventListener('ended', syncObPlayBtn);
    syncObTime();

    if ('IntersectionObserver' in window) {
      var obIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && !obVid.paused) obVid.pause();
        });
      }, { threshold: 0.05 });
      obIo.observe(obVid);
    }
  }

  /* 12. Lineage Highlight & Spec Filter */
  var lineageCols = Array.prototype.slice.call(document.querySelectorAll('.lineage-col'));
  lineageCols.forEach(function (col) {
    col.addEventListener('click', function () {
      lineageCols.forEach(function (x) { x.classList.toggle('is-active', x === col); });
    });
  });

  var specTabs = Array.prototype.slice.call(document.querySelectorAll('.spec-tab'));
  var specItems = Array.prototype.slice.call(document.querySelectorAll('.ledger-item'));
  specTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var cat = tab.getAttribute('data-cat');
      specTabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      specItems.forEach(function (item) {
        item.hidden = (cat !== 'all') && (item.getAttribute('data-cat') !== cat);
      });
    });
  });

  /* 13. Dawn Moment IMAX Continuous Constant-Velocity Filmstrip (#dawnTrack) */
  var track = document.getElementById('dawnTrack');
  var prevBtn = document.getElementById('dawnPrevBtn');
  var nextBtn = document.getElementById('dawnNextBtn');
  var playBtn = document.getElementById('dawnPlayBtn');
  var counter = document.getElementById('dawnCounter');
  var progEl = document.getElementById('dawnProgressBar');
  if (track) {
    var carouselWrap = track.closest('.world-carousel-wrap');
    var origSlides = Array.prototype.slice.call(track.querySelectorAll('.imax-slide'));
    var lightboxEl = document.getElementById('lightbox');
    var dawnReducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    if (origSlides.length) {
      var origCount = origSlides.length;
      var reel = document.createElement('div');
      reel.className = 'imax-reel';

      origSlides.forEach(function (s) {
        reel.appendChild(s);
      });
      origSlides.forEach(function (s) {
        var clone = s.cloneNode(true);
        clone.classList.add('is-clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('tabindex', '-1');
        var cImg = clone.querySelector('img');
        if (cImg) cImg.loading = 'eager';
        reel.appendChild(clone);
      });
      track.appendChild(reel);

      var firstClone = reel.children[origCount] || null;
      var loopWidth = 0;
      var offset = 0;
      var currentSpeed = 0;
      var nudgeDelta = 0;
      var inView = !('IntersectionObserver' in window);
      var isDragging = false;
      var userPaused = false;
      var lastTs = 0;
      var rafId = null;

      function pad2(n) {
        return n < 10 ? '0' + n : String(n);
      }

      function isReducedMotion() {
        return !!(dawnReducedQuery && dawnReducedQuery.matches);
      }

      function isLightboxOpen() {
        return !!(lightboxEl && (lightboxEl.classList.contains('is-open') || !lightboxEl.hasAttribute('hidden')));
      }

      function getBaseSpeed() {
        return window.innerWidth <= 600 ? 36 : 56;
      }

      function wrapOffset(v) {
        if (loopWidth <= 0) return 0;
        var r = v % loopWidth;
        return r < 0 ? r + loopWidth : r;
      }

      function applyVisual() {
        if (loopWidth <= 0) return;
        reel.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px, 0, 0)';
        if (progEl) {
          progEl.style.setProperty('--prog', (offset / loopWidth).toFixed(4));
        }
        if (counter) {
          var stepW = loopWidth / origCount;
          if (stepW > 0) {
            var activeIdx = Math.floor(wrapOffset(offset + stepW * 0.35) / stepW) % origCount;
            counter.textContent = pad2(activeIdx + 1) + ' / ' + pad2(origCount);
          }
        }
      }

      function measureLoop() {
        var prevLoop = loopWidth;
        var nextLoop = 0;
        if (firstClone && origSlides[0]) {
          nextLoop = firstClone.offsetLeft - origSlides[0].offsetLeft;
        }
        if (nextLoop > 10) {
          if (prevLoop > 10 && Math.abs(prevLoop - nextLoop) > 1) {
            offset = wrapOffset(offset * (nextLoop / prevLoop));
          }
          loopWidth = nextLoop;
          applyVisual();
        }
      }

      function shouldCruise() {
        return (
          origCount > 1 &&
          inView &&
          !document.hidden &&
          !userPaused &&
          !isDragging &&
          !isLightboxOpen() &&
          !isReducedMotion()
        );
      }

      function wakeLoop() {
        if (rafId === null) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(onFrame);
        }
      }

      function onFrame(now) {
        rafId = null;
        if (loopWidth <= 0) measureLoop();
        if (!lastTs) lastTs = now;
        var dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;

        var targetSpeed = shouldCruise() ? getBaseSpeed() : 0;
        currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 10);
        if (Math.abs(currentSpeed - targetSpeed) < 0.25) {
          currentSpeed = targetSpeed;
        }

        if (Math.abs(nudgeDelta) > 0.3) {
          var nudgeStep = nudgeDelta * Math.min(1, dt * 8);
          offset = wrapOffset(offset + nudgeStep);
          nudgeDelta -= nudgeStep;
        } else if (nudgeDelta !== 0) {
          offset = wrapOffset(offset + nudgeDelta);
          nudgeDelta = 0;
        }

        if (currentSpeed > 0) {
          offset = wrapOffset(offset + currentSpeed * dt);
        }

        applyVisual();

        if (shouldCruise() || currentSpeed > 0.25 || Math.abs(nudgeDelta) > 0.3) {
          rafId = requestAnimationFrame(onFrame);
        }
      }

      function syncState() {
        var cruising = shouldCruise();
        if (carouselWrap) {
          carouselWrap.classList.toggle('is-paused', !cruising);
        }
        if (playBtn) {
          playBtn.classList.toggle('is-paused', userPaused);
          playBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
          var lbl = userPaused
            ? (playBtn.getAttribute('data-lbl-play') || 'Resume gallery autoplay')
            : (playBtn.getAttribute('data-lbl-pause') || 'Pause gallery autoplay');
          playBtn.setAttribute('aria-label', lbl);
        }
        if (cruising || currentSpeed > 0.25 || Math.abs(nudgeDelta) > 0.3) {
          wakeLoop();
        }
      }

      function nudgeBy(dir) {
        measureLoop();
        if (loopWidth <= 0) return;
        var stepW = loopWidth / origCount;
        if (isReducedMotion()) {
          offset = wrapOffset(offset + dir * stepW);
          applyVisual();
          return;
        }
        nudgeDelta += dir * stepW;
        wakeLoop();
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          nudgeBy(-1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          nudgeBy(1);
        });
      }

      if (playBtn) {
        playBtn.addEventListener('click', function () {
          userPaused = !userPaused;
          syncState();
        });
      }

      if (carouselWrap) {
        carouselWrap.addEventListener('keydown', function (e) {
          if (isLightboxOpen()) return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            nudgeBy(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            nudgeBy(-1);
          }
        });
      }

      var dragLastX = 0;
      var dragMoved = 0;
      var capturedDrag = false;
      var suppressClickUntil = 0;

      track.addEventListener('dragstart', function (e) {
        e.preventDefault();
      });

      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        isDragging = true;
        dragLastX = e.clientX;
        dragMoved = 0;
        capturedDrag = false;
        nudgeDelta = 0;
        currentSpeed = 0;
        track.classList.add('is-dragging');
        syncState();
      });

      window.addEventListener('pointermove', function (e) {
        if (!isDragging) return;
        var dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragMoved += Math.abs(dx);
        if (!capturedDrag && dragMoved > 6 && track.setPointerCapture) {
          capturedDrag = true;
          try { track.setPointerCapture(e.pointerId); } catch (_) {}
        }
        offset = wrapOffset(offset - dx);
        applyVisual();
      }, { passive: true });

      function endDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('is-dragging');
        if (capturedDrag && track.releasePointerCapture && e && e.pointerId !== undefined) {
          try { track.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        capturedDrag = false;
        if (dragMoved > 8) {
          suppressClickUntil = performance.now() + 240;
        }
        syncState();
      }

      window.addEventListener('pointerup', endDrag, { passive: true });
      window.addEventListener('pointercancel', endDrag, { passive: true });

      track.addEventListener('click', function (e) {
        if (performance.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);

      track.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          nudgeDelta = 0;
          offset = wrapOffset(offset + e.deltaX);
          applyVisual();
        }
      }, { passive: false });

      if ('IntersectionObserver' in window) {
        var obsTarget = carouselWrap || track;
        var trackObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting !== inView) {
              inView = entry.isIntersecting;
              if (inView) measureLoop();
              syncState();
            }
          });
        }, { threshold: 0.1 });
        trackObserver.observe(obsTarget);
      }

      if ('ResizeObserver' in window) {
        var reelObserver = new ResizeObserver(measureLoop);
        reelObserver.observe(reel);
      }
      window.addEventListener('resize', measureLoop);

      if (lightboxEl && 'MutationObserver' in window) {
        var lbObserver = new MutationObserver(syncState);
        lbObserver.observe(lightboxEl, { attributes: true, attributeFilter: ['class', 'hidden'] });
      }

      document.addEventListener('visibilitychange', syncState);
      if (dawnReducedQuery && dawnReducedQuery.addEventListener) {
        dawnReducedQuery.addEventListener('change', syncState);
      }

      measureLoop();
      syncState();
    }
  }

  /* 14. Clean up legacy Service Workers to avoid stale cache locks */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (rs) {
      rs.forEach(function (r) { r.unregister(); });
    });
  }
})();
