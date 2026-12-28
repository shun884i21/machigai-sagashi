/* 点検用（遊ぶときには使わない）。開発サーバーで開いた画面のコンソールに貼るか、読み込んで使う。
   auditKinds(): 部品×項目×値を総当たりし、印(M)の外まで変わってしまう設定と、変えても見えない設定を探す
   auditPuzzles(n): 全場面×難しさ×間違いの数を n 問ずつ作り、数・位置・見え方を確かめる
   auditOdd(n): 仲間はずれの違いが、難しさに合った大きさかを確かめる */
async function auditKinds(tries = 3) {
  const { region, raster, visible, itemSvg, tools, rng } = Puzzle.check, leak = {}, dull = {};
  let count = 0;
  for (const k in K) {
    const R = tools(rng(k.length * 77 + 5)), kind = K[k];
    for (let t = 0; t < tries; t++) {
      const p = {}; for (const key in kind.v) p[key] = R.pick(kind.v[key]);
      const it = { k, x: 200, y: 200, s: 1, f: 1, r: 0, p }, bg = '<rect width="400" height="300" fill="#7f9f8f"/>';
      const pa = await raster(bg + itemSvg(it));
      for (const key in kind.v) {
        if (kind.fix?.includes(key)) continue;
        for (const v of kind.alt?.[key]?.[p[key]] || kind.v[key]) {
          if (v === p[key]) continue;
          const b = { ...it, p: { ...p, [key]: v } }, q = region(it, b, key); count++;
          const { px, stray } = visible(pa, await raster(bg + itemSvg(b)), q ? [{ q }] : []);
          if (stray > 0) leak[`${k}.${key}`] = Math.max(leak[`${k}.${key}`] || 0, stray);
          if (!(px[0] > 12)) dull[`${k}.${key}`] = (dull[`${k}.${key}`] || 0) + 1;
        }
      }
    }
  }
  return { count, leak, dull };
}
async function auditPuzzles(tries = 6, from = 1, counts = COUNTS) {
  const out = { made: 0, short: [], stray: [], overlap: 0, rows: [], slowest: 0 };
  for (const s of SCENES) for (const l of LEVELS) for (const n of counts) {
    let min = 1e9, wide = 0, all = 0;
    for (let i = 0; i < tries; i++) {
      const t = performance.now(), z = await Puzzle.make(s, l, from + i * 7919, n); out.made++;
      out.slowest = Math.max(out.slowest, Math.round(performance.now() - t));
      if (z.diffs.length < n) out.short.push([s.id, l.id, n, z.diffs.length]);
      if (z.stray) out.stray.push([s.id, l.id, n, z.seed, z.stray]);
      min = Math.min(min, ...z.px);
      z.diffs.forEach((a, x) => { all++; wide += Math.max(a.w, a.h); z.diffs.slice(x + 1).forEach(b => { if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) out.overlap++; }); });
    }
    if (n === 10) out.rows.push(`${s.id}/${l.id} 最小${min}px 平均の大きさ${Math.round(wide / all)}`);
  }
  return out;
}
async function auditOdd(tries = 40) {
  const out = [];
  for (const l of LEVELS) {
    let bad = 0, kinds = new Set(), sum = 0, slow = 0;
    for (let i = 0; i < tries; i++) { const t = performance.now(), z = await Puzzle.odd(l, 77 + i * 7919, i % 2 === 0, []); slow = Math.max(slow, Math.round(performance.now() - t)); kinds.add(z.k); sum += z.px; if (z.px < l.oddPx[0] || z.px > l.oddPx[1]) bad++; }
    out.push(`${l.id} 範囲外${bad} 種類${kinds.size} 平均${Math.round(sum / tries)}px 最長${slow}ms`);
  }
  return out;
}
