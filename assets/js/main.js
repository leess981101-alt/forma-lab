(() => {
  const $ = q => document.querySelector(q);
  const $$ = q => [...document.querySelectorAll(q)];
  const links = window.FORMA_LINKS;
  const dlg = $('dialog:not(#cinema)');
  const frame = $('iframe');
  const film = $('#cinema');
  const video = $('#cinema video');
  const optic = $('#optic');
  const tau = 2 * Math.PI;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  let active = '';
  let tm = 0;
  let cn = false;
  let offset = 0;
  let choice = 0;

  // Shanshan Li's 6 standalone Forma Lab projects
  const items = [
    ['PhotonSense', 'forma:fibersense', 'Drag the spectrum to shift the optical interference phase.', '拖动光谱，观察干涉相位漂移。', 'LIVE DEMO · SIM'],
    ['MicroVoyager', 'voy', 'Navigate a 3D airway', '三维气道导航（教学模拟）', 'Simulation'],
    ['Airway Robotics', 'airway:', 'From print to retrieval (preclinical)', '肺部取样与回收（临床前研究）', 'Preclinical'],
    ['MicroForge', 'forma:lattice', 'Twist and export a lattice', '生成并导出晶格（参数化示意）', 'Demo · Sim'],
    ['Field Studio', 'forma:flux-lab', 'Control a magnetic field', '旋转磁场控制（模型示意）', 'Demo · Sim'],
    ['Scale Atlas', 'forma:scale-atlas', 'Airways to cells', '从气道到细胞（尺度示意）', 'Demo · Sim']
  ];

  // Dialog & project routing (all loaded from local relative files inside forma-lab)
  function openPane(key, title, otherLabel, onSwap) {
    if (key !== 'page') frame.removeAttribute('src');
    active = key;
    $('#title').textContent = title;
    $('#swap').textContent = otherLabel + ' →';
    $('#swap').onclick = onSwap;
    frame.style.display = key === 'page' ? 'block' : 'none';
    $('#voy').hidden = key !== 'voy';
    $('#lab').hidden = key !== 'lab';
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }

  function showProject(kind, hash = '') {
    const isAirway = kind === 'airway';
    const title = isAirway ? 'Airway Robotics · Shanshan Li' : 'Shanshan Li · Forma Lab';
    const other = isAirway ? (cn ? '三维导航' : 'MicroVoyager') : 'μ² Playground';
    openPane('page', title, other, isAirway ? voyage : play);
    const url = isAirway
      ? links.projects.airwayRobotics
      : links.projects.formaLab + (hash ? '#' + hash : '');
    frame.src = url;
  }

  function voyage() {
    openPane('voy', 'MicroVoyager', cn ? '交互实验' : 'μ² Playground', play);
    requestAnimationFrame(() => {
      fit($('#tree'));
      anatomy(0);
    });
  }

  function play() {
    openPane('lab', 'μ² Playground', cn ? '气道导航' : 'MicroVoyager', voyage);
    requestAnimationFrame(() => {
      fit($('#signal'));
      fit($('#pool'));
      plot();
      water($('#pool'), phase);
    });
  }

  $$('[data-go]').forEach(el => {
    el.onclick = () => {
      const [kind, hash] = el.dataset.go.split(':');
      showProject(kind, hash || '');
    };
  });
  $$('[data-p]').forEach(el => (el.onclick = play));
  $('#back').onclick = () => dlg.close();
  dlg.onclose = () => {
    active = '';
    frame.removeAttribute('src');
  };

  // Canvas helpers (safe against 0-width hidden states)
  function fit(c) {
    if (!c || !c.clientWidth || !c.clientHeight) return false;
    const r = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * r);
    const h = Math.round(c.clientHeight * r);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(r, 0, 0, r, 0, 0);
    return true;
  }

  function dims(c) {
    return [c.getContext('2d'), c.clientWidth, c.clientHeight];
  }

  function circle(g, x, y, r, color) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = color;
    g.fill();
  }

  function path(g, ps, color, w = 1) {
    if (!ps.length) return;
    g.beginPath();
    ps.forEach(([x, y], idx) => (idx ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = color;
    g.lineWidth = w;
    g.stroke();
  }

  // Menu & selection
  function enter(j) {
    const id = items[j][1];
    if (id === 'voy') voyage();
    else {
      const [kind, hash] = id.split(':');
      showProject(kind, hash || '');
    }
  }

  function select(j) {
    choice = j;
    const a = items[j];
    $('#title0').textContent = a[0] + ' ↗';
    $('#title0').parentElement.nextElementSibling.textContent = a[4].toUpperCase();
    $('#hint0').textContent = a[cn ? 3 : 2];
    optic.nextElementSibling.textContent = j ? a[0].toUpperCase() : (cn ? 'OPTICAL SHIFT · 模拟光谱' : 'OPTICAL SHIFT · SIMULATED');
    $$('#menu0 .row').forEach((el, l) => el.classList.toggle('selected', l + 1 === j));
  }

  function menus() {
    const menu = $('#menu0');
    menu.innerHTML = '';
    items.slice(1).forEach((a, j) => {
      const b = document.createElement('button');
      b.className = 'row';
      b.type = 'button';
      b.innerHTML = '<b>' + a[0] + '</b><span>' + a[cn ? 3 : 2] + '</span><small>' + a[4] + '</small><i>→</i>';
      b.onpointerenter = e => {
        if (e.pointerType === 'mouse') select(j + 1);
      };
      b.onclick = e => {
        if ((e.pointerType === 'touch' || matchMedia('(hover:none)').matches) && choice !== j + 1) {
          select(j + 1);
          optic.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        } else {
          enter(j + 1);
        }
      };
      menu.append(b);
    });
    menu.onpointerleave = e => {
      if (e.pointerType === 'mouse') select(0);
    };
    const open = document.createElement('button');
    open.className = 'all';
    open.type = 'button';
    open.innerHTML = (cn ? '进入 Forma Lab' : 'Explore Forma Lab') + '<span>→</span>';
    open.onclick = () => showProject('forma', '');
    menu.append(open);
    $('#title0').onclick = () => enter(choice);
    select(choice);
  }

  // Bilingual toggle
  function applyLang() {
    document.documentElement.lang = cn ? 'zh-CN' : 'en';
    $('#lang').textContent = cn ? 'EN' : '中文';
    $$('[data-cn]').forEach(el => {
      el.dataset.en ??= el.textContent;
      el.textContent = cn ? el.dataset.cn : el.dataset.en;
    });
    $('#film').innerHTML = '<i>▷</i> ' + (cn ? '播放短片' : 'Play Film');
    $('#back').textContent = cn ? '← 返回首页' : '← Back Home';
    $('#full').textContent = cn ? '全屏' : 'Full screen';
    menus();
  }

  $('#lang').onclick = () => {
    cn = !cn;
    applyLang();
  };

  // Play Film (verbatim 22s Solid to Liquid MP4, audio stops immediately on close)
  $('#film').onclick = () => {
    if (!video.src) video.src = links.media.film;
    film.showModal();
    video.muted = false;
    video.currentTime = 0;
    video.play().catch(() => {});
  };
  function stopFilm() {
    video.pause();
    try { video.currentTime = 0; } catch (_) {}
  }
  $('#exitFilm').onclick = () => film.close();
  film.onclose = stopFilm;
  film.addEventListener('cancel', stopFilm);
  $('#full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (video.requestFullscreen) video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  };

  // PhotonSense spectrum interaction
  function touchSpectrum(x) {
    const clamped = Math.max(0, Math.min(1, x));
    offset = 6 * clamped;
    select(0);
    if (reduce) preview();
  }

  optic.onpointerdown = e => {
    touchSpectrum(e.offsetX / (optic.clientWidth || 1));
  };
  optic.onpointermove = e => {
    if (e.buttons || e.pointerType === 'touch') {
      touchSpectrum(e.offsetX / (optic.clientWidth || 1));
    }
  };
  optic.onkeydown = e => {
    if (e.key === 'Enter') enter(choice);
    else if ([' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      touchSpectrum(e.key === 'ArrowLeft' ? 0.2 : 0.8);
    }
  };

  // Hero PhotonSense + project hover preview renderer
  function preview() {
    if (!optic.clientWidth || !optic.clientHeight) return;
    const [g, w, h] = dims(optic);
    const j = choice;
    const u = tm;
    const ink = '#7bffe0';
    g.fillStyle = '#0b1f2d';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 34) path(g, [[x, 0], [x, h]], '#a1e1ef1b');
    for (let y = 0; y < h; y += 34) path(g, [[0, y], [w, y]], '#a1e1ef1b');
    if (!j) {
      for (let m = 0; m < 2; m++) {
        const points = [];
        for (let x = 0; x < w; x++) {
          const a = (x / w) * 20 + (m ? offset + 1.5 + 0.39 * Math.sin(2 * u) : 0);
          points.push([x, h * (0.56 - 0.29 * Math.cos(a) * (0.86 + 0.14 * Math.sin((x / w) * 6.28)))]);
        }
        g.shadowColor = '#46edbe';
        g.shadowBlur = m ? 10 : 0;
        path(g, points, m ? ink : '#487890', m ? 2.6 : 1.3);
        g.shadowBlur = 0;
        if (m && points.length) {
          const p = points[Math.min(points.length - 1, Math.floor(w * (0.5 + 0.35 * Math.sin(u))))];
          circle(g, p[0], p[1], 4, 'white');
        }
      }
      optic.classList.add('drawn');
      return;
    }
    g.save();
    g.translate(w / 2, h * 0.56);
    const s = Math.min(w / 400, h / 160);
    g.scale(s, s);
    if (j <= 2) {
      const project = ([x, y, z]) => [x * 0.51 + z * Math.sin(u) * 0.29, y * 0.43];
      for (const b of branches) path(g, b.line.map(project), ink, b.r * 0.47);
      const r = routes[j - 1];
      circle(g, ...project(r[Math.floor((0.5 - 0.49 * Math.cos(u * 2)) * r.length)]), 5, '#ffb95a');
    } else if (j === 3) {
      let prevPts;
      for (let i = 0; i <= 7; i++) {
        const p = Array.from({ length: 17 }, (_, l) => {
          const a = (l * Math.PI) / 8 + u * 0.6 + i * 0.31;
          return [(92 - 37 * Math.sin(i * 0.45)) * Math.cos(a), i * 15 - 52 + 13 * Math.sin(a)];
        });
        path(g, p, ink);
        if (prevPts) {
          for (let l = 0; l < 16; l++) {
            path(g, [p[l], prevPts[l]], ink);
            path(g, [p[l], prevPts[l + 1]], '#61b7cb');
          }
        }
        prevPts = p;
      }
    } else if (j === 4) {
      g.rotate(Math.sin(u) * 0.32);
      for (let a = 1; a < 7; a++) {
        g.beginPath();
        g.ellipse(0, 0, 27 * a, 9 * a, 0, 0, tau);
        g.strokeStyle = ink;
        g.stroke();
      }
      g.fillStyle = '#ff997b';
      g.fillRect(-40, -10, 40, 20);
      g.fillStyle = ink;
      g.fillRect(0, -10, 40, 20);
    } else {
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(0, 0, Math.pow(1.6, (i + u) % 10) * 2, 0, tau);
        g.strokeStyle = ink;
        g.stroke();
      }
    }
    g.restore();
    optic.classList.add('drawn');
  }

  // μ² Playground (simulated sine signal -> ripple surface)
  const wet = document.createElement('canvas');
  let amp = 12, freq = 1.2, loss = 35, paused = false, phase = 0, pulses = [];
  function splash(c, arr, clock) {
    c.onpointerdown = c.onpointermove = e => {
      if (e.type === 'pointermove' && !e.buttons && e.pointerType === 'mouse') return;
      const t = clock();
      if (!arr.length || t - arr.at(-1)[2] > 0.1) {
        arr.push([e.offsetX / (c.clientWidth || 1), e.offsetY / (c.clientHeight || 1), t]);
      }
      if (arr.length > 7) arr.shift();
    };
  }
  splash($('#pool'), pulses, () => phase);

  function water(c, t) {
    if (!c.clientWidth || !c.clientHeight) return;
    const [g, w, h] = dims(c);
    while (pulses.length && t - pulses[0][2] > 2.8) pulses.shift();
    const W = Math.min(520, Math.max(60, Math.round(w * 1.15)));
    const H = Math.max(40, Math.round((W * h) / w));
    if (wet.width !== W || wet.height !== H) {
      wet.width = W;
      wet.height = H;
    }
    const z = wet.getContext('2d');
    const im = z.createImageData(W, H);
    const d = im.data;
    const f = freq, A = amp / 15, dec = loss / 24;
    const waves = pulses.map(([x, y, start]) => [x * W, y * H, (t - start) * 0.48 * W, 0.6 * (1 - (t - start) / 2.8)]);
    for (let j = 0, o = 0; j < H; j++) {
      for (let i = 0; i < W; i++, o += 4) {
        const x = (i - W * 0.5) / W;
        const y = ((j - H * 0.5) * 1.85) / W;
        const r = Math.sqrt(x * x + y * y) + 0.001;
        const v = (Math.sin(r * f * 52 - t * f * tau) * A) / (1 + dec * r * 4);
        let dx = (x / r) * v;
        let dy = (y / r) * v + 0.055 * Math.sin(j * 0.07 + i * 0.025 + t);
        for (let l = 0; l < waves.length; l++) {
          const p = waves[l], X = i - p[0], Y = (j - p[1]) * 1.4;
          const D = Math.sqrt(X * X + Y * Y) + 0.1;
          const dr = (D - p[2]) / W;
          if (Math.abs(dr) < 0.12) {
            const e = (Math.sin(dr * 130) * p[3]) / (D * (1 + dr * dr * 500));
            dx += X * e;
            dy += Y * e;
          }
        }
        const light = (dx * 0.6 + dy) * 0.72;
        const shine = 155 / (1 + 80 * (light + 0.33) ** 2);
        const base = 100 + 60 * y;
        const m = base + light * 125 + shine - 47 * Math.min(1, dx * dx + dy * dy);
        d[o] = m - 20;
        d[o + 1] = m + 23;
        d[o + 2] = m + 65;
        d[o + 3] = 255;
      }
    }
    z.putImageData(im, 0, 0);
    g.drawImage(wet, 0, 0, w, h);
  }

  const sliders = $$('#lab input');
  const outs = $$('#lab output');
  function params(vals) {
    if (vals) sliders.forEach((e, i) => (e.value = vals[i]));
    [amp, freq, loss] = sliders.map(e => +e.value);
    outs.forEach((e, i) => (e.value = sliders[i].value + [' μN', ' Hz', '%'][i]));
  }
  sliders.forEach(e => (e.oninput = () => params()));
  params();
  $$('#presets button').forEach((e, i) => (e.onclick = () => params([[4, 0.5, 66], [18, 2, 50], [14, 2.8, 10]][i])));
  $('#pause').onclick = () => {
    paused = !paused;
    $('#pause').textContent = paused ? '继续' : '暂停';
  };
  $('#restore').onclick = () => {
    paused = false;
    $('#pause').textContent = '暂停';
    params([12, 1.2, 35]);
    phase = 0;
    pulses = [];
    splash($('#pool'), pulses, () => phase);
  };

  function plot() {
    const c = $('#signal');
    if (!c.clientWidth || !c.clientHeight) return;
    const [g, w, h] = dims(c);
    g.clearRect(0, 0, w, h);
    path(g, [[0, h / 2], [w, h / 2]], '#476178');
    const arr = [];
    for (let x = 0; x < w; x++) {
      arr.push([x, h * (0.5 - (amp / 47) * Math.sin((phase - 4 + (4 * x) / w) * tau * freq))]);
    }
    path(g, arr, '#7bf4dc', 2);
    circle(g, ...arr.at(-1), 4, 'white');
  }

  // MicroVoyager 3D schematic airway navigation
  const branches = [];
  const routes = [];
  let yaw = 0, pitch = 0, mode = 0, target = 0, stage = 0, progress = 0;
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  function limb(start, end, r, prev = [], bend = 0) {
    const line = [];
    const mid = mix(start, end, 0.5);
    mid[0] += bend;
    mid[1] += 6;
    mid[2] += bend * 0.7;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      line.push(mix(mix(start, mid, t), mix(mid, end, t), t));
    }
    branches.push({ line, r });
    return prev.concat(line.slice(prev.length ? 1 : 0));
  }
  const root = limb([0, -137, 0], [0, -48, 5], 12, [], 2);
  function twig(line, ang, r, len, depth, side, phi) {
    const p = line.at(-1);
    const end = [p[0] + side * len * Math.sin(ang), p[1] + len * Math.cos(ang), p[2] + len * Math.sin(phi) * 0.68];
    const next = limb(p, end, r, line, side * len * 0.06);
    if (depth) {
      for (const j of [-1, 1]) {
        twig(next, ang + j * (0.46 + 0.12 * Math.cos(p[0] * 0.17 + depth)), r * 0.67, len * (0.72 + 0.072 * Math.sin(p[1] * 0.15 + j)), depth - 1, side, phi + j * 0.88);
      }
    }
  }
  for (const s of [-1, 1]) {
    const a = limb(root.at(-1), [s < 0 ? -37 : 55, s < 0 ? -5 : -19, s * 12], 9, root, s * 6);
    twig(a, s < 0 ? 1.94 : 2.29, 6, s < 0 ? 49 : 41, 4, s, 1);
    const b = limb(a.at(-1), [s < 0 ? -54 : 68, s < 0 ? 36 : 24, s * 16], 7, a, s * 3);
    twig(b, s < 0 ? 1.5 : 1.19, 4.7, 45, 3, s, -1.4);
    for (const j of [-1, 1]) {
      const c = limb(b.at(-1), [s * (70 + 24 * j), 67, -j * 25], 5, b, s * 5);
      twig(c, 0.2 + j * 0.63, 3.5, 32, 3, s, j * 0.6);
      if (s < 0 || j === 1) routes.push(limb(c.at(-1), [s * (76 + 42 * j), 103, -j * 32], 3.5, c, s * 2));
    }
  }
  [routes[0], routes[1]] = [routes[1], routes[0]];

  const moves = ['开始导航', '暂停导航', '模拟取样', '回收光点', '暂停回收', '再来一次', '继续导航', '继续回收'];
  const states = ['已选目标 · 等待出发', '导航中', '已到达目标', '模拟取样完成', '回收中', '已回到起点', '导航暂停', '回收暂停'];
  function status() {
    $('#move').textContent = moves[stage];
    $('#state').textContent = states[stage];
    $$('#targets button').forEach((b, i) => {
      b.setAttribute('aria-pressed', target === i);
      b.disabled = ![0, 5].includes(stage);
    });
    $$('#modes button').forEach((b, i) => b.setAttribute('aria-pressed', mode === i));
  }
  $('#move').onclick = () => { stage = [1, 6, 3, 4, 7, 0, 1, 4][stage]; status(); };
  $('#reset').onclick = () => { yaw = pitch = mode = progress = target = stage = 0; status(); };
  $$('#targets button').forEach((e, i) => (e.onclick = () => { target = i; stage = 0; status(); }));
  $$('#modes button').forEach((e, i) => (e.onclick = () => { mode = i; status(); }));
  status();

  let drag = null;
  const tree = $('#tree');
  tree.onpointerdown = e => { tree.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; };
  tree.onpointermove = e => {
    if (!drag) return;
    yaw += (e.clientX - drag[0]) * 0.009;
    pitch = Math.max(-1, Math.min(1, pitch + (e.clientY - drag[1]) * 0.008));
    drag = [e.clientX, e.clientY];
  };
  tree.onlostpointercapture = () => (drag = null);

  function anatomy(dt) {
    if (!tree.clientWidth || !tree.clientHeight) return;
    if (stage === 1 || stage === 4) {
      progress += dt * (stage === 1 ? 0.22 : -0.29);
      if (progress >= 1 || progress <= 0) {
        stage = stage === 1 ? 2 : 5;
        progress = stage === 2 ? 1 : 0;
        status();
      }
    }
    const [g, w, h] = dims(tree);
    const scale = Math.min(w / 440, h / 380);
    g.fillStyle = ['#081a28', '#10171f', '#ced9dc'][mode];
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 35) path(g, [[i, 0], [i, h]], '#8199ab16');
    for (let j = 0; j < h; j += 35) path(g, [[0, j], [w, j]], '#8199ab16');
    function project([x, y, z]) {
      const X = x * Math.cos(yaw) - z * Math.sin(yaw);
      const Z = z * Math.cos(yaw) + x * Math.sin(yaw);
      const Y = y * Math.cos(pitch) - Z * Math.sin(pitch);
      const nz = y * Math.sin(pitch) + Z * Math.cos(pitch);
      const s = (scale * 570) / (570 - nz);
      return [w / 2 + X * s, h * 0.49 + Y * s, nz, s];
    }
    const lines = branches.map(b => [b.line.map(project), b.r]).sort((a, b) => a[0][6][2] - b[0][6][2]);
    g.lineCap = g.lineJoin = 'round';
    for (const [ps, r] of lines) {
      const u = ps[6][3] * r;
      if (mode === 2) {
        path(g, ps, '#2e405471', u * 1.7);
        path(g, ps, '#1f2c3f99', u);
        continue;
      }
      g.globalAlpha = Math.min(1, Math.max(0.46, 0.8 + ps[6][2] / 240));
      path(g, ps, mode ? '#dae4ef' : '#8fe8ff', 2 * u);
      path(g, ps, mode ? '#36455b' : '#29607e', 1.77 * u);
      path(g, ps, mode ? '#0c1522' : '#113a56', 1.2 * u);
      if (!mode) path(g, ps.map(([x, y]) => [x - 0.53 * u, y - 0.29 * u]), '#c1fdffb0', 0.21 * u);
    }
    g.globalAlpha = 1;
    const route = routes[target].map(project);
    const t = progress * (route.length - 1);
    const i = Math.floor(t);
    const p = mix(route[i], route[Math.min(i + 1, route.length - 1)], t - i);
    if (mode === 1) {
      g.fillStyle = '#ceeaff16';
      g.fillRect(0, p[1] - 7, w, 14);
      path(g, [[0, p[1]], [w, p[1]]], '#d9fdff88');
    }
    const hue = mode === 2 ? '#c74418' : '#ffbc60';
    g.setLineDash([4, 5]);
    path(g, route, hue, 1.6);
    g.setLineDash([]);
    path(g, route.slice(0, i + 1).concat([p]), mode === 2 ? '#176481' : '#76ffdb', 2.3);
    if (mode === 1) {
      const cx = w - 49, cy = 54;
      circle(g, cx, cy, 40, '#040912');
      circle(g, cx, cy, 36, '#637387');
      circle(g, cx - 14, cy, 15, '#122130');
      circle(g, cx + 14, cy, 15, '#122130');
      const off = progress * (target === 0 ? -21 : target === 1 ? -9 : 21);
      circle(g, cx + off, cy + 7 * Math.sin(progress * 6), 4, '#ffc76b');
      g.fillStyle = '#e4ecff';
      g.font = '11px monospace';
      g.fillText('示意切片', cx - 22, cy + 54);
    }
    const [x, y] = route.at(-1);
    g.strokeStyle = hue;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, y, 11, 0, tau);
    g.stroke();
    circle(g, x, y, 3, hue);
    g.shadowColor = '#00ffd9';
    g.shadowBlur = 16;
    circle(g, p[0], p[1], 6, mode === 2 ? '#0e4eb8' : 'white');
    g.shadowBlur = 0;
    g.fillStyle = mode === 2 ? '#172335' : '#acd7e4';
    g.font = '12px monospace';
    g.fillText(['3D  /  MODEL', 'CT  /  SCHEMATIC', 'DSA  /  SCHEMATIC'][mode], 15, 24);
    g.fillText(Math.round(progress * 100) + '% ROUTE', 15, h - 14);
  }

  // Resize observer so canvases never stay blank or 0x0
  const ro = new ResizeObserver(() => {
    if (fit(optic)) preview();
    if (active === 'voy' && fit(tree)) anatomy(0);
    if (active === 'lab') {
      if (fit($('#signal'))) plot();
      if (fit($('#pool'))) water($('#pool'), phase);
    }
  });
  ro.observe(optic);
  window.addEventListener('resize', () => {
    if (fit(optic)) preview();
  });

  // Initialize synchronously to prevent any first-paint black frame
  applyLang();
  fit(optic);
  preview();

  let prev = 0;
  function animate(t) {
    requestAnimationFrame(animate);
    if (t - prev < 40) return;
    const dt = Math.min(0.12, (t - prev) / 1000);
    prev = t;
    if (active === 'voy') {
      anatomy(dt);
    } else if (active === 'lab') {
      if (!paused) phase += dt;
      plot();
      water($('#pool'), phase);
    } else if (!active && !film.open) {
      if (!reduce) tm += dt;
      preview();
    }
  }
  requestAnimationFrame(animate);
})();
