// ===== こどものほしぞら探検ゲーム - メインロジック =====
import { PLANETS, STARS, CONSTELLATIONS, STAR_TYPES, generateQuiz } from './data.js';

// ===== 状態管理 =====
const state = {
  currentScreen: 'home',
  currentTab: 'planets',
  quizItems: [], quizIndex: 0, quizScore: 0, quizTotal: 8,
  currentConstellation: null,
  completedConstellations: new Set(JSON.parse(localStorage.getItem('completedConstellations') || '[]')),
  discoveredItems: new Set(JSON.parse(localStorage.getItem('discoveredItems') || '[]')),
  drawnLines: []
};

// 太陽系アニメーション状態
const solar = {
  time: 0,          // 経過時間（年）
  speed: 5,         // 倍速
  paused: false,
  animFrame: null,
  selectedPlanet: null,
  planetPositions: {}, // id → {x, y, angle}
  canvas: null,
  ctx: null,
  zoom: 1.0,
  panX: 0, panY: 0,
  isDragging: false,
  lastPointer: null
};

// 惑星の視覚的軌道サイズ（canvas の min(W,H)/2 の割合）
const ORBIT_FRACTION = {
  mercury: 0.10, venus: 0.17, earth: 0.25, mars: 0.34,
  jupiter: 0.46, saturn: 0.58, uranus: 0.71, neptune: 0.85
};

// ===== DOM 要素 =====
const screens = {
  home: document.getElementById('home-screen'),
  explore: document.getElementById('explore-screen'),
  solar: document.getElementById('solar-screen'),
  quiz: document.getElementById('quiz-screen'),
  constellation: document.getElementById('constellation-screen')
};

// ===== ナビゲーション =====
function showScreen(name) {
  if (name !== 'solar') stopSolarAnimation();
  Object.values(screens).forEach(s => s.classList.remove('active'));
  if (screens[name]) { screens[name].classList.add('active'); state.currentScreen = name; }
  if (name === 'solar') { requestAnimationFrame(() => initSolarCanvas()); }
}

// ===== エフェクト =====
function createRipple(x, y) {
  const el = document.createElement('div');
  el.className = 'ripple';
  el.style.left = x + 'px'; el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 650);
}
document.addEventListener('click', e => createRipple(e.clientX, e.clientY));

function launchFireworks(count = 20) {
  const container = document.createElement('div');
  container.className = 'firework-container';
  document.body.appendChild(container);
  const colors = ['#FFD700','#FF69B4','#00BFFF','#7CFC00','#FF6347','#DA70D6','#40E0D0'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'firework-particle';
    const size = Math.random() * 12 + 6;
    const angle = (Math.PI * 2 * i) / count;
    const dist = Math.random() * 150 + 80;
    p.style.cssText = `width:${size}px;height:${size}px;background:${colors[Math.floor(Math.random()*colors.length)]};left:${38+Math.random()*24}%;top:${18+Math.random()*28}%;--dx:${Math.cos(angle)*dist}px;--dy:${Math.sin(angle)*dist}px;animation-delay:${Math.random()*0.3}s;`;
    container.appendChild(p);
  }
  setTimeout(() => container.remove(), 1200);
}

function showBadge(msg) {
  const el = document.createElement('div');
  el.className = 'badge-popup';
  el.textContent = '🏅 ' + msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 600); }, 2500);
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP'; u.rate = 0.85; u.pitch = 1.1;
  window.speechSynthesis.speak(u);
}

function save() {
  localStorage.setItem('discoveredItems', JSON.stringify([...state.discoveredItems]));
  localStorage.setItem('completedConstellations', JSON.stringify([...state.completedConstellations]));
}

// ====================================
// 探索モード
// ====================================
function initExploreMode() {
  showScreen('explore');
  renderTab(state.currentTab);
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentTab = btn.dataset.tab;
      renderTab(state.currentTab);
    });
  });
}

function renderTab(tab) {
  const grid = document.getElementById('explore-grid');
  grid.innerHTML = '';
  const items = tab === 'planets' ? PLANETS : STARS;
  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'explore-card';
    card.style.setProperty('--sibling-index', index + 1);
    if (item.bgColor) {
      card.style.background = `linear-gradient(160deg,${item.bgColor}30,hsla(245,55%,15%,.8))`;
      card.style.borderColor = `${item.bgColor}60`;
    }
    card.innerHTML = `
      <div class="card-emoji" style="filter:drop-shadow(0 0 10px ${item.bgColor||'#7c5cbf'})">${item.emoji}</div>
      <div class="card-name">${item.name}</div>
      <div class="card-name-en">${item.nameEn}</div>
      ${state.discoveredItems.has(item.id) ? '<div style="font-size:.7rem;color:var(--star-gold)">✨ はっけん済み</div>' : ''}
    `;
    card.addEventListener('click', () => openItemModal(item));
    grid.appendChild(card);
  });
  if (!CSS.supports('animation-delay: calc(sibling-index() * .07s)')) {
    grid.querySelectorAll('.explore-card').forEach((el, i) => el.style.setProperty('--sibling-index', i + 1));
  }
}

function openItemModal(item) {
  document.getElementById('modal-emoji').textContent = item.emoji;
  document.getElementById('modal-name').textContent = item.name;
  document.getElementById('modal-name-en').textContent = item.nameEn;
  document.getElementById('modal-desc').textContent = item.description;
  document.getElementById('modal-fact-text').textContent = item.fact;
  document.getElementById('modal-fun-fact').textContent = item.funFact;
  document.getElementById('modal-overlay').classList.add('open');
  if (!state.discoveredItems.has(item.id)) {
    state.discoveredItems.add(item.id); save();
    setTimeout(() => showBadge(`${item.name} をはっけんしたよ！`), 500);
  }
  setTimeout(() => speak(`${item.name}。${item.description}`), 300);
  document.getElementById('read-aloud-btn').onclick = () => speak(`${item.name}。${item.fact}。${item.funFact}`);
  document.getElementById('modal-overlay').onclick = e => { if (e.target === document.getElementById('modal-overlay')) closeModal(); };
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  window.speechSynthesis?.cancel();
}

// ====================================
// 太陽系マップ
// ====================================
function initSolarCanvas() {
  const canvas = document.getElementById('solar-canvas');
  const wrap = document.getElementById('solar-canvas-wrap');
  if (!canvas || !wrap) return;
  solar.canvas = canvas;
  solar.ctx = canvas.getContext('2d');

  const dpr = window.devicePixelRatio || 1;
  const rect = wrap.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  solar.ctx.scale(dpr, dpr);
  solar.displayW = rect.width;
  solar.displayH = rect.height;

  stopSolarAnimation();
  solar.animFrame = requestAnimationFrame(renderSolarSystem);

  // クリックで惑星選択
  canvas.addEventListener('click', onSolarClick);
  canvas.addEventListener('touchend', onSolarTouch, { passive: true });

  // ズーム（ホイール）
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    solar.zoom = Math.max(0.5, Math.min(3.0, solar.zoom - e.deltaY * 0.001));
  }, { passive: false });

  // ドラッグでパン
  canvas.addEventListener('mousedown', e => { solar.isDragging = true; solar.lastPointer = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('mousemove', e => {
    if (!solar.isDragging) return;
    solar.panX += e.clientX - solar.lastPointer.x;
    solar.panY += e.clientY - solar.lastPointer.y;
    solar.lastPointer = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('mouseup', () => { solar.isDragging = false; });
  canvas.addEventListener('mouseleave', () => { solar.isDragging = false; });

  // スライダー
  const slider = document.getElementById('speed-slider');
  slider.addEventListener('input', () => { solar.speed = parseFloat(slider.value); });
  slider.value = solar.speed;

  // ポーズボタン
  const pauseBtn = document.getElementById('pause-btn');
  pauseBtn.addEventListener('click', () => {
    solar.paused = !solar.paused;
    pauseBtn.textContent = solar.paused ? '▶ つづける' : '⏸ ポーズ';
  });
}

function stopSolarAnimation() {
  if (solar.animFrame) { cancelAnimationFrame(solar.animFrame); solar.animFrame = null; }
  const canvas = document.getElementById('solar-canvas');
  if (canvas) {
    canvas.removeEventListener('click', onSolarClick);
    canvas.removeEventListener('touchend', onSolarTouch);
  }
}

let lastTimestamp = null;
function renderSolarSystem(timestamp) {
  if (!solar.canvas) return;
  const dt = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0;
  lastTimestamp = timestamp;
  if (!solar.paused) solar.time += dt * solar.speed * 0.01;

  const ctx = solar.ctx;
  const W = solar.displayW;
  const H = solar.displayH;
  const cx = W / 2 + solar.panX;
  const cy = H / 2 + solar.panY;
  const baseR = Math.min(W, H) * 0.44 * solar.zoom;

  // クリア
  ctx.clearRect(0, 0, W, H);

  // 背景グラデーション
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H));
  bg.addColorStop(0, 'hsl(240,50%,9%)');
  bg.addColorStop(0.5, 'hsl(235,55%,6%)');
  bg.addColorStop(1, 'hsl(230,60%,4%)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 背景の星（固定シード）
  for (let i = 0; i < 80; i++) {
    const bx = ((Math.sin(i * 137.508) * 0.5 + 0.5) * W * 2 - W / 2 + cx / 2) % W;
    const by = ((Math.cos(i * 137.508) * 0.5 + 0.5) * H * 2 - H / 2 + cy / 2) % H;
    const size = i % 7 === 0 ? 1.5 : 0.8;
    const alpha = 0.3 + (Math.sin(solar.time * 2 + i) * 0.2);
    ctx.fillStyle = `rgba(200,220,255,${alpha})`;
    ctx.beginPath(); ctx.arc(bx, by, size, 0, Math.PI * 2); ctx.fill();
  }

  // 太陽
  drawSun(ctx, cx, cy, baseR * 0.045);

  // 惑星位置計算（法則余弦で地球からの距離も計算）
  let earthAngle = 0;
  const earthAU = 1.0;
  PLANETS.forEach(p => {
    const fraction = ORBIT_FRACTION[p.id];
    const orbitR = baseR * fraction;
    const angle = (2 * Math.PI * solar.time) / p.orbitalPeriod;
    const x = cx + orbitR * Math.cos(angle);
    const y = cy + orbitR * Math.sin(angle);
    solar.planetPositions[p.id] = { x, y, angle, orbitR, au: p.distanceAU };
    if (p.id === 'earth') earthAngle = angle;
  });

  // 軌道線
  PLANETS.forEach(p => {
    const { orbitR } = solar.planetPositions[p.id];
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    const isEarth = p.id === 'earth';
    ctx.strokeStyle = isEarth ? 'rgba(100,180,255,0.4)' : 'rgba(150,150,200,0.18)';
    ctx.lineWidth = isEarth ? 1.8 : 1;
    ctx.setLineDash(isEarth ? [] : [3, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // 選択中惑星 → 地球への距離線
  if (solar.selectedPlanet && solar.selectedPlanet.id !== 'earth') {
    const ep = solar.planetPositions['earth'];
    const sp = solar.planetPositions[solar.selectedPlanet.id];
    if (ep && sp) {
      ctx.beginPath();
      ctx.moveTo(ep.x, ep.y);
      ctx.lineTo(sp.x, sp.y);
      ctx.strokeStyle = 'rgba(255,215,100,0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // 中点にラベル
      const midX = (ep.x + sp.x) / 2;
      const midY = (ep.y + sp.y) / 2;
      const distAU = calcDistanceAU(earthAngle, earthAU, solar.planetPositions[solar.selectedPlanet.id].angle, solar.selectedPlanet.distanceAU);
      const distKm = distAU * 149597870.7;
      ctx.fillStyle = 'rgba(255,215,100,0.9)';
      ctx.font = `${Math.max(9, baseR * 0.028)}px Kosugi Maru,sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(formatDistance(distKm), midX, midY - 6);

      // 距離パネル更新
      updateSolarInfoPanel(solar.selectedPlanet, distKm);
    }
  }

  // 惑星描画
  PLANETS.forEach(p => {
    const { x, y } = solar.planetPositions[p.id];
    const minPlanetR = Math.max(4, baseR * 0.018);
    const pR = minPlanetR * Math.pow(p.sizeMultiplier || 1, 0.55);
    const isSelected = solar.selectedPlanet?.id === p.id;
    const isEarth = p.id === 'earth';

    // グロー
    const glow = ctx.createRadialGradient(x, y, 0, x, y, pR * 3.5);
    glow.addColorStop(0, p.planetColor + 'aa');
    glow.addColorStop(0.4, p.planetColor + '44');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, pR * 3.5, 0, Math.PI * 2); ctx.fill();

    // 惑星本体
    ctx.beginPath(); ctx.arc(x, y, pR, 0, Math.PI * 2);
    ctx.fillStyle = p.planetColor; ctx.fill();

    // 土星リング
    if (p.rings) drawSaturnRings(ctx, x, y, pR);

    // 地球の青い大気グロー
    if (isEarth) {
      ctx.beginPath(); ctx.arc(x, y, pR + 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(100,180,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    }

    // 選択ハイライト
    if (isSelected) {
      ctx.beginPath(); ctx.arc(x, y, pR + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,100,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    }

    // ラベル
    const labelSize = Math.max(9, baseR * 0.028);
    ctx.fillStyle = isEarth ? 'rgba(140,200,255,0.95)' : 'rgba(200,220,255,0.8)';
    ctx.font = `${labelSize}px Kosugi Maru,sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(p.name, x, y + pR + labelSize + 2);

    // 地球ラベルの強調
    if (isEarth) {
      ctx.fillStyle = 'rgba(100,180,255,0.5)';
      ctx.font = `${labelSize * 0.8}px Kosugi Maru,sans-serif`;
      ctx.fillText('← ここ！', x + pR + 2, y);
    }
  });

  // 距離スケール表示
  drawDistanceScale(ctx, W, H, baseR);

  solar.animFrame = requestAnimationFrame(renderSolarSystem);
}

function drawSun(ctx, x, y, r) {
  // 多層グロー
  for (let i = 4; i >= 1; i--) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * i * 2);
    glow.addColorStop(0, `rgba(255,220,50,${0.12 / i})`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r * i * 2, 0, Math.PI * 2); ctx.fill();
  }
  // 太陽本体グラデーション
  const sunGrad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  sunGrad.addColorStop(0, '#fff7cc');
  sunGrad.addColorStop(0.4, '#ffe066');
  sunGrad.addColorStop(0.8, '#ffaa00');
  sunGrad.addColorStop(1, '#ff7700');
  ctx.fillStyle = sunGrad;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // ☀️ラベル
  ctx.fillStyle = 'rgba(255,230,120,0.9)';
  ctx.font = `${Math.max(9, r * 0.9)}px Kosugi Maru,sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('太陽', x, y + r + 14);
}

function drawSaturnRings(ctx, x, y, pR) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.35); // 楕円にする
  ctx.beginPath();
  ctx.arc(0, 0, pR * 2.2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(210,180,110,0.6)';
  ctx.lineWidth = pR * 0.5;
  ctx.stroke();
  ctx.restore();
}

function drawDistanceScale(ctx, W, H, baseR) {
  const earthR = baseR * ORBIT_FRACTION.earth;
  ctx.fillStyle = 'rgba(100,180,255,0.55)';
  ctx.font = '9px Kosugi Maru,sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`地球の軌道 = 1天文単位 (約1億5000万km)`, 10, H - 8);
}

function calcDistanceAU(earthAngle, earthAU, planetAngle, planetAU) {
  // 余弦定理
  return Math.sqrt(earthAU ** 2 + planetAU ** 2 - 2 * earthAU * planetAU * Math.cos(earthAngle - planetAngle));
}

function formatDistance(km) {
  if (km >= 1e9) return `約${(km / 1e9).toFixed(1)}億km`;
  if (km >= 1e8) return `約${(km / 1e8).toFixed(1)}千万km`;
  if (km >= 1e6) return `約${(km / 1e6).toFixed(0)}百万km`;
  return `約${(km / 1e4).toFixed(0)}万km`;
}

function formatLightTime(km) {
  const lightSpeedKmS = 299792;
  const seconds = km / lightSpeedKmS;
  if (seconds < 60) return `光で約${Math.round(seconds)}秒`;
  if (seconds < 3600) return `光で約${Math.round(seconds / 60)}分`;
  return `光で約${(seconds / 3600).toFixed(1)}時間`;
}

function updateSolarInfoPanel(planet, distKm) {
  document.getElementById('solar-info-emoji').textContent = planet.emoji;
  document.getElementById('solar-info-name').textContent = planet.name;
  document.getElementById('solar-info-name-en').textContent = planet.nameEn;
  document.getElementById('distance-value').textContent = formatDistance(distKm);
  document.getElementById('distance-light').textContent = formatLightTime(distKm);
  document.getElementById('solar-fact-text').textContent = planet.funFact;
}

function onSolarClick(e) {
  const rect = solar.canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  selectNearestPlanet(mx, my);
}

function onSolarTouch(e) {
  if (!e.changedTouches.length) return;
  const rect = solar.canvas.getBoundingClientRect();
  const t = e.changedTouches[0];
  const mx = t.clientX - rect.left;
  const my = t.clientY - rect.top;
  selectNearestPlanet(mx, my);
}

function selectNearestPlanet(mx, my) {
  let closest = null, minDist = Infinity;
  PLANETS.forEach(p => {
    const pos = solar.planetPositions[p.id];
    if (!pos) return;
    const d = Math.hypot(mx - pos.x, my - pos.y);
    if (d < minDist) { minDist = d; closest = p; }
  });
  if (closest && minDist < 40) {
    solar.selectedPlanet = closest;
    const panel = document.getElementById('solar-info-panel');
    panel.classList.add('open');
    speak(`${closest.name}。${closest.funFact}`);
  } else {
    solar.selectedPlanet = null;
    document.getElementById('solar-info-panel').classList.remove('open');
  }
}

// ====================================
// クイズモード
// ====================================
function initQuizMode() {
  showScreen('quiz');
  document.querySelector('#quiz-screen .quiz-result')?.classList.remove('show');
  document.querySelector('#quiz-screen .quiz-container').style.display = 'flex';
  const allItems = [...PLANETS, ...STARS].sort(() => Math.random() - 0.5);
  state.quizItems = allItems;
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizTotal = Math.min(8, allItems.length);
  renderQuestion();
}

function renderQuestion() {
  document.getElementById('quiz-progress-fill').style.width = `${(state.quizIndex / state.quizTotal) * 100}%`;
  document.getElementById('quiz-score-display').textContent = `⭐ ${state.quizScore}`;
  const allItems = [...PLANETS, ...STARS];
  const currentItem = state.quizItems[state.quizIndex];
  const others = allItems.filter(i => i.id !== currentItem.id).sort(() => Math.random() - 0.5).slice(0, 3);
  const choices = [currentItem, ...others].sort(() => Math.random() - 0.5);
  document.getElementById('question-emoji').textContent = currentItem.emoji;
  document.getElementById('question-prompt').textContent = 'この星（惑星）のなまえは？';
  const grid = document.getElementById('choices-grid');
  grid.innerHTML = '';
  choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = choice.name;
    btn.addEventListener('click', () => handleAnswer(btn, choice, currentItem));
    grid.appendChild(btn);
  });
}

function handleAnswer(btn, chosen, correct) {
  document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
  if (chosen.id === correct.id) {
    btn.classList.add('correct');
    state.quizScore++;
    launchFireworks(15);
    speak(`せいかい！${correct.name}だよ！`);
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.choice-btn').forEach(b => { if (b.textContent === correct.name) b.classList.add('correct'); });
    speak(`ざんねん！正解は${correct.name}だよ！`);
  }
  setTimeout(() => {
    state.quizIndex++;
    if (state.quizIndex >= state.quizTotal) showQuizResult();
    else renderQuestion();
  }, 1800);
}

function showQuizResult() {
  document.querySelector('#quiz-screen .quiz-container').style.display = 'none';
  const result = document.querySelector('#quiz-screen .quiz-result');
  result.classList.add('show');
  const pct = state.quizScore / state.quizTotal;
  let emoji, title;
  if (pct >= 0.9) { emoji = '🏆'; title = 'かんぺき！すごい！'; launchFireworks(30); }
  else if (pct >= 0.7) { emoji = '⭐'; title = 'よくできました！'; launchFireworks(20); }
  else if (pct >= 0.5) { emoji = '🌟'; title = 'がんばった！'; }
  else { emoji = '🌙'; title = 'もう一度チャレンジ！'; }
  document.getElementById('result-emoji').textContent = emoji;
  document.getElementById('result-title').textContent = title;
  document.getElementById('result-score-text').textContent = `${state.quizScore}もん せいかい！`;
  const starsEl = document.getElementById('result-stars');
  starsEl.innerHTML = '';
  const stars = Math.ceil(pct * 3);
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.className = 'star-icon'; s.textContent = i < stars ? '⭐' : '☆';
    starsEl.appendChild(s);
  }
  speak(`${title}。${state.quizScore}問正解だよ！`);
}

// ====================================
// 星座モード
// ====================================
function initConstellationMode() {
  showScreen('constellation');
  renderConstellationList();
}

function renderConstellationList() {
  const list = document.getElementById('constellation-list');
  list.innerHTML = '';
  CONSTELLATIONS.forEach(con => {
    const item = document.createElement('div');
    item.className = 'constellation-item';
    const done = state.completedConstellations.has(con.id);
    item.innerHTML = `
      <div class="constellation-item-emoji">${con.emoji}</div>
      <div class="constellation-item-info">
        <div class="constellation-item-name">${con.name}${done ? ' <span style="color:var(--star-gold);font-size:.85rem;">✓ クリア</span>' : ''}</div>
        <div class="constellation-item-season">🗓️ ${con.season}の星座 · ${con.nameEn}</div>
      </div>
      <div class="constellation-item-arrow">▶</div>
    `;
    item.addEventListener('click', () => startConstellationGame(con));
    list.appendChild(item);
  });
}

function startConstellationGame(constellation) {
  state.currentConstellation = constellation;
  state.drawnLines = [];
  document.getElementById('constellation-list').style.display = 'none';
  document.getElementById('constellation-header-title').textContent = constellation.name;
  document.getElementById('constellation-game').classList.add('active');
  document.getElementById('constellation-myth').textContent = constellation.myth;
  document.getElementById('constellation-progress').textContent =
    `⭐ 0 / ${constellation.lines.length} 本つないだよ！`;
  const canvas = document.getElementById('constellation-canvas');
  const wrap = document.getElementById('constellation-canvas-wrap');
  const dpr = window.devicePixelRatio || 1;
  const rect = wrap.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  canvas.getContext('2d').scale(dpr, dpr);
  canvas._displayW = rect.width;
  canvas._displayH = rect.height;
  drawConstellationScene(canvas, constellation, state.drawnLines);
  setupConstellationEvents(canvas, constellation);
  speak(`${constellation.name}。${constellation.myth}`);
}

function setupConstellationEvents(canvas, constellation) {
  const oldCanvas = canvas.cloneNode(true);
  canvas.parentNode.replaceChild(oldCanvas, canvas);
  const newCanvas = document.getElementById('constellation-canvas');
  drawConstellationScene(newCanvas, constellation, state.drawnLines);

  let isDrawing = false;
  let touchedStarIdx = null;

  function getPos(e) {
    const r = newCanvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: (t.clientX - r.left) / r.width * 100, y: (t.clientY - r.top) / r.height * 100 };
  }

  function findNear(pos, thresh = 10) {
    for (let i = 0; i < constellation.stars.length; i++) {
      const s = constellation.stars[i];
      if (Math.hypot(s.x - pos.x, s.y - pos.y) < thresh) return i;
    }
    return null;
  }

  // クリック → 星情報ポップアップ
  newCanvas.addEventListener('click', e => {
    const pos = getPos(e);
    const idx = findNear(pos, 12);
    if (idx !== null) {
      showStarInfoPopup(newCanvas, constellation.stars[idx], constellation);
    } else {
      hideStarInfoPopup();
    }
  });

  // ドラッグで線を引く
  function onStart(e) {
    e.preventDefault();
    hideStarInfoPopup();
    isDrawing = true;
    touchedStarIdx = findNear(getPos(e));
  }
  function onMove(e) {
    e.preventDefault();
    if (!isDrawing || touchedStarIdx === null) return;
    const nearIdx = findNear(getPos(e));
    if (nearIdx !== null && nearIdx !== touchedStarIdx) {
      const key = [Math.min(touchedStarIdx, nearIdx), Math.max(touchedStarIdx, nearIdx)].join('-');
      const valid = constellation.lines.some(([a, b]) => [Math.min(a,b), Math.max(a,b)].join('-') === key);
      if (valid && !state.drawnLines.includes(key)) {
        state.drawnLines.push(key);
        drawConstellationScene(newCanvas, constellation, state.drawnLines);
        document.getElementById('constellation-progress').textContent =
          `⭐ ${state.drawnLines.length} / ${constellation.lines.length} 本つないだよ！`;
        if (state.drawnLines.length >= constellation.lines.length) {
          setTimeout(() => completeConstellation(newCanvas, constellation), 400);
        }
      }
      touchedStarIdx = nearIdx;
    }
  }
  function onEnd() { isDrawing = false; touchedStarIdx = null; }

  newCanvas.addEventListener('mousedown', onStart);
  newCanvas.addEventListener('mousemove', onMove);
  newCanvas.addEventListener('mouseup', onEnd);
  newCanvas.addEventListener('touchstart', onStart, { passive: false });
  newCanvas.addEventListener('touchmove', onMove, { passive: false });
  newCanvas.addEventListener('touchend', onEnd);
}

// ===== 星座 Canvas 描画 =====
function drawConstellationScene(canvas, constellation, drawnLines) {
  const ctx = canvas.getContext('2d');
  const W = canvas._displayW || canvas.width;
  const H = canvas._displayH || canvas.height;

  // 背景
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, 'hsl(230,60%,7%)'); bg.addColorStop(1, 'hsl(250,50%,12%)');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // 背景星
  for (let i = 0; i < 70; i++) {
    const bx = (Math.sin(i * 137.5) * 0.5 + 0.5) * W;
    const by = (Math.cos(i * 137.5) * 0.5 + 0.5) * H;
    ctx.fillStyle = `rgba(200,220,255,${0.15 + Math.random() * 0.3})`;
    ctx.beginPath(); ctx.arc(bx, by, i % 5 === 0 ? 1.2 : 0.7, 0, Math.PI * 2); ctx.fill();
  }

  const stars = constellation.stars;

  // ガイド線（薄い点線）
  constellation.lines.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(stars[a].x / 100 * W, stars[a].y / 100 * H);
    ctx.lineTo(stars[b].x / 100 * W, stars[b].y / 100 * H);
    ctx.strokeStyle = 'rgba(120,100,200,0.18)';
    ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]);
  });

  // 引いた線
  drawnLines.forEach(key => {
    const [a, b] = key.split('-').map(Number);
    ctx.beginPath();
    ctx.moveTo(stars[a].x / 100 * W, stars[a].y / 100 * H);
    ctx.lineTo(stars[b].x / 100 * W, stars[b].y / 100 * H);
    ctx.strokeStyle = 'rgba(150,210,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(150,210,255,0.6)'; ctx.shadowBlur = 8;
    ctx.stroke(); ctx.shadowBlur = 0;
  });

  // 星を描画（星タイプで色を変える）
  stars.forEach((star, idx) => {
    const x = star.x / 100 * W;
    const y = star.y / 100 * H;
    const typeInfo = STAR_TYPES[star.starType] || STAR_TYPES['white-main'];
    const starColor = typeInfo.color;
    const radius = 6;

    // グロー
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4);
    glow.addColorStop(0, starColor + 'cc');
    glow.addColorStop(0.4, starColor + '44');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, radius * 4, 0, Math.PI * 2); ctx.fill();

    // 星本体
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = starColor; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; ctx.stroke();

    // ラベル
    ctx.fillStyle = 'rgba(200,230,255,0.85)';
    ctx.font = `${Math.min(10, W / 38)}px Kosugi Maru,sans-serif`;
    ctx.textAlign = 'center';
    const ly = y - radius - 4;
    ctx.fillText(star.label, x, ly < 12 ? y + radius + 14 : ly);
  });

  // 凡例（星の色の説明）
  drawStarLegend(ctx, W, H, constellation);
}

function drawStarLegend(ctx, W, H, constellation) {
  // 使われている星タイプを収集
  const typesUsed = [...new Set(constellation.stars.map(s => s.starType))];
  const x0 = 8;
  let y0 = H - 8 - typesUsed.length * 16;
  ctx.font = '9px Kosugi Maru,sans-serif';
  typesUsed.forEach(type => {
    const info = STAR_TYPES[type];
    if (!info) return;
    ctx.fillStyle = info.color;
    ctx.beginPath(); ctx.arc(x0 + 5, y0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(200,220,255,0.7)';
    ctx.textAlign = 'left';
    ctx.fillText(info.label, x0 + 13, y0 + 3);
    y0 += 16;
  });
}

// ===== 星情報ポップアップ =====
function showStarInfoPopup(canvas, star, constellation) {
  hideStarInfoPopup();
  const wrap = document.getElementById('constellation-canvas-wrap');
  const typeInfo = STAR_TYPES[star.starType] || { label: '星', color: '#ffffff', tempLabel: '' };

  const popup = document.createElement('div');
  popup.className = 'star-info-popup';
  popup.id = 'star-popup';
  popup.innerHTML = `
    <div class="popup-star-name">
      <span class="popup-star-dot" style="background:${typeInfo.color};box-shadow:0 0 8px ${typeInfo.color}"></span>
      ${star.name}
    </div>
    <div class="popup-star-type-badge" style="color:${typeInfo.color};border-color:${typeInfo.color}40">
      ${typeInfo.label}
    </div>
    <div class="popup-distance">🌌 地球から約 ${star.distanceLY.toLocaleString()} 光年</div>
    <div class="popup-desc">${star.desc}</div>
  `;

  // 星の座標からポップアップ位置を計算
  const W = canvas._displayW || wrap.offsetWidth;
  const H = canvas._displayH || wrap.offsetHeight;
  const px = star.x / 100 * W;
  const py = star.y / 100 * H;
  const left = Math.min(px - 20, W - 250);
  const top = Math.max(py - 150, 4);
  popup.style.left = Math.max(4, left) + 'px';
  popup.style.top = top + 'px';

  wrap.appendChild(popup);
  speak(`${star.name}。${typeInfo.label}。地球から約${star.distanceLY}光年。${star.desc}`);
}

function hideStarInfoPopup() {
  const p = document.getElementById('star-popup');
  if (p) p.remove();
}

function completeConstellation(canvas, constellation) {
  if (!state.completedConstellations.has(constellation.id)) {
    state.completedConstellations.add(constellation.id); save();
    showBadge(`${constellation.name} を完成させたよ！🎉`);
  }
  launchFireworks(25);
  speak(`やった！${constellation.name}を完成させたよ！すごい！`);

  const ctx = canvas.getContext('2d');
  const W = canvas._displayW || canvas.width;
  const H = canvas._displayH || canvas.height;
  ctx.fillStyle = 'rgba(255,215,0,0.92)';
  ctx.font = `bold ${Math.min(32, W / 11)}px Kosugi Maru,sans-serif`;
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(255,215,0,0.9)'; ctx.shadowBlur = 20;
  ctx.fillText('⭐ かんせい！ ⭐', W / 2, H / 2);
  ctx.font = `${Math.min(45, W / 9)}px serif`;
  ctx.fillText(constellation.emoji, W / 2, H / 2 - 55);
  ctx.shadowBlur = 0;
}

function backFromConstellation() {
  hideStarInfoPopup();
  document.getElementById('constellation-game').classList.remove('active');
  document.getElementById('constellation-list').style.display = 'flex';
  document.getElementById('constellation-header-title').textContent = 'せいざをつなごう 🔭';
  state.drawnLines = [];
  state.currentConstellation = null;
  renderConstellationList();
}

// ====================================
// イベントリスナー
// ====================================
document.addEventListener('DOMContentLoaded', () => {

  // ホームボタン
  document.getElementById('btn-explore').addEventListener('click', initExploreMode);
  document.getElementById('btn-solar').addEventListener('click', () => showScreen('solar'));
  document.getElementById('btn-quiz').addEventListener('click', initQuizMode);
  document.getElementById('btn-constellation').addEventListener('click', initConstellationMode);

  // 戻るボタン（共通）
  document.querySelectorAll('.back-btn:not(#constellation-back-btn):not(#solar-back-btn)').forEach(btn => {
    btn.addEventListener('click', () => { window.speechSynthesis?.cancel(); showScreen('home'); });
  });

  // 太陽系の戻るボタン
  document.getElementById('solar-back-btn').addEventListener('click', () => {
    stopSolarAnimation();
    window.speechSynthesis?.cancel();
    solar.selectedPlanet = null;
    document.getElementById('solar-info-panel').classList.remove('open');
    showScreen('home');
  });

  // 星座の戻るボタン
  document.getElementById('constellation-back-btn').addEventListener('click', () => {
    if (state.currentConstellation) backFromConstellation();
    else { window.speechSynthesis?.cancel(); showScreen('home'); }
  });

  // モーダル
  document.getElementById('modal-close-btn').addEventListener('click', closeModal);

  // クイズ結果
  document.getElementById('quiz-retry-btn').addEventListener('click', initQuizMode);
  document.getElementById('quiz-home-btn').addEventListener('click', () => showScreen('home'));

  // ウィンドウリサイズ → 太陽系キャンバス再初期化
  window.addEventListener('resize', () => {
    if (state.currentScreen === 'solar') {
      stopSolarAnimation();
      lastTimestamp = null;
      initSolarCanvas();
    }
  });

  // ホーム初期化
  showScreen('home');

  // マスコット吹き出し
  const bubbles = ['うちゅうをたんけんしよう！🚀','惑星が動くよ！タップしよう！☀️','ほしのなまえをおぼえよう！⭐','せいざをつなごう！✨'];
  const bubble = document.getElementById('mascot-bubble');
  let msgIdx = 0;
  bubble.style.transition = 'opacity .3s ease,transform .3s ease';
  setInterval(() => {
    msgIdx = (msgIdx + 1) % bubbles.length;
    bubble.style.opacity = '0'; bubble.style.transform = 'scale(.8)';
    setTimeout(() => {
      bubble.textContent = bubbles[msgIdx];
      bubble.style.opacity = '1'; bubble.style.transform = 'scale(1)';
    }, 300);
  }, 4000);
});
