/* 画面・タップ・時間・記録 */
{
  const $ = id => document.getElementById(id);
  const MISS_COST = 5, HINT_COST = 10; // タイムに足す秒数
  const rb = (k, y) => `<ruby>${k}<rt>${y}</rt></ruby>`;
  $('defs').innerHTML = DEFS;

  /* flip は「2枚目の絵の座標」と「もとの座標」の行き来（どちら向きにも同じ計算で戻る） */
  const same = (x, y) => [x, y];
  const MODES = [
    { id: 'compare', name: '見くらべる', html: '見くらべる', about: `2${rb('枚', 'まい')}の絵を見くらべて、${rb('違', 'ちが')}うところを${rb('探', 'さが')}す。` },
    { id: 'mirror', name: '鏡うつし', html: `${rb('鏡', 'かがみ')}うつし`, about: `2${rb('枚', 'まい')}目は${rb('鏡', 'かがみ')}にうつしたように左右が反対。`, flip: x => [400 - x[0], x[1]], css: 'translate(400 0) scale(-1 1)' },
    { id: 'turn', name: '上下さかさま', html: '上下さかさま', about: `2${rb('枚', 'まい')}目は${rb('逆', 'さか')}さまに回っている。`, flip: x => [400 - x[0], 300 - x[1]], css: 'rotate(180 200 150)' },
    { id: 'memory', name: '記憶', html: rb('記憶', 'きおく'), about: `1${rb('枚', 'まい')}目を${rb('覚', 'おぼ')}える。${rb('消', 'き')}えたあとの絵で、変わったところを当てる。` },
    { id: 'morph', name: 'じわじわ変化', html: `じわじわ${rb('変化', 'へんか')}`, about: `1${rb('枚', 'まい')}の絵が少しずつ変わっていく。どこが変わったか見やぶる。` },
    { id: 'odd', name: '仲間はずれ', html: `${rb('仲間', 'なかま')}はずれ`, about: `ずらりとならんだ中に、1つだけ${rb('違', 'ちが')}うものがある。`, sheet: true },
    { id: 'kanji', name: '漢字さがし', html: `${rb('漢字', 'かんじ')}さがし`, about: `同じ${rb('漢字', 'かんじ')}の中に、よく${rb('似', 'に')}た${rb('別', 'べつ')}の字が1つまぎれている。`, sheet: true },
  ];

  /* ---- 設定と記録（この端末のブラウザだけに残る） ---- */
  const KEY = 'machigai.v2';
  const save = { mode: 'compare', level: 'normal', count: 5, sound: true, best: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* 読めなければ初期値で始める */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 保存できない環境でも遊べる */ } };
  const find = (list, id) => list.find(o => o.id === id) || list[0];
  const bestKey = scene => [save.mode, scene, save.level, save.count].join('/');
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ---- 赤ペン ---- */
  const wobble = (cx, cy, rx, ry, turn = -.7) => { // 少しゆがんで、書き始めと終わりが重なる丸
    const pt = [];
    for (let i = 0; i <= 26; i++) { const a = turn + i / 24 * 6.283, g = 1 + Math.sin(a * 2 + cx) * .035 + i * .003; pt.push(`${n1(cx + Math.cos(a) * rx * g)},${n1(cy + Math.sin(a) * ry * g)}`); }
    return 'M' + pt.join('L');
  };
  const scoreSvg = (n, cls = '') => `<text x="60" y="50" class="score">${n}</text><path class="red ${cls}" pathLength="1" d="M${n > 99 ? 14 : 28},61 Q60,55 ${n > 99 ? 108 : 94},58"/><path class="red ${cls}" pathLength="1" d="M${n > 99 ? 20 : 33},69 Q62,63 ${n > 99 ? 104 : 90},66"/>`;

  /* ---- 音 ---- */
  let ac;
  const beep = (notes, type = 'triangle', vol = .16) => {
    if (!save.sound) return;
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      notes.forEach(([f, at, len]) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
      });
    } catch { /* 音が出せない端末では無音で続ける */ }
  };
  const SOUND = { ok: () => beep([[880, 0, .16], [1175, .1, .3]]), ng: () => beep([[160, 0, .16]], 'square', .06), hint: () => beep([[660, 0, .2]]), end: () => beep([[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .6]]) };

  /* ---- 表紙 ---- */
  const ring = `<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${wobble(50, 30, 47, 26)}"/></svg>`;
  const options = (box, name, list, now) => {
    $(box).insertAdjacentHTML('beforeend', `<div>${list.map(([v, html]) => `<label><input type="radio" name="${name}" id="${name}-${v}" value="${v}"${v === now ? ' checked' : ''}><span><i>${html}</i></span>${ring}</label>`).join('')}</div>`);
    $(box).addEventListener('change', e => { save[name] = name === 'count' ? Number(e.target.value) : e.target.value; store(); drawHome(); });
  };
  const drawHome = () => {
    const mode = find(MODES, save.mode);
    $('about').innerHTML = mode.about;
    $('countName').innerHTML = mode.sheet ? '問題の数' : `${rb('間違', 'まちが')}いの数`;
    $('scenes').hidden = !!mode.sheet; $('go').hidden = !mode.sheet;
    $('sound').textContent = save.sound ? '音：あり' : '音：なし';
    const line = b => b ? `最高 ${b.score}点　${clock(b.sec)}` : '';
    for (const s of SCENES) {
      const b = save.best[bestKey(s.id)], el = $('card-' + s.id);
      el.querySelector('small').textContent = b ? clock(b.sec) : '';
      el.querySelector('.stamp').innerHTML = b ? scoreSvg(b.score) : '';
    }
    $('goBest').textContent = line(save.best[bestKey('')]);
  };
  options('modes', 'mode', MODES.map(m => [m.id, m.html]), find(MODES, save.mode).id);
  options('levels', 'level', LEVELS.map(l => [l.id, l.id === 'super' ? `${rb('激', 'げき')}ムズ` : l.name]), find(LEVELS, save.level).id);
  if (!COUNTS.includes(save.count)) save.count = 5;
  options('counts', 'count', COUNTS.map(n => [n, n]), save.count);
  $('cards').innerHTML = SCENES.map((s, i) => `<button type="button" id="card-${s.id}"><svg viewBox="0 0 400 300" aria-hidden="true">${Puzzle.thumb(s, 11 + i)}</svg><svg class="stamp" viewBox="0 0 120 76" aria-hidden="true"></svg><div>${s.name}<small></small></div></button>`).join('');
  $('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(b.id.slice(5)); });
  $('start').addEventListener('click', () => start(''));
  $('sound').addEventListener('click', () => { save.sound = !save.sound; store(); drawHome(); SOUND.ok(); });

  /* ---- 遊ぶ画面の組み立て ---- */
  let game = null, ticket = 0;
  const pics = () => [...$('pics').children];
  const elapsed = () => game.extra + (game.ms + (game.from ? performance.now() - game.from : 0)) / 1000;
  const stopClock = () => { if (game.from) game.ms += performance.now() - game.from; game.from = 0; };
  const runClock = () => { if (!game.from && !document.hidden) game.from = performance.now(); };
  const seed = () => Math.floor(Math.random() * 1e9);

  /* list の要素 { body, w, h, mode(反転), canvas } を並べる。丸やヒントは絵といっしょに反転する */
  const show = list => {
    $('pics').innerHTML = list.map((o, i) => `<div class="pic">${o.canvas ? '<canvas width="1200" height="900"></canvas>' : ''}<svg viewBox="0 0 ${o.w || 400} ${o.h || 300}" role="img" aria-label="絵${list.length > 1 ? i + 1 : ''}"><g${o.mode?.css ? ` transform="${o.mode.css}"` : ''}>${o.body || ''}<g class="marks"></g><g class="hints"></g></g><g class="taps"></g></svg></div>`).join('');
    game.view = list; fit();
    if (game.found) for (const i of game.found) mark(game.diffs[i], false);
  };
  const layers = cls => pics().map(p => p.querySelector('.' + cls));
  const fit = () => { // 縦並びと横並びのうち、絵が大きくなるほうを選ぶ
    if (!game?.view) return;
    const W = $('pics').clientWidth - 16, H = $('pics').clientHeight - 6, g = 8, { w: vw = 400, h: vh = 300 } = game.view[0], r = vw / vh, two = game.view.length > 1;
    const v = two ? Math.min(W, (H - g) / 2 * r) : Math.min(W, H * r), h = two ? Math.min((W - g) / 2, H * r) : 0, w = Math.floor(Math.max(v, h));
    $('pics').className = v >= h ? 'stack' : '';
    for (const p of pics()) { p.style.width = w + 'px'; p.style.height = w / r + 'px'; }
  };
  const resize = new ResizeObserver(fit);
  resize.observe($('pics'));

  async function start(sceneId) {
    const my = ++ticket, mode = find(MODES, save.mode), level = find(LEVELS, save.level), n = save.count, scene = mode.sheet ? null : find(SCENES, sceneId);
    game = null;
    $('home').hidden = true; $('play').hidden = false; $('result').hidden = true; $('tools').hidden = false; $('ready').hidden = true; $('hint').hidden = false;
    $('title').textContent = `${mode.name}　${level.name}`; $('time').textContent = '0:00'; $('pics').innerHTML = ''; $('boxes').innerHTML = '';
    $('hint').disabled = true;
    const g = { mode, level, scene, key: bestKey(scene ? scene.id : ''), miss: 0, hints: 0, extra: 0, ms: 0, from: 0, got: 0, total: n, done: false, wait: true };
    if (mode.sheet) {
      g.used = []; game = g;
      if (!await deal(my)) return;
      game.wait = false; runClock();
    } else {
      const z = await Puzzle.make(scene, level, seed(), n);
      if (my !== ticket) return; // 作っている間に「もどる」が押された
      Object.assign(g, z, { mode, level, scene, total: z.diffs.length, found: new Set() }); game = g;
      if (mode.id === 'memory') memorize(my);
      else if (mode.id === 'morph') { if (!await morph(my)) return; }
      else { show([{ body: z.a }, { body: z.b, mode }]); game.wait = false; runClock(); }
    }
    $('hint').disabled = false;
    boxes(); tick();
  }

  /* 仲間はずれ・漢字さがし: 1問ぶん配る */
  async function deal(my) {
    const tall = $('pics').clientHeight > $('pics').clientWidth, z = await Puzzle[game.mode.id](game.level, seed(), tall, game.used);
    if (my !== ticket) return false;
    game.used.push(z.k); if (game.used.length > 12) game.used.shift();
    game.found = new Set(); game.diffs = [z.spot]; game.hintAt = null;
    show([z]);
    return true;
  }

  /* 記憶: 覚える → いったん白紙 → 変わった絵だけを見せる */
  function memorize(my) {
    show([{ body: game.a }]);
    game.until = performance.now() + game.level.look(game.total) * 1000;
    $('hint').hidden = true; $('ready').hidden = false;
    const go = async () => {
      if (my !== ticket || !game.until) return;
      game.until = 0; $('ready').hidden = true; $('hint').hidden = false; $('pics').innerHTML = '';
      await new Promise(r => setTimeout(r, 700));
      if (my !== ticket) return;
      show([{ body: game.b }]); game.wait = false; runClock(); tick();
      $('say').textContent = '変わったところを当ててください';
    };
    game.recall = go;
  }
  $('ready').addEventListener('click', () => game?.recall?.());

  /* じわじわ変化: 元の絵の上に、違う部分だけを少しずつ濃く重ねる */
  async function morph(my) {
    const k = 3, z = game, [a, b] = await Promise.all([Puzzle.paint(z.a, k), Puzzle.paint(z.b, k)]);
    if (my !== ticket) return false;
    show([{ canvas: true }]);
    const c = $('pics').querySelector('canvas').getContext('2d'), rise = z.level.morph, rest = 3, lag = z.diffs.map((_, i) => 1 + (i % 4) * rise * .3);
    const alpha = (t, i) => { const u = (t - lag[i]) % ((rise + rest) * 2); return t < lag[i] ? 0 : u < rise ? u / rise : u < rise + rest ? 1 : u < rise * 2 + rest ? 1 - (u - rise - rest) / rise : 0; };
    const frame = () => {
      if (my !== ticket || z.done) return;
      const t = (z.ms + (z.from ? performance.now() - z.from : 0)) / 1000;
      c.globalAlpha = 1; c.drawImage(a, 0, 0);
      z.diffs.forEach((d, i) => { const v = alpha(t, i); if (v <= 0) return; const x = Math.max(0, Math.floor((d.x - d.w / 2 - 2) * k)), y = Math.max(0, Math.floor((d.y - d.h / 2 - 2) * k)), w = Math.min(1200 - x, Math.ceil((d.w + 4) * k)), h = Math.min(900 - y, Math.ceil((d.h + 4) * k)); c.globalAlpha = v; c.drawImage(b, x, y, w, h, x, y, w, h); });
      setTimeout(() => requestAnimationFrame(frame), 50);
    };
    z.wait = false; runClock(); frame();
    return true;
  }

  const boxes = () => {
    $('boxes').className = game.total > 7 ? 'many' : '';
    $('boxes').innerHTML = Array.from({ length: game.total }, (_, i) => `<i${i < game.got ? ' class="on"' : ''}></i>`).join('');
    $('boxes').setAttribute('aria-label', `${game.total}のうち${game.got}`);
  };
  const tick = () => {
    if (!game || game.done) return;
    if (game.until) { const left = Math.ceil((game.until - performance.now()) / 1000); if (left <= 0) game.recall(); else $('time').textContent = `あと${left}秒`; } else $('time').textContent = clock(elapsed());
  };
  setInterval(tick, 250);
  document.addEventListener('visibilitychange', () => { // 画面を離れている間は時計を止める
    if (!game || game.done || game.wait) return;
    if (document.hidden) stopClock(); else runClock();
  });

  /* ---- タップ ---- */
  $('pics').addEventListener('click', e => {
    const pic = e.target.closest('.pic');
    if (!pic || !game || game.done || game.wait) return;
    const o = game.view[pics().indexOf(pic)], r = pic.getBoundingClientRect(), k = (o.w || 400) / r.width, raw = [(e.clientX - r.left) * k, (e.clientY - r.top) * k], [x, y] = o.mode?.flip ? o.mode.flip(raw) : raw;
    let hit = -1, near = 1e9;
    game.diffs.forEach((d, i) => { // 指の太さぶん、当たりを広げる（並べて探す問題は1マスちょうど）
      const pad = game.mode.sheet ? 0 : 20 * k, hw = game.mode.sheet ? d.w / 2 + 3 : Math.max(d.w / 2 + 4, pad), hh = game.mode.sheet ? d.h / 2 + 3 : Math.max(d.h / 2 + 4, pad), dist = Math.hypot((x - d.x) / hw, (y - d.y) / hh);
      if (Math.abs(x - d.x) <= hw && Math.abs(y - d.y) <= hh && dist < near) { near = dist; hit = i; }
    });
    if (hit < 0) miss(x, y); else if (!game.found.has(hit)) hitAt(hit);
  });
  function mark(d, draw = true) {
    const path = wobble(d.x, d.y, Math.max(d.w / 2 + 5, 11), Math.max(d.h / 2 + 5, 11));
    for (const el of layers('marks')) el.insertAdjacentHTML('beforeend', `<path class="halo" d="${path}"/><path class="ring${draw ? ' draw' : ''}" pathLength="1" d="${path}"/>`);
  }
  async function hitAt(i) {
    const my = ticket;
    game.found.add(i); game.got++;
    mark(game.diffs[i]); layers('hints').forEach(el => { el.innerHTML = ''; });
    boxes();
    $('say').textContent = `正解。残り${game.total - game.got}`;
    if (game.got === game.total) return finish();
    SOUND.ok();
    if (game.mode.sheet) {
      game.wait = true; stopClock(); // 次の問題に変わるまで時計は止める
      await new Promise(r => setTimeout(r, 650));
      if (my !== ticket || !await deal(my)) return;
      game.wait = false; runClock();
    }
  }
  function miss(x, y) {
    game.miss++; game.extra += MISS_COST; SOUND.ng(); tick();
    layers('taps').forEach((el, i) => {
      const o = game.view[i], [px, py] = o.mode?.flip ? o.mode.flip([x, y]) : same(x, y), w = o.w || 400, d = `M${n1(px - 7)},${n1(py - 7)} l14,14 m0,-14 l-14,14`;
      el.insertAdjacentHTML('beforeend', `<g class="miss"><path d="${d}"/><path d="${d}"/><text x="${n1(Math.min(w - 26, Math.max(26, px)))}" y="${n1(py > 40 ? py - 14 : py + 26)}">+${MISS_COST}秒</text></g>`);
      const m = el.lastChild; setTimeout(() => m.remove(), 900);
    });
    $('say').textContent = 'はずれ';
  }
  $('hint').addEventListener('click', () => {
    if (!game || game.done || game.wait) return;
    const left = game.diffs.map((d, i) => ({ d, i })).filter(o => !game.found.has(o.i)), seen = left.find(o => o.i === game.hintAt), { d, i } = seen || left[Math.floor(Math.random() * left.length)];
    if (!seen) { game.hints++; game.extra += HINT_COST; game.hintAt = i; } // 同じヒントをもう一度見るのは無料
    const r = Math.max(34, Math.max(d.w, d.h) / 2 + 16), c = `<circle class="hintRing" cx="${n1(d.x + (i % 2 ? 9 : -9))}" cy="${n1(d.y + (i % 3 ? 7 : -7))}" r="${n1(r)}"/>`;
    layers('hints').forEach(el => { el.innerHTML = c; });
    clearTimeout(game.hintTimer);
    game.hintTimer = setTimeout(() => layers('hints').forEach(el => { el.innerHTML = ''; }), 3000);
    SOUND.hint(); tick();
    $('say').textContent = '丸の中にあります';
  });

  function finish() {
    stopClock();
    const sec = Math.floor(elapsed()), old = save.best[game.key], score = Math.max(10, 100 - game.miss * 5 - game.hints * 10);
    game.done = true; SOUND.end();
    const better = !old || score > old.score || (score === old.score && sec < old.sec);
    if (better) { save.best[game.key] = { score, sec }; store(); }
    if (game.mode.id === 'memory' || game.mode.id === 'morph') show([{ body: game.a }, { body: game.b }]); // 答え合わせ
    $('time').textContent = clock(sec);
    $('praise').textContent = score === 100 ? '満点！' : score >= 80 ? '合格！' : 'クリア！';
    $('detail').textContent = [`タイム ${clock(sec)}`, game.miss ? `ミス ${game.miss}` : '', game.hints ? `ヒント ${game.hints}` : '', old ? (better ? '最高記録！' : `最高 ${old.score}点 ${clock(old.sec)}`) : ''].filter(Boolean).join('　');
    $('mark').innerHTML = scoreSvg(score, 'draw');
    $('tools').hidden = true; $('result').hidden = false;
    $('praise').focus({ preventScroll: true });
    $('say').textContent = '';
  }
  const goHome = () => { ticket++; game = null; $('play').hidden = true; $('home').hidden = false; $('pics').innerHTML = ''; drawHome(); };
  $('back').addEventListener('click', goHome);
  $('toHome').addEventListener('click', goHome);
  $('again').addEventListener('click', () => start(game.scene ? game.scene.id : ''));

  drawHome();
}
