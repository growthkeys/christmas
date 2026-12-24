// The Growth Keys Christmas card. Settings and link variables: see config.js.
// Snowy branches, the valley at dusk, a note, then the room by the fire.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const phone = () => innerWidth < 760;
  const IW = 1536, IH = 864;
  const PARTY = ['#cfff2e', '#d2eb00', '#f6f1e6', '#ffffff'];

  // ----------------------------------------------- who the card is for
  const CARD = window.CARD || {};
  const params = new URLSearchParams(location.search);
  // Ignore blanks and merge tags the sender's email tool failed to fill in.
  const clean = (v, max) => {
    const t = String(v || '').replace(/\s+/g, ' ').trim();
    return !t || /[{}\[\]<>|]|%%/.test(t) || /^(null|undefined|n\/a)$/i.test(t) ? '' : t.slice(0, max).trim();
  };
  const name = clean(params.get('name'), 40) || clean(CARD.name, 40);
  // Email tools drop the business name in as it is, so an "&" in it must not cut it short.
  const businessInLink = () => {
    const raw = (location.search.match(/[?&]business=(.*)$/) || [])[1];
    if (!raw) return '';
    const own = raw.replace(/&amp;/gi, '&').split(/&(?=[\w.-]+=)/)[0].replace(/\+/g, ' ');
    try { return decodeURIComponent(own).replace(/&amp;/gi, '&'); } catch { return params.get('business'); }
  };
  const business = clean(businessInLink(), 70) || clean(CARD.business, 70);

  const title = $('loader-title');
  title.textContent = business || name || 'You';
  title.classList.toggle('is-long', title.textContent.length > 20);
  // Show the client's logo on the cover. If it fails to load, the name stays.
  const logo = (CARD.logos || {})[business.toLowerCase()];
  if (logo) {
    const img = $('loader-logo');
    img.classList.toggle('on-plate', !!logo.plate);
    img.classList.toggle('with-name', !!logo.showName);
    img.classList.toggle('is-tall', !!logo.tall);
    img.onload = () => { img.hidden = false; if (!logo.showName) title.classList.add('sr-only'); };
    img.src = logo.file;
  }
  if (business && name) { $('loader-attn').textContent = `Attention: ${name}`; $('loader-attn').hidden = false; }
  $('hero-for').textContent = name && business ? `to ${name} and everyone at ${business}`
    : business ? `to everyone at ${business}`
    : name ? `to you and your whole team, ${name}` : 'to you and your whole team';
  $('note-dear').textContent = name ? `${name},` : 'Hey there,';
  $('footer-name').textContent = name ? `, ${name}` : '';
  if (business) document.querySelectorAll('[data-var="business"]').forEach((el) => { el.textContent = business; });
  document.querySelector('.big').classList.toggle('is-long', business.length > 30);
  if (business.endsWith('.')) $('stop').remove();   // no double full stop after "Co."
  if (CARD.signedBy) $('signed-by').textContent = CARD.signedBy;
  if (CARD.nextYear) $('next-year').textContent = CARD.nextYear;
  const ownThanks = (CARD.thanks || {})[business.toLowerCase()];
  if (ownThanks) $('note-thanks').firstChild.textContent = `${ownThanks} `;
  const ownCompany = (p) => p.company && p.company.toLowerCase() === business.toLowerCase();
  const onlyThese = (CARD.teamFor || {})[business.toLowerCase()];
  (CARD.team || []).filter((p) => (onlyThese ? onlyThese.includes(p.name) : !ownCompany(p))).forEach((p) => {
    const li = document.createElement('li'), who = document.createElement('strong');
    const initials = () => {
      const f = document.createElement('span'); f.className = 'face'; f.setAttribute('aria-hidden', 'true');
      f.textContent = p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
      return f;
    };
    let face;
    if (p.photo) {
      face = new Image(120, 120); face.className = 'face'; face.alt = '';
      face.onerror = () => face.replaceWith(initials());
      face.src = p.photo;
    } else face = initials();
    who.textContent = p.name;
    li.append(face, who);
    if (p.company) {
      const co = document.createElement('span'); co.className = 'company'; co.textContent = p.company;
      li.append(co);
    }
    li.append(p.role || '');
    $('team').append(li);
    $('team').hidden = false;
  });
  if (name || business) document.title = `Merry Christmas, ${name || business}`;

  // ---------------------------------------------------- words that fill in
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  const splitWords = (el) => {
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) splitWords(node);
    });
  };
  reveals.forEach((el) => { splitWords(el); el._words = [...el.querySelectorAll('.w')]; el._on = 0; });
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-fade]').forEach((el) => io.observe(el));

  // ============================================================ the stage
  const shots = {};
  document.querySelectorAll('.shot').forEach((el) => { shots[el.dataset.shot] = { el, frame: el.querySelector('.frame'), op: -1, tf: '' }; });
  let W = innerWidth, H = innerHeight;

  // where the camera looks: zoom z around a focal point (fx, fy) of the image
  const placement = (z, fx, fy, fitW) => {
    let s = Math.max(W / IW, H / IH);
    if (fitW && W / H < 1.3) s = Math.min(s, W / fitW);
    const S = s * z;
    let tx = W * 0.5 - fx * IW * S, ty = H * 0.5 - fy * IH * S;
    if (IW * S >= W) tx = clamp(tx, W - IW * S, 0); else tx = (W - IW * S) / 2;
    if (IH * S >= H) ty = clamp(ty, H - IH * S, 0); else ty = (H - IH * S) / 2;
    return { S, tx, ty, base: s };
  };
  const apply = (sh, op, p, blur) => {
    if (Math.abs(op - sh.op) > 0.002) { sh.el.style.opacity = op.toFixed(3); sh.op = op; }
    sh.el.style.visibility = op < 0.003 ? 'hidden' : 'visible';
    if (op < 0.003) return;
    const tf = `translate3d(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px, 0) scale(${p.S.toFixed(5)})`;
    if (tf !== sh.tf) { sh.frame.style.transform = tf; sh.tf = tf; }
    const f = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    if (f !== sh.blur) { sh.frame.style.filter = f; sh.blur = f; }
  };

  let A = {}, maxScroll = 1;
  const measure = () => {
    W = innerWidth; H = innerHeight;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - H);
    const top = (id) => $(id).offsetTop, h = (id) => $(id).offsetHeight;
    A = { heroText: $('hero-inner').firstElementChild.offsetTop, heroEnd: top('hero') + h('hero') - H, note: top('note'), promise: top('promise'), promiseH: h('promise') };
    santaKeys = null;
    sizeFx();
  };
  // ============================================================ snow & sparkle
  const fx = $('fx');
  const g2 = fx.getContext('2d');
  let DPR = 1, flakes = [], sparks = [], snowOn = true, snowAmt = 1;
  const bokeh = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  })();
  const sizeFx = () => {
    DPR = Math.min(phone() ? 1.5 : 1.25, devicePixelRatio || 1);
    fx.width = Math.round(W * DPR); fx.height = Math.round(H * DPR);
    g2.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = reduce ? 0 : (phone() ? 90 : 190);
    if (flakes.length !== n) flakes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: Math.pow(Math.random(), 1.6), p: Math.random() * 6.28 }));
  };
  const sparkle = (x, y, n, spread = 40) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) sparks.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * spread, vy: (Math.random() - 0.5) * spread, life: 0.7 + Math.random() * 0.6, r: 1.2 + Math.random() * 2, c: PARTY[Math.floor(Math.random() * PARTY.length)] });
  };
  const drawFx = (dt, t) => {
    g2.clearRect(0, 0, W, H);
    snowAmt = lerp(snowAmt, snowOn ? 1 : 0, 1 - Math.exp(-dt * 3));
    if (snowAmt > 0.01) {
      const wind = Math.sin(t * 0.25) * 18;
      flakes.forEach((f) => {
        const depth = 0.25 + f.z * 0.95;
        f.y += (dt * (28 + 70 * depth) - scrollVel * dt * 0.22 * depth) / H;
        f.x += (dt * (wind * depth + Math.sin(t * 0.9 + f.p) * 14 * depth)) / W;
        if (f.y > 1.05) { f.y -= 1.1; f.x = Math.random(); } else if (f.y < -0.05) { f.y += 1.1; f.x = Math.random(); }
        if (f.x > 1.05) f.x -= 1.1; else if (f.x < -0.05) f.x += 1.1;
        const x = f.x * W, y = f.y * H;
        if (f.z > 0.93) {                       // big soft flakes right by the camera
          const s = 22 + (f.z - 0.93) * 500;
          g2.globalAlpha = 0.28 * snowAmt; g2.drawImage(bokeh, x - s / 2, y - s / 2, s, s);
        } else {
          const r = 0.6 + depth * 2.1;
          g2.globalAlpha = (0.35 + depth * 0.55) * snowAmt;
          const stretch = clamp(Math.abs(scrollVel) * 0.012 * depth, 0, 14);
          if (stretch > 1.5) { g2.strokeStyle = '#fff'; g2.lineWidth = r * 1.4; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x, y + Math.sign(scrollVel) * stretch); g2.stroke(); }
          else { g2.drawImage(bokeh, x - r * 2, y - r * 2, r * 4, r * 4); }
        }
      });
    }
    g2.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 26 * dt; s.vx *= 0.985;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const r = s.r * Math.min(1, s.life * 1.5);
      g2.globalAlpha = Math.min(1, s.life * 1.4); g2.fillStyle = s.c;
      g2.beginPath(); g2.moveTo(s.x, s.y - r * 2.4); g2.quadraticCurveTo(s.x, s.y, s.x + r * 2.4, s.y); g2.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 2.4); g2.quadraticCurveTo(s.x, s.y, s.x - r * 2.4, s.y); g2.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 2.4); g2.fill();
    }
    g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1;
  };

  // ============================================================ Santa
  const float = $('santa-float'), turn = float.querySelector('.santa-turn'), says = $('santa-says');
  const fl = { x: -600, y: 0, s: 1, o: 0, tilt: 0, face: 1, want: 1, vx: 0, vy: 0, vs: 0, vt: 0, vf: 0 };
  const gd = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0 };
  let vxF = 0, vyF = 0, FW = 0;
  const floatW = () => FW || (FW = float.offsetWidth || 300);
  const spring = (x, v, to, T, dt) => {
    const w = 2 / T, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
    const c = x - to, tt = (v + w * c) * dt;
    return [to + (c + tt) * e, (v - w * tt) * e];
  };
  let santaKeys = null;
  const pose = (cx, cy, s, o = 1, say) => ({ cx, cy, s, o, say });
  // centred over the headline, sized to fit between the top bar and the first line
  const heroPose = () => {
    const gap = H < 480 ? 12 : phone() ? 60 : 28, full = floatW() * 0.444;
    const s = clamp((A.heroText - gap - 70) / full, 0.3, phone() ? 1.15 : 1);
    return pose(0.5, (A.heroText - gap - full * s / 2) / H, s);
  };
  const buildSantaKeys = () => {
    const p = phone();
    const thanks = business ? `Thank you, ${business}!` : 'Thank you!';
    return [
      [0, heroPose()],
      [A.heroEnd * 0.85, p ? pose(0.5, 0.1, 0.6) : pose(0.68, 0.14, 0.55)],
      [A.note + H * 0.3, p ? pose(0.5, 0.08, 0.6, 0) : pose(0.8, 0.3, 0.6, 1, thanks)],
      [A.promise - H * 0.1, p ? pose(0.5, 0.1, 0.5, 0) : pose(0.78, 0.2, 0.4)],
      [maxScroll, p ? pose(0.5, 0.16, 0.6, 1, 'Merry Christmas!') : pose(0.8, 0.24, 0.42, 1, 'Merry Christmas!')],
    ];
  };
  const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const santaTarget = (y) => {
    if (!santaKeys) santaKeys = buildSantaKeys();
    const K = santaKeys;
    let i = 0;
    while (i < K.length - 2 && y >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1];
    const t = clamp((y - a[0]) / Math.max(1, b[0] - a[0]), 0, 1);
    const p0 = K[Math.max(0, i - 1)][1], p3 = K[Math.min(K.length - 1, i + 2)][1];
    const v = (k) => cr(p0[k], a[1][k], b[1][k], p3[k], t);
    const s = clamp(v('s'), 0.2, 1.2), w = floatW() * s;
    let near = null;
    K.forEach((k) => { if (k[1].say && Math.abs(y - k[0]) < H * 0.3) near = k; });
    return { x: v('cx') * W - w / 2, y: v('cy') * H - w * 0.22, s, o: clamp(v('o') * 1.5 - 0.5, 0, 1), near };
  };
  let santaMode = 'wait', introT0 = 0, lastSaid = null, restFor = 0, sayTimer = 0;
  const say = (text, ms = 2800, side = false) => {
    clearTimeout(sayTimer);
    says.classList.toggle('is-side', side);
    says.textContent = text; says.classList.add('is-on');
    sayTimer = setTimeout(() => says.classList.remove('is-on'), ms);
  };
  const introPos = (k) => {
    const end = santaTarget(smoothY);
    const p0 = { x: -floatW() * 1.3, y: H * 0.75 }, p1 = { x: W * 0.2, y: H * 0.85 }, p2 = { x: W * 0.45, y: -H * 0.05 }, p3 = { x: end.x, y: end.y };
    const u = 1 - k;
    return { x: u * u * u * p0.x + 3 * u * u * k * p1.x + 3 * u * k * k * p2.x + k * k * k * p3.x, y: u * u * u * p0.y + 3 * u * u * k * p1.y + 3 * u * k * k * p2.y + k * k * k * p3.y, s: lerp(1.3, end.s, k) };
  };
  const moveSanta = (now, dt) => {
    if (santaMode === 'wait') return;
    if (santaMode === 'intro') {
      const k = clamp((now - introT0) / 4200, 0, 1);
      const e = k * k * k * (k * (k * 6 - 15) + 10);
      const p = introPos(e), px = fl.x, py = fl.y;
      fl.x = p.x; fl.y = p.y; fl.s = p.s; fl.o = Math.min(1, k * 5);
      fl.vx = (fl.x - px) / Math.max(dt, 0.001); fl.vy = (fl.y - py) / Math.max(dt, 0.001);
      if (k > 0.72 && !lastSaid) { lastSaid = 'intro'; say(name ? `Ho ho ho, ${name}!` : 'Ho ho ho!', 3200, !phone() || H < 480); }
      if (k >= 1) { santaMode = 'scroll'; Object.assign(gd, { x: fl.x, y: fl.y, s: fl.s, vx: 0, vy: 0, vs: 0 }); }
    } else {
      const tgt = santaTarget(smoothY);
      [gd.x, gd.vx] = spring(gd.x, gd.vx, tgt.x, 0.5, dt);
      [gd.y, gd.vy] = spring(gd.y, gd.vy, tgt.y, 0.5, dt);
      [gd.s, gd.vs] = spring(gd.s, gd.vs, tgt.s, 0.6, dt);
      [fl.x, fl.vx] = spring(fl.x, fl.vx, gd.x, 0.42, dt);
      [fl.y, fl.vy] = spring(fl.y, fl.vy, gd.y, 0.42, dt);
      [fl.s, fl.vs] = spring(fl.s, fl.vs, gd.s, 0.5, dt);
      fl.o = lerp(fl.o, tgt.o, 1 - Math.exp(-dt * 4));
      const resting = Math.abs(scrollVel) < 30;
      if (tgt.near && tgt.near !== lastSaid && resting) { restFor += dt; if (restFor > 0.6) { lastSaid = tgt.near; say(tgt.near[1].say); } }
      else restFor = 0;
    }
    const lp = 1 - Math.exp(-dt * 2.5);
    vxF = lerp(vxF, fl.vx, lp); vyF = lerp(vyF, fl.vy, lp);
    if (vxF > 170) fl.want = 1; else if (vxF < -170) fl.want = -1;
    [fl.face, fl.vf] = spring(fl.face, fl.vf, fl.want, 0.7, dt);
    const f = clamp(fl.face, -1, 1), sign = f >= 0 ? 1 : -1;
    const bank = clamp(vyF * 0.012, -8, 8) * sign + clamp(Math.abs(vxF) * 0.0025, 0, 4) * sign;
    [fl.tilt, fl.vt] = spring(fl.tilt, fl.vt, bank, 0.6, dt);
    const t = now / 1000, amp = reduce ? 0 : fl.s;
    const ix = (Math.sin(t * 0.55) * 12 + Math.sin(t * 0.23 + 1) * 8) * amp;
    const iy = (Math.sin(t * 0.83) * 9 + Math.sin(t * 0.31 + 2) * 6) * amp;
    const ir = Math.sin(t * 0.7 + 0.5) * 1.4;
    const turnK = Math.sin(Math.PI / 2 * (1 - Math.abs(f)));
    float.style.opacity = fl.o.toFixed(3);
    says.style.setProperty('--k', (1 / Math.max(0.2, fl.s)).toFixed(3));
    // the browser scales around the middle, but x and y mean the top left corner
    const off = (fl.s - 1) * floatW() / 2;
    float.style.transform = `translate3d(${(fl.x + ix + off).toFixed(2)}px, ${(fl.y + iy + turnK * 10 + off * 0.444).toFixed(2)}px, 0) rotate(${(fl.tilt + ir).toFixed(3)}deg) scale(${fl.s.toFixed(4)})`;
    turn.style.transform = `perspective(1100px) rotateY(${((1 - f) * 90).toFixed(2)}deg)`;
    const speed = Math.hypot(fl.vx, fl.vy);
    if (speed > 40 && fl.o > 0.3 && !reduce) {
      const w = floatW() * fl.s;
      sparkle(fl.x + ix + w * (f > 0 ? 0.04 : 0.96), fl.y + iy + w * 0.36, Math.min(3, Math.ceil(speed / 260)), 40);
    }
  };

  // ============================================================ music box
  // "We Wish You a Merry Christmas" (traditional), played on a little music box
  let actx = null, master = null, musicOn = false, musicTimer = 0, nextAt = 0, noteIdx = 0;
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const D4 = 62, E4 = 64, F4s = 66, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, G3 = 55, C4 = 60, D3 = 50, B3 = 59;
  const TUNE = [
    [D4, 1], [G4, 1], [G4, 0.5], [A4, 0.5], [G4, 0.5], [F4s, 0.5], [E4, 1], [E4, 1], [E4, 1],
    [A4, 1], [A4, 0.5], [B4, 0.5], [A4, 0.5], [G4, 0.5], [F4s, 1], [D4, 1], [D4, 1],
    [B4, 1], [B4, 0.5], [C5, 0.5], [B4, 0.5], [A4, 0.5], [G4, 1], [E4, 1], [D4, 0.5], [D4, 0.5],
    [E4, 1], [A4, 1], [F4s, 1], [G4, 2], [0, 1],
    [D4, 1], [G4, 1], [G4, 1], [G4, 1], [F4s, 2], [F4s, 1], [G4, 1], [F4s, 1], [E4, 1], [D4, 2],
    [A4, 1], [B4, 1], [A4, 1], [G4, 1], [D5, 1], [D4, 1], [D4, 0.5], [D4, 0.5], [E4, 1], [A4, 1], [F4s, 1], [G4, 2], [0, 3],
  ];
  const BASS = [G3, C4, B3, D3, G3, C4, D3, G3];
  const ensureAudio = () => {
    if (actx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
    master = actx.createGain(); master.gain.value = 0;
    const echo = actx.createDelay(); echo.delayTime.value = 0.32;
    const fb = actx.createGain(); fb.gain.value = 0.28;
    const wet = actx.createGain(); wet.gain.value = 0.35;
    master.connect(actx.destination); master.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(actx.destination);
  };
  const bell = (freq, at, vol = 0.18, len = 1.6) => {
    [[1, 1], [2.01, 0.35], [3.98, 0.12]].forEach(([m, a]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * a, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + len / m);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.05);
    });
  };
  const BEAT = 0.42;
  let bar = 0, beatInBar = 0;
  const schedule = () => {
    if (!musicOn) return;
    while (nextAt < actx.currentTime + 0.6) {
      const [n, d] = TUNE[noteIdx];
      if (n) bell(N(n + 12), nextAt, 0.16);
      if (beatInBar === 0) bell(N(BASS[bar % BASS.length]), nextAt, 0.07, 2.4);
      beatInBar += d; while (beatInBar >= 3) { beatInBar -= 3; bar++; }
      nextAt += d * BEAT;
      noteIdx = (noteIdx + 1) % TUNE.length;
    }
    musicTimer = setTimeout(schedule, 150);
  };
  const setMusic = (on) => {
    ensureAudio();
    if (!actx) return;
    musicOn = on;
    const tog = $('tog-music');
    tog.classList.toggle('is-on', on); tog.setAttribute('aria-pressed', String(on));
    if (on) {
      actx.resume();
      master.gain.cancelScheduledValues(actx.currentTime); master.gain.setTargetAtTime(0.9, actx.currentTime, 0.4);
      nextAt = actx.currentTime + 0.15; clearTimeout(musicTimer); schedule();
    } else {
      master.gain.setTargetAtTime(0, actx.currentTime, 0.2); clearTimeout(musicTimer);
    }
  };
  $('tog-music').addEventListener('click', () => setMusic(!musicOn));
  $('tog-snow').addEventListener('click', (e) => {
    snowOn = !snowOn;
    e.currentTarget.classList.toggle('is-on', snowOn); e.currentTarget.setAttribute('aria-pressed', String(snowOn));
  });

  // ============================================================ the entrance
  const loader = $('loader');
  const keyFill = $('key-fill');

  // Christmas lights across the top of the lock, drawn to fit the screen. They come on left to right.
  const hangLights = () => {
    const w = innerWidth, h = innerHeight, small = phone() || h < 480;
    const COLORS = ['#cfff2e', '#ff4b3e', '#ffc145', '#4fb4ff', '#f6f1e6'];
    const strand = (swags, top, sag, size, gap, first) => {
      let wires = '', bulbs = '', n = first;
      const span = w / swags;
      for (let i = -1; i <= swags; i++) {
        const x0 = (i + (first ? .5 : 0)) * span, count = Math.max(3, Math.round(span / gap));
        wires += `<path class="wire" d="M${x0},${top}Q${x0 + span / 2},${top + sag * 2} ${x0 + span},${top}"/>`;
        for (let j = 0; j < count; j++) {
          const t = (j + .5) / count, x = x0 + span * t, y = top + sag * 4 * t * (1 - t);
          if (x < -20 || x > w + 20) continue;
          const color = COLORS[n % COLORS.length], on = .2 + x / w * .9;
          const tilt = Math.atan2(sag * 4 * (1 - 2 * t), span) * 28 + Math.sin(n * 2.4) * 9;
          bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${size})">`
            + `<path d="M-6 8C-12 18-6 29 0 33C6 29 12 18 6 8Z" fill="${color}" opacity=".3"/>`
            + `<g class="lit" style="animation-delay:${on.toFixed(2)}s,${(on + .4 + (n * 1.7) % 3.4).toFixed(2)}s">`
            + `<circle cy="20" r="44" fill="url(#glow${n % COLORS.length})"/><path d="M-6 8C-12 18-6 29 0 33C6 29 12 18 6 8Z" fill="${color}"/>`
            + `<path d="M-3 13C-5 18-4 22-3 24" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".75"/></g>`
            + '<rect x="-6" y="-2" width="12" height="11" rx="2" fill="#0d130c"/></g>';
          n++;
        }
      }
      return wires + bulbs;
    };
    const glows = COLORS.map((c, i) => `<radialGradient id="glow${i}"><stop stop-color="${c}" stop-opacity=".55"/><stop offset=".45" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
    const swags = Math.max(2, Math.round(w / 340));
    $('lights').innerHTML = `<defs>${glows}</defs>`
      + (h < 480 ? '' : strand(swags, -6, small ? 62 : 104, small ? .6 : .8, small ? 40 : 56, 2))
      + strand(swags, -4, h < 480 ? 16 : small ? 30 : 48, small ? .75 : 1.05, small ? 44 : 62, 0);
  };
  hangLights();
  const assets = ['branch', 'forest', 'room'].map((n) => `scenes/${n}.webp`).concat('santa-sleigh.webp');
  let loaded = 0;
  const minShow = new Promise((r) => setTimeout(r, reduce ? 0 : 1400));
  const loads = assets.map((src) => new Promise((res) => {
    const im = new Image();
    im.onload = im.onerror = () => { loaded++; keyFill.style.transform = `translateY(${100 - loaded / assets.length * 100}%)`; res(); };
    im.src = src;
  }));
  // never leave a client stuck on the lock if a font or picture hangs
  const patience = new Promise((r) => setTimeout(r, 9000));
  Promise.race([Promise.all([...loads, minShow, document.fonts ? document.fonts.ready : 0]), patience]).then(() => {
    keyFill.style.transform = 'none';
    $('loader-actions').classList.add('is-ready');
    $('loader-status').textContent = 'Your card is ready';
    $('enter-music').focus({ preventScroll: true });
  });

  // The keyhole becomes a hole in the page, and the camera goes through it.
  const HOLE = new Path2D(document.querySelector('#kh path').getAttribute('d'));
  const openLock = (done) => {
    const iris = $('iris'), c = iris.getContext('2d');
    const box = $('loader-key').getBoundingClientRect();
    const w = innerWidth, h = innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1);
    iris.width = w * dpr; iris.height = h * dpr;
    const s0 = box.height / 442.31, R = 88.79;
    const cx = box.left + R * s0, cy = box.top + R * s0;
    const s1 = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) / R * 1.05;
    // the same glow as .loader in card.css, so nothing jumps when the canvas takes over
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, '#3f524e'); glow.addColorStop(.55, '#293726'); glow.addColorStop(1, '#0d130c');
    const rx = w * .5 * Math.SQRT2, ry = h * .6 * Math.SQRT2;
    const draw = (s) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = glow;
      c.save(); c.translate(w / 2, h * .4); c.scale(rx, ry); c.fillRect(-1, -1, 2, 2); c.restore();
      c.globalCompositeOperation = 'destination-out';
      c.translate(cx, cy); c.scale(s, s); c.translate(-R, -R); c.fill(HOLE);
    };
    draw(s0);
    loader.classList.add('is-opening');
    let t0 = 0, over = false;
    const finish = () => { if (over) return; over = true; loader.classList.add('is-gone'); done(); };
    const step = (now) => {
      if (over) return;
      t0 = t0 || now;
      const k = clamp((now - t0 - 450) / 1500, 0, 1);
      draw(s0 * Math.pow(s1 / s0, k * k * (3 - 2 * k)));
      if (k < 1) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
    setTimeout(finish, 3500);
  };
  let entered = false;
  const enter = (music) => {
    if (entered) return;
    entered = true;
    if (music) setMusic(true);
    $('card').inert = false;
    document.body.classList.remove('is-locked');
    measure();
    if (reduce) { loader.classList.add('is-gone'); santaMode = 'scroll'; Object.assign(fl, santaTarget(0), { o: 1 }); Object.assign(gd, { x: fl.x, y: fl.y, s: fl.s }); return; }
    openLock(() => { introT0 = performance.now(); santaMode = 'intro'; });
  };
  $('enter-music').addEventListener('click', () => enter(true));
  $('enter-quiet').addEventListener('click', () => enter(false));

  // ============================================================ the camera
  const heroInner = $('hero-inner');
  const ease = (k) => k * k * (3 - 2 * k);
  const updateStage = (Y, dt) => {
    // 1. the branches: the camera pushes through the gap
    const k0 = clamp(Y / Math.max(1, A.heroEnd), 0, 1);
    apply(shots.branch, 1 - sstep(0.5, 0.95, k0), placement(1 + 1.7 * k0 * k0, 0.5, 0.5), sstep(0.35, 1, k0) * 12);
    heroInner.style.opacity = (1 - sstep(0.05, 0.45, k0)).toFixed(3);
    heroInner.style.transform = `scale(${(1 + k0 * 0.9).toFixed(4)})`;
    heroInner.style.filter = k0 > 0.05 ? `blur(${(sstep(0.05, 0.45, k0) * 8).toFixed(1)}px)` : 'none';

    // 2. over the valley at dusk
    const fIn = sstep(A.heroEnd * 0.5, A.heroEnd * 0.98, Y);
    const fLife = clamp((Y - A.heroEnd * 0.5) / Math.max(1, A.promise - A.heroEnd * 0.5), 0, 1);
    const fOut = sstep(A.promise - H * 0.9, A.promise + A.promiseH * 0.2, Y);
    apply(shots.forest, fIn * (1 - sstep(0.35, 1, fOut)), placement(lerp(1.25, 1, ease(fIn)) * (1 + 0.16 * fLife) * (1 + 1.2 * fOut * fOut), 0.6, 0.74), (1 - fIn) * 8 + fOut * 10);

    // 3. inside by the fire
    const rIn = sstep(A.promise - H * 0.9, A.promise + A.promiseH * 0.2, Y);
    const rLife = clamp((Y - A.promise) / Math.max(1, maxScroll - A.promise), 0, 1);
    apply(shots.room, rIn, placement(lerp(1.35, 1.04, ease(rIn)) * (1 - 0.04 * rLife), 0.62, 0.45), (1 - rIn) * 10);
  };
  const brand = $('brand'), panels = [...document.querySelectorAll('.note-card, .promise-panel')];
  const toggles = $('toggles'), under = (el) => {
    const n = el.getBoundingClientRect(), b = toggles.getBoundingClientRect(), mid = b.top + b.height / 2;
    return n.top < mid && n.bottom > mid && n.right > b.left;
  };
  const updateText = () => {
    toggles.classList.toggle('on-cream', under(panels[0]));
    toggles.classList.toggle('on-dark', under(panels[1]));
    // step aside while a card scrolls beneath the logo
    brand.classList.toggle('is-covered', panels.some((el) => { const r = el.getBoundingClientRect(); return r.top < 80 && r.bottom > 10; }));
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > H + 50) return;
      const p = clamp((H * 0.88 - r.top) / (H * 0.55), 0, 1);
      const on = Math.round(p * el._words.length);
      if (on !== el._on) { el._words.forEach((w, i) => w.classList.toggle('is-on', i < on)); el._on = on; }
    });
  };

  // =================================================================== loop
  let smoothY = scrollY, lastSmooth = smoothY, scrollVel = 0, last = 0;
  const fill = $('progress-fill');
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const sy = scrollY;
    smoothY = reduce ? sy : lerp(smoothY, sy, 1 - Math.exp(-dt * 6));
    if (Math.abs(smoothY - sy) < 0.05) smoothY = sy;
    scrollVel = lerp(scrollVel, (smoothY - lastSmooth) / Math.max(dt, 0.001), 0.25);
    lastSmooth = smoothY;
    updateStage(smoothY, dt);
    moveSanta(now, dt);
    drawFx(dt, now / 1000);
    updateText();
    fill.style.transform = `scaleX(${clamp(smoothY / maxScroll, 0, 1).toFixed(4)})`;
    requestAnimationFrame(frame);
  };
  let hungAt = innerWidth;
  addEventListener('resize', () => { FW = 0; measure(); if (!entered && innerWidth !== hungAt) { hungAt = innerWidth; hangLights(); } });
  addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
  requestAnimationFrame(frame);
})();
