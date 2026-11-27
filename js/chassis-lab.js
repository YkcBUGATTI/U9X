/* ==========================================================================
   YANGWANG U9 Xtreme · e4 x DiSus-X Floating Telemetry & G-Vector Lab (V2)
   Minimalist Hub Vectors on 1200V Cutaway + Pure Geometric Friction Circle
   ========================================================================== */
(function () {
  'use strict';

  var lab = document.getElementById('chassis');
  var svg = document.getElementById('chassisHudSvg');
  var gCanvas = document.getElementById('gVectorCanvas');
  if (!lab || !svg || !gCanvas) return;

  var gCtx = gCanvas.getContext('2d');
  var speedSlider = document.getElementById('labSpeedSlider');
  var latGSlider = document.getElementById('labLatGSlider');
  var speedText = document.getElementById('labSpeedText');
  var latGText = document.getElementById('labLatGText');
  var modeBtns = Array.prototype.slice.call(lab.querySelectorAll('[data-lab-mode]'));

  var statPower = document.getElementById('labStatPower');
  var statRpm = document.getElementById('labStatRpm');
  var statDischarge = document.getElementById('labStatDischarge');
  var statAttitude = document.getElementById('labStatAttitude');

  var MAX_SPEED = 503.17;
  var MAX_G = 1.8;
  var MAX_MOTOR_KW = 555;
  var DISCOVERY_MS = 780;
  var NS = 'http://www.w3.org/2000/svg';

  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var prefersReduced = !!(motionQuery && motionQuery.matches);

  function isEnglish() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  }

  function txt(zh, en) {
    return isEnglish() ? en : zh;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* ------------------------------------------------------------------------
     Minimalist SVG Vector Layer (No Heavy Rectangular Boxes)
     ------------------------------------------------------------------------ */
  function elSvg(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) {
        node.setAttribute(k, String(attrs[k]));
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  while (svg.firstChild) svg.removeChild(svg.firstChild);

  var defs = elSvg('defs', {}, svg);
  var scanGrad = elSvg('linearGradient', { id: 'u9xScanGradV2', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
  elSvg('stop', { offset: '0%', 'stop-color': '#C8A55B', 'stop-opacity': '0' }, scanGrad);
  elSvg('stop', { offset: '50%', 'stop-color': '#C8A55B', 'stop-opacity': '0.16' }, scanGrad);
  elSvg('stop', { offset: '100%', 'stop-color': '#C8A55B', 'stop-opacity': '0' }, scanGrad);

  var scanBeam = elSvg('rect', {
    x: 0, y: 0, width: 84, height: 485,
    fill: 'url(#u9xScanGradV2)', opacity: 0
  }, svg);

  var frontDir = elSvg('text', {
    x: 16, y: 245, fill: 'rgba(255,255,255,0.42)',
    'font-family': 'BUGATTI Mono, ui-monospace, monospace',
    'font-size': 10, 'letter-spacing': '2'
  }, svg);
  frontDir.textContent = txt('◀ 前轴', '◀ FRONT');

  var rearDir = elSvg('text', {
    x: 1064, y: 245, 'text-anchor': 'end', fill: 'rgba(255,255,255,0.42)',
    'font-family': 'BUGATTI Mono, ui-monospace, monospace',
    'font-size': 10, 'letter-spacing': '2'
  }, svg);
  rearDir.textContent = txt('后轴 ▶', 'REAR ▶');

  var topYawReadout = elSvg('text', {
    x: 540, y: 26, 'text-anchor': 'middle', fill: 'rgba(200,165,91,0.88)',
    'font-family': 'BUGATTI Mono, ui-monospace, monospace',
    'font-size': 11, 'letter-spacing': '2'
  }, svg);

  /* 4 Minimalist Hub Vectors aligned directly to FR/FL/RR/RL hubs */
  var wheelDefs = [
    { key: 'fr', label: 'FR', hx: 178, hy: 68,  tx: 16,   ty: 48,  align: 'start', bx: 16,  by: 76, dir: 1 },
    { key: 'fl', label: 'FL', hx: 178, hy: 420, tx: 16,   ty: 408, align: 'start', bx: 16,  by: 436, dir: 1 },
    { key: 'rr', label: 'RR', hx: 880, hy: 68,  tx: 1064, ty: 48,  align: 'end',   bx: 964, by: 76, dir: -1 },
    { key: 'rl', label: 'RL', hx: 880, hy: 420, tx: 1064, ty: 408, align: 'end',   bx: 964, by: 436, dir: -1 }
  ];

  var wheelEls = {};
  wheelDefs.forEach(function (w) {
    var grp = elSvg('g', {}, svg);
    var ring = elSvg('circle', {
      cx: w.hx, cy: w.hy, r: 26,
      fill: 'none', stroke: 'rgba(200,165,91,0.35)', 'stroke-width': 1.25
    }, grp);
    var dot = elSvg('circle', {
      cx: w.hx, cy: w.hy, r: 3.5,
      fill: '#C8A55B'
    }, grp);

    var kwTxt = elSvg('text', {
      x: w.tx, y: w.ty, 'text-anchor': w.align, fill: '#FFFFFF',
      'font-family': 'BUGATTI Mono, ui-monospace, monospace', 'font-size': 12.5
    }, grp);

    var mmTxt = elSvg('text', {
      x: w.tx, y: w.ty + 18, 'text-anchor': w.align, fill: 'rgba(255,255,255,0.58)',
      'font-family': 'BUGATTI Mono, ui-monospace, monospace', 'font-size': 10.5
    }, grp);

    elSvg('line', {
      x1: w.bx, y1: w.by, x2: w.bx + 100, y2: w.by,
      stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 2
    }, grp);
    var kwBar = elSvg('line', {
      x1: w.dir > 0 ? w.bx : w.bx + 100,
      y1: w.by,
      x2: w.dir > 0 ? w.bx : w.bx + 100,
      y2: w.by,
      stroke: '#C8A55B', 'stroke-width': 2.5
    }, grp);

    wheelEls[w.key] = {
      def: w, ring: ring, dot: dot, kwTxt: kwTxt, mmTxt: mmTxt, kwBar: kwBar
    };
  });

  /* ------------------------------------------------------------------------
     Physics Model (Strictly Zero Output at Standby / Speed === 0)
     ------------------------------------------------------------------------ */
  var state = {
    mode: 'standby',
    targetSpeed: 0,
    targetLatG: 0,
    speed: 0,
    latG: 0,
    inView: false,
    hasEnteredOnce: false,
    userInteracted: false,
    discoveryActive: false,
    discoveryElapsed: 0,
    rafId: null,
    lastTs: 0
  };

  function computeTelemetry(speedKmh, latGVal, mode) {
    var v = clamp(speedKmh, 0, MAX_SPEED);
    var g = Math.abs(v) < 25 ? 0 : clamp(latGVal, -MAX_G, MAX_G);

    if (mode === 'standby' || v <= 0.1) {
      return {
        mode: 'standby',
        modeText: txt('待命 · 0 kW', 'STANDBY · 0 kW'),
        speed: 0,
        latG: 0,
        longG: 0,
        frKw: 0, flKw: 0, rrKw: 0, rlKw: 0,
        totalKw: 0,
        totalPs: 0,
        rpm: 0,
        dischargeC: 0,
        frMm: 0, flMm: 0, rrMm: 0, rlMm: 0,
        pitchDeg: 0,
        rollDeg: 0,
        yawNm: 0,
        isRegen: false
      };
    }

    var frac = clamp(v / MAX_SPEED, 0, 1);
    var rpm = Math.round(frac * 30000);
    var isBrake = mode === 'brake';
    var frKw, flKw, rrKw, rlKw, frMm, flMm, rrMm, rlMm, pitchDeg, rollDeg, yawNm, longG, modeText;

    if (isBrake) {
      var regenScale = smoothstep(20, 319.4, v);
      var baseRegen = -Math.round(210 * regenScale);
      var gTurn = clamp(g / MAX_G, -1, 1);
      var deltaBrake = Math.round(45 * gTurn * regenScale);
      frKw = clamp(baseRegen + deltaBrake, -240, 0);
      flKw = clamp(baseRegen - deltaBrake, -240, 0);
      rrKw = clamp(baseRegen + deltaBrake * 0.8, -240, 0);
      rlKw = clamp(baseRegen - deltaBrake * 0.8, -240, 0);
      frMm = Math.round(16 * regenScale);
      flMm = Math.round(16 * regenScale);
      rrMm = -Math.round(6 * regenScale);
      rlMm = -Math.round(6 * regenScale);
      pitchDeg = 0.15 * regenScale;
      rollDeg = 0.10 * gTurn;
      yawNm = Math.round(gTurn * 680);
      longG = 1.55 * regenScale;
      modeText = txt('赛道重刹 · 动能回馈', 'TRACK BRAKING · REGEN');
    } else if (mode === 'corner' || Math.abs(g) > 0.08) {
      var gFrac = clamp(g / MAX_G, -1, 1);
      var speedDrive = clamp(0.25 + 0.75 * Math.pow(v / 260, 0.72), 0.25, 1.0);
      var baseCorner = 385 * speedDrive;
      var vectorDelta = 265 * gFrac * smoothstep(25, 140, v);
      flKw = Math.round(clamp(baseCorner + vectorDelta, -110, MAX_MOTOR_KW));
      rlKw = Math.round(clamp(baseCorner + vectorDelta * 1.08, -110, MAX_MOTOR_KW));
      frKw = Math.round(clamp(baseCorner - vectorDelta, -110, MAX_MOTOR_KW));
      rrKw = Math.round(clamp(baseCorner - vectorDelta * 1.08, -110, MAX_MOTOR_KW));

      var aeroDrop = -Math.round(8 * Math.pow(frac, 1.1));
      var strutComp = Math.round(14 * gFrac);
      var strutInner = Math.round(8 * gFrac);
      flMm = clamp(aeroDrop + (gFrac >= 0 ? strutComp : strutInner), -24, 20);
      rlMm = clamp(aeroDrop + (gFrac >= 0 ? strutComp : strutInner), -24, 20);
      frMm = clamp(aeroDrop - (gFrac >= 0 ? strutInner : strutComp), -24, 20);
      rrMm = clamp(aeroDrop - (gFrac >= 0 ? strutInner : strutComp), -24, 20);
      pitchDeg = 0;
      rollDeg = 0.18 * gFrac;
      yawNm = Math.round(gFrac * 1650);
      longG = -0.35 * speedDrive;
      modeText = txt('弯心矢量 · 四电机分配', 'APEX VECTORING · QUAD-MOTOR');
    } else {
      var peakSingle = v >= 502.8 ? MAX_MOTOR_KW : Math.round(MAX_MOTOR_KW * Math.pow(frac, 0.55));
      frKw = peakSingle;
      flKw = peakSingle;
      rrKw = peakSingle;
      rlKw = peakSingle;
      var dropMm = -Math.round(22 * Math.pow(frac, 1.3));
      frMm = dropMm;
      flMm = dropMm;
      rrMm = dropMm;
      rlMm = dropMm;
      pitchDeg = 0;
      rollDeg = 0;
      yawNm = 0;
      longG = -clamp(1.2 * (1 - frac * 0.45) * smoothstep(5, 80, v), 0, 1.2);
      modeText = txt('503.17 · 全域 1200V', '503.17 · 1200V FULL-DOMAIN');
    }

    var totalKw = frKw + flKw + rrKw + rlKw;
    var totalPs = Math.round(totalKw * 1.35962);
    var dischargeC = isBrake
      ? Number((Math.abs(totalKw) / 140).toFixed(1))
      : Number(clamp(Math.abs(totalKw) / 74, 0, 30.0).toFixed(1));

    return {
      mode: mode,
      modeText: modeText,
      speed: v,
      latG: g,
      longG: longG,
      frKw: frKw, flKw: flKw, rrKw: rrKw, rlKw: rlKw,
      totalKw: totalKw,
      totalPs: totalPs,
      rpm: rpm,
      dischargeC: dischargeC,
      frMm: frMm, flMm: flMm, rrMm: rrMm, rlMm: rlMm,
      pitchDeg: pitchDeg,
      rollDeg: rollDeg,
      yawNm: yawNm,
      isRegen: isBrake
    };
  }

  /* ------------------------------------------------------------------------
     Pure Geometric G-Force & Yaw Friction Circle Canvas (2x DPR)
     ------------------------------------------------------------------------ */
  function drawFrictionCircle(t) {
    var rect = gCanvas.getBoundingClientRect();
    var size = Math.max(120, Math.round(rect.width || 180));
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var targetPx = Math.round(size * dpr);
    if (gCanvas.width !== targetPx || gCanvas.height !== targetPx) {
      gCanvas.width = targetPx;
      gCanvas.height = targetPx;
    }

    gCtx.save();
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gCtx.clearRect(0, 0, size, size);

    var cx = size * 0.5;
    var cy = size * 0.5;
    var rMax = size * 0.41;

    /* Concentric 0.6G / 1.2G / 1.8G rings */
    [0.333, 0.667, 1.0].forEach(function (rf, idx) {
      gCtx.beginPath();
      gCtx.arc(cx, cy, rMax * rf, 0, Math.PI * 2);
      gCtx.strokeStyle = idx === 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)';
      gCtx.lineWidth = 1;
      gCtx.stroke();
    });

    /* Crosshair axes */
    gCtx.beginPath();
    gCtx.moveTo(cx - rMax, cy);
    gCtx.lineTo(cx + rMax, cy);
    gCtx.moveTo(cx, cy - rMax);
    gCtx.lineTo(cx, cy + rMax);
    gCtx.strokeStyle = 'rgba(255,255,255,0.12)';
    gCtx.lineWidth = 1;
    gCtx.stroke();

    /* Subtle Yaw Torque Arc along outer rim */
    if (Math.abs(t.yawNm) > 20) {
      var span = clamp(Math.abs(t.yawNm) / 1650, 0, 1) * (Math.PI * 0.45);
      var baseAngle = -Math.PI * 0.5;
      gCtx.beginPath();
      if (t.yawNm >= 0) gCtx.arc(cx, cy, rMax + 4, baseAngle, baseAngle + span, false);
      else gCtx.arc(cx, cy, rMax + 4, baseAngle, baseAngle - span, true);
      gCtx.strokeStyle = t.isRegen ? '#48C4E0' : '#C8A55B';
      gCtx.lineWidth = 2;
      gCtx.stroke();
    }

    /* Live G-ball & vector line */
    var nx = clamp(t.latG / MAX_G, -1, 1);
    var ny = clamp(-t.longG / MAX_G, -1, 1);
    var mag = Math.hypot(nx, ny);
    if (mag > 1) { nx /= mag; ny /= mag; }
    var gx = cx + nx * rMax;
    var gy = cy + ny * rMax;

    var dotColor = t.isRegen ? '#C8282E' : (t.speed > 0.1 ? '#C8A55B' : 'rgba(255,255,255,0.38)');
    gCtx.beginPath();
    gCtx.moveTo(cx, cy);
    gCtx.lineTo(gx, gy);
    gCtx.strokeStyle = dotColor;
    gCtx.lineWidth = 1.5;
    gCtx.stroke();

    if (t.speed > 0.1) {
      var halo = gCtx.createRadialGradient(gx, gy, 1, gx, gy, 14);
      halo.addColorStop(0, t.isRegen ? 'rgba(200,40,46,0.55)' : 'rgba(200,165,91,0.55)');
      halo.addColorStop(1, 'rgba(200,165,91,0)');
      gCtx.fillStyle = halo;
      gCtx.beginPath();
      gCtx.arc(gx, gy, 14, 0, Math.PI * 2);
      gCtx.fill();
    }

    gCtx.beginPath();
    gCtx.arc(gx, gy, 4.5, 0, Math.PI * 2);
    gCtx.fillStyle = dotColor;
    gCtx.fill();

    /* Crisp micro labels */
    gCtx.font = '400 9.5px BUGATTI Mono, ui-monospace, monospace';
    gCtx.fillStyle = 'rgba(255,255,255,0.46)';
    gCtx.textAlign = 'center';
    gCtx.fillText('1.8G BRK', cx, cy - rMax - 6);
    gCtx.fillText(t.latG.toFixed(2) + 'G', cx, cy + rMax + 12);

    gCtx.restore();
  }

  /* ------------------------------------------------------------------------
     Sync SVG Hubs + Controls + Display Readouts
     ------------------------------------------------------------------------ */
  function setRangePct(slider, val, min, max) {
    if (!slider) return;
    var pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--pct', clamp(pct, 0, 100).toFixed(2) + '%');
  }

  function renderTelemetry(t) {
    topYawReadout.textContent = t.modeText + (Math.abs(t.yawNm) > 0 ? (' · YAW ' + (t.yawNm > 0 ? '+' : '') + t.yawNm + ' Nm') : '');

    var corners = [
      ['fr', t.frKw, t.frMm],
      ['fl', t.flKw, t.flMm],
      ['rr', t.rrKw, t.rrMm],
      ['rl', t.rlKw, t.rlMm]
    ];
    corners.forEach(function (item) {
      var ui = wheelEls[item[0]];
      var def = ui.def;
      var kw = item[1];
      var mm = item[2];
      var neg = kw < 0;
      var absKw = Math.abs(kw);
      var barLen = clamp((absKw / MAX_MOTOR_KW) * 100, 0, 100);
      var col = neg ? '#48C4E0' : (absKw > 0 ? '#C8A55B' : 'rgba(255,255,255,0.34)');

      ui.kwTxt.textContent = def.label + ' ' + (kw > 0 ? '+' : '') + kw + ' kW';
      ui.kwTxt.setAttribute('fill', absKw > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.45)');
      ui.mmTxt.textContent = 'DiSus-X ' + (mm > 0 ? '+' : '') + mm + ' mm';
      ui.mmTxt.setAttribute('fill', mm === 0 ? 'rgba(255,255,255,0.38)' : col);

      var startX = def.dir > 0 ? def.bx : def.bx + 100;
      var endX = def.dir > 0 ? (def.bx + barLen) : (def.bx + 100 - barLen);
      ui.kwBar.setAttribute('x1', String(startX));
      ui.kwBar.setAttribute('x2', endX.toFixed(1));
      ui.kwBar.setAttribute('stroke', col);

      ui.ring.setAttribute('stroke', absKw > 0 ? col : 'rgba(255,255,255,0.22)');
      ui.dot.setAttribute('fill', absKw > 0 ? col : 'rgba(255,255,255,0.42)');
    });

    if (state.discoveryActive && t.mode === 'standby') {
      var dp = clamp(state.discoveryElapsed / DISCOVERY_MS, 0, 1);
      scanBeam.setAttribute('x', String(lerp(-84, 1080, dp).toFixed(1)));
      scanBeam.setAttribute('opacity', String((Math.sin(dp * Math.PI) * 0.95).toFixed(3)));
    } else {
      scanBeam.setAttribute('opacity', '0');
    }

    drawFrictionCircle(t);

    if (speedText) speedText.textContent = t.speed.toFixed(1);
    if (latGText) latGText.textContent = (t.latG >= 0 ? '+' : '') + t.latG.toFixed(2);

    if (statPower) {
      var pSign = t.totalKw > 0 ? '+' : '';
      statPower.innerHTML = pSign + t.totalKw.toLocaleString('en-US') + '<em>kW</em>';
      statPower.classList.toggle('is-regen', t.isRegen);
    }
    if (statRpm) {
      statRpm.innerHTML = t.rpm.toLocaleString('en-US') + '<em>rpm</em>';
    }
    if (statDischarge) {
      statDischarge.innerHTML = (t.isRegen ? '−' : '') + t.dischargeC.toFixed(1) + '<em>C</em>';
      statDischarge.classList.toggle('is-regen', t.isRegen);
    }
    if (statAttitude) {
      statAttitude.textContent = t.pitchDeg.toFixed(2) + '° / ' + t.rollDeg.toFixed(2) + '°';
    }
  }

  function syncButtons() {
    modeBtns.forEach(function (btn) {
      var on = btn.getAttribute('data-lab-mode') === state.mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function applyPreset(mode) {
    state.userInteracted = true;
    state.discoveryActive = false;
    state.mode = mode;
    if (mode === 'standby') {
      state.targetSpeed = 0;
      state.targetLatG = 0;
    } else if (mode === 'vmax') {
      state.targetSpeed = 503.17;
      state.targetLatG = 0;
    } else if (mode === 'corner') {
      state.targetSpeed = 218.40;
      state.targetLatG = 1.65;
    } else if (mode === 'brake') {
      state.targetSpeed = 319.40;
      state.targetLatG = 0;
    }

    if (speedSlider) {
      speedSlider.value = String(state.targetSpeed);
      setRangePct(speedSlider, state.targetSpeed, 0, MAX_SPEED);
    }
    if (latGSlider) {
      latGSlider.value = String(state.targetLatG);
      setRangePct(latGSlider, state.targetLatG, -MAX_G, MAX_G);
    }
    syncButtons();
    if (prefersReduced) {
      state.speed = state.targetSpeed;
      state.latG = state.targetLatG;
      renderTelemetry(computeTelemetry(state.speed, state.latG, state.mode));
    } else {
      ensureLoop();
    }
  }

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyPreset(btn.getAttribute('data-lab-mode') || 'standby');
    });
  });

  if (speedSlider) {
    speedSlider.addEventListener('input', function () {
      state.userInteracted = true;
      state.discoveryActive = false;
      var val = clamp(parseFloat(speedSlider.value) || 0, 0, MAX_SPEED);
      state.targetSpeed = val;
      if (val <= 0.1) {
        state.mode = 'standby';
        state.targetSpeed = 0;
        state.targetLatG = 0;
        if (latGSlider) {
          latGSlider.value = '0';
          setRangePct(latGSlider, 0, -MAX_G, MAX_G);
        }
      } else if (state.mode === 'standby') {
        state.mode = 'vmax';
      }
      if (val < 25) {
        state.targetLatG = 0;
        if (latGSlider) {
          latGSlider.value = '0';
          setRangePct(latGSlider, 0, -MAX_G, MAX_G);
        }
      }
      setRangePct(speedSlider, state.targetSpeed, 0, MAX_SPEED);
      syncButtons();
      if (prefersReduced) {
        state.speed = state.targetSpeed;
        state.latG = state.targetLatG;
        renderTelemetry(computeTelemetry(state.speed, state.latG, state.mode));
      } else {
        ensureLoop();
      }
    });
  }

  if (latGSlider) {
    latGSlider.addEventListener('input', function () {
      state.userInteracted = true;
      state.discoveryActive = false;
      var gVal = clamp(parseFloat(latGSlider.value) || 0, -MAX_G, MAX_G);
      if (state.targetSpeed < 25 || state.mode === 'standby') {
        gVal = 0;
        latGSlider.value = '0';
      } else if (state.mode === 'vmax' && Math.abs(gVal) > 0.08) {
        state.mode = 'corner';
      }
      state.targetLatG = gVal;
      setRangePct(latGSlider, gVal, -MAX_G, MAX_G);
      syncButtons();
      if (prefersReduced) {
        state.speed = state.targetSpeed;
        state.latG = state.targetLatG;
        renderTelemetry(computeTelemetry(state.speed, state.latG, state.mode));
      } else {
        ensureLoop();
      }
    });
  }

  function tick(ts) {
    if (!state.inView) {
      state.rafId = null;
      return;
    }
    if (!state.lastTs) state.lastTs = ts;
    var dt = clamp((ts - state.lastTs) / 1000, 0.001, 0.05);
    state.lastTs = ts;

    var k = clamp(1 - Math.exp(-10 * dt), 0, 1);
    state.speed = Math.abs(state.speed - state.targetSpeed) < 0.05 ? state.targetSpeed : lerp(state.speed, state.targetSpeed, k);
    state.latG = Math.abs(state.latG - state.targetLatG) < 0.005 ? state.targetLatG : lerp(state.latG, state.targetLatG, k);

    if (state.discoveryActive) {
      state.discoveryElapsed += dt * 1000;
      if (state.discoveryElapsed >= DISCOVERY_MS) state.discoveryActive = false;
    }

    renderTelemetry(computeTelemetry(state.speed, state.latG, state.mode));

    var settled = state.speed === state.targetSpeed && state.latG === state.targetLatG && !state.discoveryActive;
    if (settled) {
      state.rafId = null;
      state.lastTs = 0;
      return;
    }
    state.rafId = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!state.inView || prefersReduced) return;
    if (!state.rafId) {
      state.lastTs = 0;
      state.rafId = requestAnimationFrame(tick);
    }
  }

  setRangePct(speedSlider, 0, 0, MAX_SPEED);
  setRangePct(latGSlider, 0, -MAX_G, MAX_G);
  syncButtons();
  renderTelemetry(computeTelemetry(0, 0, 'standby'));

  window.addEventListener('resize', function () {
    renderTelemetry(computeTelemetry(state.speed, state.latG, state.mode));
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        state.inView = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!state.hasEnteredOnce && !prefersReduced && !state.userInteracted) {
            state.hasEnteredOnce = true;
            state.discoveryActive = true;
            state.discoveryElapsed = 0;
          }
          ensureLoop();
        } else if (state.rafId) {
          cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
      });
    }, { threshold: 0.12 });
    io.observe(lab);
  } else {
    state.inView = true;
  }
})();
