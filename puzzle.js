/* ============================================================
   問題づくり
   1. 場面の部品に、ランダムな色や形を割り当てて「もとの絵」を作る
   2. 部品ごとに変えられる項目を集め、離れた場所だけを選んで変える
   3. 2枚を実際に描き比べて、ちゃんと見える違いだけを採用する
   同じ seed なら同じ問題になる
   ============================================================ */
/* minSize/minPx: これより小さい・見えにくい違いは使わない   soft: これより大きい違いは rare の割合でしか使わない
   size/turn/move: 大きさ・かたむき・位置をどれだけ変えるか   odd・kanji: 並べる列と行（縦長画面のとき） */
const LEVELS = [
  { id: 'normal', name: 'ふつう', minSize: 9, minPx: 48, soft: 110, rare: 1, size: [.72, 1.32], turn: 32, move: 13, odd: [4, 6], oddPx: [40, 1e9], kanji: [6, 8], morph: 10, look: n => 10 + n * 2 },
  { id: 'hard', name: 'むずかしい', minSize: 6, minPx: 26, soft: 44, rare: .25, size: [.8, 1.24], turn: 24, move: 10, odd: [5, 8], oddPx: [14, 80], kanji: [9, 12], morph: 18, look: n => 6 + Math.ceil(n * 1.5) },
  { id: 'super', name: '激ムズ', minSize: 5, minPx: 15, soft: 27, rare: .08, size: [.86, 1.16], turn: 16, move: 7, odd: [7, 10], oddPx: [6, 24], kanji: [11, 15], morph: 28, look: n => 4 + n },
];
const COUNTS = [3, 5, 7, 10, 15];

/* 仲間はずれに使う部品と、漢字さがしの組（難しさごと） */
const ODD = ['fish', 'turtle', 'butterfly', 'bird', 'cat', 'dog', 'rabbit', 'crab', 'octopus', 'robot', 'teddy', 'rocket', 'alien', 'ufo', 'astro', 'car', 'taxi', 'mug', 'kakigori', 'cupcake', 'shortcake', 'donut', 'cone', 'fox', 'lantern', 'yukata', 'kid', 'walker', 'scissors', 'card', 'dice', 'watch', 'calc', 'cube', 'camera', 'pad', 'cup', 'house', 'clock', 'pudding', 'planet', 'satellite', 'memo', 'glasses', 'phone', 'key', 'drum', 'flag', 'rover', 'jar', 'sub', 'chest'];
const KANJI = {
  normal: ['大犬', '木本', '日目', '人入', '右石', '王玉', '貝見', '千干', '牛午', '休体', '鳥島', '池地', '雪雲', '刀力', '百白', '名各', '字学', '車東', '田由', '青音', '林材', '毛手'],
  hard: ['間問', '待持', '住往', '低底', '投役', '績積', '苦若', '輪輸', '拾捨', '矢失', '末未', '氷永', '話語', '聞開', '観歓', '険検', '復複', '郡群', '鏡境', '職識', '側測', '紅絹', '因困', '孝考'],
  super: ['己已', '土士', '網綱', '緑縁', '爪瓜', '遣遺', '壁璧', '萩荻', '崇祟', '候侯', '治冶', '幣弊', '撤徹', '裁栽', '烏鳥', '臣巨', '微徴', '晴睛', '戌戍', '衰哀', '施旋', '博搏'],
};

const Puzzle = (() => {
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tools = r => ({ r, pick: a => a[Math.floor(r() * a.length)], int: (a, b) => a + Math.floor(r() * (b - a + 1)), jit: w => n1((r() * 2 - 1) * w),
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });

  const itemSvg = it => {
    if (it.gone) return '';
    return `<g transform="translate(${n1(it.x)} ${n1(it.y)}) rotate(${it.r}) scale(${(it.s * it.f).toFixed(3)} ${it.s.toFixed(3)})">${K[it.k].draw(it.p, it.f)}</g>`;
  };

  function base(scene, seed) {
    const R = tools(rng(seed));
    return scene.items(R).map(([k, x, y, o = {}]) => {
      const kind = K[k], p = {};
      for (const key in kind.v) p[key] = R.pick(kind.v[key]);
      Object.assign(p, o.p);
      return { k, x, y, s: o.s ?? 1, f: o.f ?? 1, r: o.r ?? 0, p, g: o.g ?? kind.g, lock: kind.lock };
    });
  }
  const svgBody = (scene, items) => scene.bg() + items.map(itemSvg).join('');

  /* 位置を測るための、見えない下書き用の絵 */
  let ruler;
  const measure = html => {
    if (!ruler) {
      ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ruler.setAttribute('viewBox', '0 0 400 300');
      ruler.setAttribute('aria-hidden', 'true');
      ruler.style.cssText = 'position:fixed;left:-900px;top:0;width:400px;height:300px;visibility:hidden;pointer-events:none';
      document.body.append(ruler);
    }
    ruler.innerHTML = html;
    return ruler.firstElementChild;
  };
  const NONE = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  const join = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
  const boxOf = el => {
    if (el.tagName === 'g') return [...el.children].reduce((o, c) => join(o, boxOf(c)), NONE);
    const b = el.getBBox(), m = el.getCTM(), w = (parseFloat(el.getAttribute('stroke-width')) || 0) / 2; // getBBox は線の太さを含まない
    if (!b.width && !b.height) return NONE;
    b.x -= w; b.y -= w; b.width += w * 2; b.height += w * 2;
    return [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]
      .map(([x, y]) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }))
      .reduce((o, q) => join(o, { x0: q.x, y0: q.y, x1: q.x, y1: q.y }), NONE);
  };
  const partsOf = html => {
    const root = measure(html), out = {};
    if (!root) return { all: NONE, out };
    root.querySelectorAll('[data-p]').forEach(e => (out[e.dataset.p] ??= []).push({ h: e.innerHTML, b: boxOf(e) }));
    return { all: boxOf(root), out };
  };
  const region = (a, b, key) => { // key がなければ部品全体
    const whole = !key || K[a.k].wide?.includes(key);
    const A = partsOf(itemSvg(a)), B2 = partsOf(itemSvg(b));
    let q = NONE;
    if (whole) q = join(A.all, B2.all);
    else for (const k of new Set([...Object.keys(A.out), ...Object.keys(B2.out)])) {
      const u = A.out[k] || [], w = B2.out[k] || [];
      for (let i = 0; i < Math.max(u.length, w.length); i++) if (u[i]?.h !== w[i]?.h) q = join(q, join(u[i]?.b || NONE, w[i]?.b || NONE));
    }
    if (q.x1 < q.x0) return null;
    q = { x0: Math.max(0, q.x0 - 1.5), y0: Math.max(0, q.y0 - 1.5), x1: Math.min(400, q.x1 + 1.5), y1: Math.min(300, q.y1 + 1.5) };
    return q.x1 - q.x0 > 2 && q.y1 - q.y0 > 2 ? q : null;
  };

  function candidates(items, R, level) {
    const out = [];
    items.forEach((it, i) => {
      if (it.lock) return;
      const kind = K[it.k];
      for (const key in kind.v) {
        if (kind.fix?.includes(key)) continue;
        const alt = kind.alt?.[key]?.[it.p[key]] || kind.v[key].filter(x => x !== it.p[key]);
        if (alt.length) out.push({ i, t: 'part', key, to: { p: { ...it.p, [key]: R.pick(alt) } } });
      }
      const g = it.g;
      if (g.includes('x')) out.push({ i, t: 'gone', to: { gone: true } });
      if (g.includes('f')) out.push({ i, t: 'flip', to: { f: -it.f } });
      if (g.includes('s')) out.push({ i, t: 'size', to: { s: it.s * R.pick(level.size) } });
      if (g.includes('r')) out.push({ i, t: 'turn', to: { r: it.r + R.pick([-1, 1]) * level.turn } });
      if (g.includes('m')) out.push({ i, t: 'move', to: { x: it.x + R.pick([-1, 1]) * level.move } });
    });
    return R.shuffle(out);
  }

  /* SVG を画像にする。k は拡大率 */
  const paint = async (body, k = 1, w = 400, h = 300) => {
    const img = new Image(), loaded = new Promise((ok, ng) => { img.onload = ok; img.onerror = ng; });
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">${DEFS}${body}</svg>`);
    await loaded;
    const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
    c.getContext('2d', { willReadFrequently: k === 1 }).drawImage(img, 0, 0, w * k, h * k);
    return c;
  };
  const raster = async (body, w = 400, h = 300) => (await paint(body, 1, w, h)).getContext('2d').getImageData(0, 0, w, h).data;
  const differs = (a, b, o) => Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]) >= 75;
  const visible = (a, b, diffs) => {
    const px = diffs.map(() => 0); let stray = 0;
    for (let y = 0; y < 300; y++) for (let x = 0; x < 400; x++) {
      if (!differs(a, b, (y * 400 + x) * 4)) continue;
      const k = diffs.findIndex(({ q }) => x >= q.x0 - 2 && x <= q.x1 + 2 && y >= q.y0 - 2 && y <= q.y1 + 2);
      if (k < 0) stray++; else px[k]++;
    }
    return { px, stray };
  };

  async function make(scene, level, seed, n) {
    const items = base(scene, seed), R = tools(rng(seed ^ 0x5bd1e995));
    const bodyA = svgBody(scene, items), late = []; // late: 大きすぎて後回しにした候補
    let pool = candidates(items, R, level), strict = true;
    const GAP = 7, cap = { gone: Math.ceil(n * .34), flip: Math.ceil(n * .2), size: Math.ceil(n * .2), turn: Math.ceil(n * .2), move: Math.ceil(n * .2), part: 99 };
    let diffs = [], bodyB, px = [], stray = 0, checked = true;
    const apply = () => svgBody(scene, items.map((it, i) => { const d = diffs.find(o => o.i === i); return d ? { ...it, ...d.to } : it; }));
    const fill = () => {
      while (diffs.length < n) {
        if (!pool.length) { if (!strict) break; strict = false; pool = late; continue; }
        const c = pool.pop(), it = items[c.i];
        if (diffs.some(d => d.i === c.i) || diffs.filter(d => d.t === c.t).length >= cap[c.t]) continue;
        const q = region(it, { ...it, ...c.to }, c.key);
        if (!q) continue;
        const w = q.x1 - q.x0, h = q.y1 - q.y0, big = Math.max(w, h);
        if (big < level.minSize || big > 110) continue;
        if (strict && big > level.soft && R.r() > level.rare) { late.push(c); continue; }
        if (diffs.some(({ q: o }) => q.x0 < o.x1 + GAP && q.x1 > o.x0 - GAP && q.y0 < o.y1 + GAP && q.y1 > o.y0 - GAP)) continue;
        diffs.push({ ...c, q, k: it.k });
      }
    };
    let pixA;
    try { pixA = await raster(bodyA); } catch { checked = false; }
    for (let turn = 0; turn < 40; turn++) {
      fill(); bodyB = apply();
      if (!checked) break;
      ({ px, stray } = visible(pixA, await raster(bodyB), diffs));
      const ok = diffs.filter((_, i) => px[i] >= level.minPx);
      if (ok.length === diffs.length || (!pool.length && !strict)) { if (ok.length < diffs.length) { diffs = ok; bodyB = apply(); } break; }
      diffs = ok;
    }
    return { scene, level, seed, a: bodyA, b: bodyB, px, stray, diffs: diffs.map(d => ({ t: d.t, key: d.key, k: d.k, x: (d.q.x0 + d.q.x1) / 2, y: (d.q.y0 + d.q.y1) / 2, w: d.q.x1 - d.q.x0, h: d.q.y1 - d.q.y0 })) };
  }
  /* ---- 並べて探す問題（1問ぶん） ---- */
  const SHEET = tall => tall ? [300, 420] : [440, 250];
  const cells = (size, tall, R) => {
    const [w, h] = SHEET(tall), [cols, rows] = tall ? size : [size[1], size[0]], cw = w / cols, ch = h / rows, at = R.int(0, cols * rows - 1);
    const pos = i => [n1((i % cols + .5) * cw), n1((Math.floor(i / cols) + .5) * ch)], [x, y] = pos(at);
    return { w, h, cw, ch, at, count: cols * rows, pos, spot: { x, y, w: cw - 6, h: ch - 6 } };
  };
  async function odd(level, seed, tall, used) {
    const R = tools(rng(seed)), g = cells(level.odd, tall, R), bg = '#DDE4F3';
    let best;
    for (let t = 0; t < 60; t++) {
      const k = R.pick(ODD), kind = K[k], p = {};
      if (used.includes(k)) continue;
      for (const key in kind.v) p[key] = R.pick(kind.v[key]);
      const it = { k, x: 0, y: 0, s: 1, f: 1, r: 0, p, g: (kind.g || '').replace(/[xsmr]/g, '') };
      const c = candidates([it], R, level)[0];
      if (!c) continue;
      const alt = { ...it, ...c.to }, q = join(partsOf(itemSvg(it)).all, partsOf(itemSvg(alt)).all);
      const s = Math.min(g.cw * .84 / (q.x1 - q.x0), g.ch * .84 / (q.y1 - q.y0), 1.5);
      const put = (o, x, y) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s.toFixed(3)}) translate(${n1(-(q.x0 + q.x1) / 2)} ${n1(-(q.y0 + q.y1) / 2)})">${itemSvg(o)}</g>`;
      let px = level.oddPx[0];
      try {
        const [a, b] = await Promise.all([it, alt].map(o => raster(B(0, 0, 110, 110, bg) + put(o, 55, 55), 110, 110)));
        px = 0; for (let o = 0; o < a.length; o += 4) if (differs(a, b, o)) px++;
      } catch { /* 画素が読めない環境では確認を省く */ }
      const off = px < level.oddPx[0] ? level.oddPx[0] - px + 1e4 : Math.max(0, px - level.oddPx[1]);
      if (!best || off < best.off) best = { off, px, k, put, it, alt, key: c.key || c.t };
      if (!off) break;
    }
    return { ...g, k: best.k, key: best.key, px: best.px, body: B(0, 0, g.w, g.h, bg) + rep(g.count, i => best.put(i === g.at ? best.alt : best.it, ...g.pos(i))) };
  }
  function kanji(level, seed, tall, used) {
    const R = tools(rng(seed)), g = cells(level.kanji, tall, R), k = R.pick(KANJI[level.id].filter(x => !used.includes(x))), [a, b] = R.shuffle([...k]);
    const size = n1(Math.min(g.cw, g.ch) * .78);
    return { ...g, k, body: B(0, 0, g.w, g.h, '#fff') + rep(g.count, i => { const [x, y] = g.pos(i); return T(x, n1(y + size * .36), size, i === g.at ? b : a, '#24357a'); }) };
  }
  return { make, odd, kanji, paint, thumb: (scene, seed) => svgBody(scene, base(scene, seed)), check: { region, raster, visible, itemSvg, tools, rng } };
})();
