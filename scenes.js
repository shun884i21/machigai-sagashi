/* ============================================================
   絵の部品と場面
   - 部品(K)は draw(p) で SVG 文字列を返す。p は見た目の設定
   - v に「とりうる値」を並べると、その項目が自動で間違いの候補になる
   - M('項目名', 絵) で囲んだ部分が、正解の丸をつける場所になる
     (M の中に M を入れない)
   - wide は、変えると部品全体に効く項目。正解の丸も部品全体につける
   - g は部品全体への変化: x=消える f=左右反対 s=大きさ m=位置 r=かたむき
   ============================================================ */
const INK = '#2A2F45';
const SKIN = '#FFD9B8';

const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const O = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const B = (x, y, w, h, f, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const L = (d, c, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const T = (x, y, s, t, f, e = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="700" font-family="'Hiragino Maru Gothic ProN','BIZ UDPGothic','Yu Gothic',sans-serif" ${e}>${t}</text>`;
// 部品が左右反対でも、文字だけは裏返さない（f は部品の向き）
const TF = (f, x, y, s, t, c) => `<g transform="translate(${x} 0) scale(${f} 1)">${T(0, y, s, t, c)}</g>`;
const M = (k, ...c) => `<g data-p="${k}">${c.join('')}</g>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const n1 = v => Math.round(v * 10) / 10;
const shadow = (w, x = 0) => O(x, 0, w, w * 0.16, '#1A2140', 'opacity=".16"');
const shine = (x, y, a, b, rot = -30) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff" opacity=".45" transform="rotate(${rot} ${x} ${y})"/>`;

const star = (x, y, r, f, pts = 5, inner = 0.45) => {
  let d = '';
  for (let i = 0; i < pts * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / pts, q = i % 2 ? r * inner : r;
    d += (i ? 'L' : 'M') + n1(x + Math.cos(a) * q) + ',' + n1(y + Math.sin(a) * q);
  }
  return P(d + 'Z', f, `stroke="${f}" stroke-width="${n1(r * 0.18)}" stroke-linejoin="round"`);
};
const heart = (x, y, s, f) => P(`M${x},${y + s} C${x - s * 1.7},${y - s * .2} ${x - s * .8},${y - s * 1.3} ${x},${y - s * .4} C${x + s * .8},${y - s * 1.3} ${x + s * 1.7},${y - s * .2} ${x},${y + s}Z`, f);

const eyes = (k, d, y, r = 1.6, x = 0, c = INK) => {
  const w = r * 1.5, arc = q => `M${n1(x + q - w)},${y} q${n1(w)},${n1(w * 1.1)} ${n1(w * 2)},0`;
  if (k === 'shut') return L(arc(-d) + arc(d), c, 1.4);
  if (k === 'wink') return C(x - d, y, r, c) + L(arc(d), c, 1.4);
  return C(x - d, y, r, c) + C(x + d, y, r, c);
};
const mouth = (k, y, w, x = 0, c = INK) =>
  k === 'open' ? P(`M${x - w},${y} h${w * 2} a${w},${w * 1.1} 0 0 1 ${-w * 2},0Z`, '#C23A44')
  : k === 'o' ? O(x, y + 1.2, w * .55, w * .7, '#C23A44')
  : k === 'sad' ? L(`M${x - w},${y + w * .6} q${w},${-w * 1.3} ${w * 2},0`, c, 1.4)
  : L(`M${x - w},${y} q${w},${w * 1.4} ${w * 2},0`, c, 1.4);
const cheeks = (d, y, r = 2.2, x = 0) => C(x - d, y, r, '#FF8E7F', 'opacity=".55"') + C(x + d, y, r, '#FF8E7F', 'opacity=".55"');

const RED = '#E4483F', YEL = '#FFC53A', BLU = '#3F7FD6', GRN = '#3FA466', PNK = '#F58CB0', PUR = '#8B62C9', ORG = '#F58B3C', WHT = '#FFFFFF', TEA = '#2FA7A3', NAV = '#2F437F';

/* すべての絵で共有するグラデーション */
const DEFS = `<defs>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6CC3EE"/><stop offset="1" stop-color="#DDF4F3"/></linearGradient>
<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3CB9D3"/><stop offset="1" stop-color="#155C97"/></linearGradient>
<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C2257"/><stop offset="1" stop-color="#6A4A8E"/></linearGradient>
<linearGradient id="gSpace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14153A"/><stop offset="1" stop-color="#3A2F75"/></linearGradient>
<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD6CF"/><stop offset="1" stop-color="#C6E8DF"/></linearGradient>
<linearGradient id="gShop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7A8BE"/><stop offset="1" stop-color="#FCD3DC"/></linearGradient>
<radialGradient id="gBall" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0B0D30" stop-opacity=".42"/></radialGradient>
</defs>`;

const K = {};

/* ---------- 空と自然 ---------- */
K.cloud = { v: { n: [3, 4, 5] }, g: 'xsm', draw: p => M('n',
  p.n === 3 ? O(0, 6, 26, 8, WHT) + C(-8, -1, 11, WHT) + C(9, 0, 9, WHT)
  : p.n === 4 ? O(0, 6, 32, 9, WHT) + C(-15, 0, 10, WHT) + C(0, -7, 14, WHT) + C(16, 0, 10, WHT)
  : O(0, 6, 40, 9, WHT) + C(-24, 0, 9, WHT) + C(-8, -7, 13, WHT) + C(10, -4, 12, WHT) + C(26, 1, 9, WHT)) };

K.sun = { v: { rays: [8, 10, 12], in: [0, 1] }, g: 'm', draw: p => M('rays', rep(p.rays, i => { const a = i / p.rays * 6.283; return L(`M${n1(Math.cos(a) * 22)},${n1(Math.sin(a) * 22)} L${n1(Math.cos(a) * 29)},${n1(Math.sin(a) * 29)}`, '#FFB41F', 3.4); }))
  + C(0, 0, 17, YEL) + M('in', p.in ? C(0, 0, 11, '#FFDD7A') : '') + shine(-6, -9, 5, 2.4) };

K.tree = { v: { c: ['#3E9E58', '#79B843', '#2B8C80'], fruit: [0, 2, 3, 4, 5], fc: [RED, YEL, ORG], hole: [0, 1] }, g: 'x', draw: p => {
  const f = [[-15, -62], [11, -72], [1, -48], [20, -52], [-22, -46]];
  return shadow(24) + P('M-6,0 Q-4,-20 -5,-36 H5 Q4,-20 7,0Z', '#8C5A3A') + P('M1,0 Q2,-20 1,-36 H5 Q4,-20 7,0Z', '#6E4429')
    + M('hole', p.hole ? O(-.5, -18, 2.8, 4, '#4A2C1B') : '')
    + M('c', C(-17, -47, 17, p.c), C(17, -48, 17, p.c), C(0, -64, 21, p.c), C(0, -44, 15, p.c)) + shine(-9, -76, 9, 5)
    + rep(p.fruit, i => M('fruit', C(f[i][0], f[i][1], 4.2, p.fc) + C(f[i][0] - 1.3, f[i][1] - 1.4, 1.2, '#fff', 'opacity=".7"')));
} };

K.pine = { v: { c: ['#2F8A5B', '#4FA85B'], n: [2, 3], top: ['none', 'star'] }, g: 'x', draw: p => shadow(18) + B(-4, -14, 8, 14, '#7A4C30')
  + M('c', P('M0,-46 L22,-12 H-22Z', p.c), P('M0,-62 L18,-32 H-18Z', p.c)) + M('n', p.n > 2 ? P('M0,-78 L14,-52 H-14Z', p.c) : '')
  + M('top', p.top === 'star' ? star(0, p.n > 2 ? -80 : -64, 6, YEL) : '') };

K.flower = { v: { t: ['tulip', 'daisy', 'bell'], c: [RED, YEL, PNK, PUR, WHT], leaf: [1, 2] }, g: 'xs', draw: p => L('M0,0 Q1,-8 0,-15', '#3B8C4A', 2.2)
  + M('leaf', P('M0,-2 Q8,-5 9,-12 Q2,-10 0,-2Z', '#4FA85B')) + M('leaf', p.leaf > 1 ? P('M0,-2 Q-8,-5 -9,-12 Q-2,-10 0,-2Z', '#4FA85B') : '')
  + M('head', p.t === 'tulip' ? P('M-6,-24 L-3,-20 L0,-26 L3,-20 L6,-24 Q8,-13 0,-13 Q-8,-13 -6,-24Z', p.c)
    : p.t === 'daisy' ? rep(7, i => C(n1(Math.cos(i * .9) * 5), n1(-19 + Math.sin(i * .9) * 5), 3.1, p.c)) + C(0, -19, 3, p.c === YEL ? ORG : '#FFB41F')
    : P('M0,-25 Q7,-24 6,-14 L3,-16 L0,-13 L-3,-16 L-6,-14 Q-7,-24 0,-25Z', p.c)) };

K.butterfly = { v: { c: [YEL, ORG, WHT, PUR], d: [0, 1] }, g: 'xfr', draw: p => M('c', O(-6, -4, 6, 5, p.c, 'transform="rotate(25 -6 -4)"'), O(6, -4, 6, 5, p.c, 'transform="rotate(-25 6 -4)"'), C(-4, 4, 3.6, p.c), C(4, 4, 3.6, p.c))
  + M('d', p.d ? C(-7, -4, 2, INK) + C(7, -4, 2, INK) : '') + L('M0,-5 V6', INK, 2.2) + L('M0,-6 Q-2,-11 -5,-11 M0,-6 Q2,-11 5,-11', INK, 1) };

K.bird = { wide: ['c'], v: { c: [BLU, RED, YEL, WHT], w: ['up', 'down'], e: ['open', 'shut'] }, g: 'xf', draw: p => P('M-10,0 L-21,-5 L-19,4Z', p.c) + M('c', O(0, 0, 12, 8.5, p.c), C(9, -6, 7, p.c)) + P('M15,-8 L22,-5 L15,-3Z', ORG)
  + O(1, 3, 7, 4, '#fff', 'opacity=".6"') + M('e', p.e === 'shut' ? L('M8,-7 q2,2 4,0', INK, 1.3) : C(11, -7, 1.6, INK))
  + M('w', p.w === 'up' ? P('M-5,-3 Q-11,-19 3,-22 Q5,-10 5,-2Z', INK, 'opacity=".55"') : P('M-6,0 Q-8,14 -14,16 Q2,18 6,1Z', INK, 'opacity=".55"')) };

/* ---------- 人と動物 ---------- */
const hairBack = (h, c) => h === 'bob' ? P('M-16,-50 a16,17 0 0 1 32,0 v9 q0,4 -5,4 h-22 q-5,0 -5,-4Z', c)
  : h === 'twin' ? C(-17, -50, 6.5, c) + C(17, -50, 6.5, c) + C(0, -54, 14, c)
  : h === 'bun' ? C(0, -70, 6.5, c) + C(0, -54, 14, c) : C(0, -54.5, 13.5, c);
const hairFront = (h, c) => P(h === 'short' ? 'M-13,-53 Q-13,-67 0,-67 Q13,-67 13,-53 L8,-58 L4,-55 L0,-59 L-5,-55 L-8,-58Z' : 'M-13,-52 Q-13,-67 0,-67 Q13,-67 13,-52 Q8,-58 0,-58 Q-8,-58 -13,-52Z', c);
const headgear = h => h === 'cap' ? P('M-13.5,-58 Q-13,-71 0,-71 Q13,-71 13.5,-58Z', RED) + P('M4,-60 H21 Q21,-56 14,-56.5 H4Z', '#B9332D')
  : h === 'straw' ? O(0, -59, 21, 4.5, '#EFCB72') + P('M-11,-60 Q-11,-73 0,-73 Q11,-73 11,-60Z', '#EFCB72') + B(-11, -63, 22, 3.4, RED)
  : h === 'ribbon' ? P('M10,-66 L3,-71 V-61Z M10,-66 L17,-71 V-61Z', RED) + C(10, -66, 2.2, '#B9332D')
  : h === 'mask' ? O(11, -65, 7.5, 8.5, WHT, 'transform="rotate(25 11 -65)"') + P('M5,-72 L4,-79 L10,-74Z M14,-73 L20,-77 L19,-69Z', WHT) + L('M8,-66 l3,1 M13,-64 l3,1', RED, 1.4) + C(11, -60, 1.2, INK) : '';

K.kid = { v: { h: ['bob', 'short', 'twin', 'bun'], hc: ['#3A2723', '#8A5230', '#1E2640'], shirt: [RED, YEL, BLU, WHT, GRN], pat: ['none', 'stripe', 'dot', 'star'], bt: ['skirt', 'pants'], bc: [NAV, PNK, '#7A5B45', TEA], arm: ['up', 'down'], m: ['smile', 'open', 'o'], e: ['open', 'shut'], hat: ['none', 'cap', 'straw', 'ribbon'], sc: [RED, WHT, NAV] },
  fix: ['hc', 'h'], g: 'xf', draw: p => {
    const pc = p.shirt === WHT ? RED : WHT;
    return shadow(16) + hairBack(p.h, p.hc) + B(-7.5, -13, 5, 11, SKIN) + B(2.5, -13, 5, 11, SKIN)
      + M('sc', O(-6, -1.5, 5.4, 2.9, p.sc), O(6, -1.5, 5.4, 2.9, p.sc))
      + L('M-9,-35 L-16,-22', SKIN, 5) + M('sl', L('M-9,-36 L-12.5,-29', p.shirt, 6.5))
      + M('arm', p.arm === 'up' ? L('M9,-35 L19,-48', SKIN, 5) + L('M9,-36 L14,-42', p.shirt, 6.5) : L('M9,-35 L16,-22', SKIN, 5) + L('M9,-36 L12.5,-29', p.shirt, 6.5))
      + M('bt', p.bt === 'skirt' ? P('M-10,-23 H10 L15,-9 Q0,-5 -15,-9Z', p.bc) : P('M-10.5,-23 H10.5 L10,-7 H1.5 L0,-15 L-1.5,-7 H-10Z', p.bc))
      + M('shirt', P('M-9,-40 Q0,-43 9,-40 L11,-19 Q0,-17 -11,-19Z', p.shirt))
      + M('pat', p.pat === 'stripe' ? L('M-9,-34 H9 M-10,-28 H10 M-10.5,-22.5 H10.5', pc, 2) : p.pat === 'dot' ? C(-5, -33, 1.9, pc) + C(4, -30, 1.9, pc) + C(-3, -25, 1.9, pc) + C(6, -23.5, 1.9, pc) : p.pat === 'star' ? star(0, -29, 5, pc === WHT ? YEL : pc) : '')
      + C(0, -52, 13, SKIN) + hairFront(p.h, p.hc) + cheeks(8, -47.5) + M('e', eyes(p.e, 4.8, -51.5, 1.7)) + M('m', mouth(p.m, -46.5, 3)) + M('hat', headgear(p.hat));
  } };

K.yukata = { v: { h: ['bob', 'short', 'bun'], hc: ['#3A2723', '#1E2640'], c: [NAV, WHT, PNK, TEA], pat: ['flower', 'dot', 'stripe'], obi: [RED, YEL, PUR], m: ['smile', 'open', 'o'], hat: ['none', 'mask', 'ribbon'], it: ['fan', 'apple', 'fish', 'none'], fc: [RED, YEL, BLU] },
  fix: ['h', 'hc'], g: 'xf', draw: p => {
    const pc = p.c === WHT || p.c === PNK ? RED : WHT;
    const pat = [[-6, -34], [6, -13], [-5, -10], [7, -33], [0, -4.5]];
    return shadow(16) + hairBack(p.h, p.hc) + O(-5, -1, 5, 2.6, '#8C4A33') + O(6, -1, 5, 2.6, '#8C4A33')
      + M('it', p.it === 'fan' ? L('M19,-30 V-38', '#D9A55B', 2) + C(19, -45, 9, p.fc) + C(19, -45, 4, WHT)
        : p.it === 'apple' ? L('M19,-28 V-42', '#D9A55B', 2) + C(19, -45, 6.5, '#D32F34') + shine(17, -48, 2.4, 1.4)
        : p.it === 'fish' ? L('M19,-29 V-33', WHT, 1.2) + P('M12,-31 Q19,-35 26,-31 L25,-16 Q19,-11 13,-16Z', '#CFF1FB', 'opacity=".9"') + O(18.5, -20, 4, 2.4, RED) + P('M22,-20 L26,-23 V-17Z', RED) : '')
      + M('c', P('M-9,-40 Q0,-43 9,-40 L20,-25 L14,-20 L11,-25 L12,-3 H-12 L-11,-25 L-14,-20 L-20,-25Z', p.c)) + C(-17, -21, 2.8, SKIN) + C(17, -21, 2.8, SKIN)
      + M('pat', p.pat === 'stripe' ? L('M-6,-38 V-4 M0,-37 V-4 M6,-38 V-4', pc, 1.4) : pat.map(([x, y]) => p.pat === 'dot' ? C(x, y, 1.9, pc) : rep(5, i => C(n1(x + Math.cos(i * 1.257) * 1.8), n1(y + Math.sin(i * 1.257) * 1.8), 1.4, pc)) + C(x, y, 1, YEL)).join(''))
      + M('obi', B(-11, -27, 22, 8, p.obi, 1)) + L('M-4,-41 L1,-34 L6,-41', '#fff', 2)
      + C(0, -52, 13, SKIN) + hairFront(p.h, p.hc) + cheeks(8, -47.5) + eyes('open', 4.8, -51.5, 1.7) + M('m', mouth(p.m, -46.5, 3)) + M('hat', headgear(p.hat));
  } };

K.dog = { wide: ['c'], v: { c: ['#D99A55', '#F7EBDC', '#7C5743'], ear: ['down', 'up'], tail: ['up', 'down'], col: [RED, BLU, YEL], tg: [0, 1], sp: [0, 1, 2] }, g: 'xf', draw: p => {
  const d = p.c === '#7C5743' ? '#543828' : '#A9683A';
  return shadow(22) + M('tail', p.tail === 'up' ? L('M-15,-20 Q-26,-22 -23,-35', p.c, 5.5) : L('M-15,-19 Q-25,-17 -27,-7', p.c, 5.5))
    + B(-14, -13, 6, 13, p.c, 2.5) + B(7, -13, 6, 13, p.c, 2.5) + B(-7, -12, 6, 12, d, 2.5, 'opacity=".55"')
    + O(0, -18, 18, 9.5, p.c) + M('sp', p.sp > 0 ? O(-6, -21, 5, 4, d) : '') + M('sp', p.sp > 1 ? O(4, -16, 3.4, 2.8, d) : '')
    + M('col', L('M9,-22 Q14,-16 20,-18', p.col, 3.6)) + C(17, -29, 10.5, p.c) + O(26, -26, 6.5, 4.8, '#FFF3E2') + O(30, -28.5, 2.6, 2.1, INK)
    + M('tg', p.tg ? P('M25,-23 h5 v4 a2.5,2.5 0 0 1 -5,0Z', '#F0647A') : '') + C(18.5, -31, 1.7, INK)
    + M('ear', p.ear === 'down' ? O(10, -29, 4, 8.5, d, 'transform="rotate(12 10 -29)"') : P('M8,-35 L9,-48 L18,-38Z', d));
} };

K.cat = { wide: ['c'], v: { c: ['#F5A64C', '#5A5F74', WHT], pat: ['none', 'stripe', 'patch'], tail: ['up', 'curl'], e: ['open', 'shut', 'wink'], col: [RED, BLU, GRN], ear: [0, 1] }, g: 'xf', draw: p => {
  const d = p.c === WHT ? '#E99A48' : p.c === '#5A5F74' ? '#343849' : '#C26F22', ln = p.c === '#5A5F74' ? '#fff' : INK;
  return shadow(17) + M('tail', p.tail === 'up' ? L('M9,-4 Q26,-4 21,-27', p.c, 5) : L('M9,-4 Q26,-1 23,-11 Q20,-16 16,-11', p.c, 5))
    + P('M-13,0 Q-15,-25 0,-27 Q15,-25 13,0Z', p.c) + O(0, -8, 6, 8, '#fff', 'opacity=".5"') + O(-6, -1, 4.5, 2.6, p.c) + O(6, -1, 4.5, 2.6, p.c)
    + P('M-13,-36 L-12,-51 L-2,-43Z M13,-36 L12,-51 L2,-43Z', p.c) + M('ear', p.ear ? P('M-10.5,-40 L-10,-47 L-5,-43Z M10.5,-40 L10,-47 L5,-43Z', PNK) : '')
    + O(0, -34, 14.5, 11.5, p.c) + M('pat', p.pat === 'stripe' ? L('M0,-45 V-40 M-5,-44 V-40 M5,-44 V-40', d, 2.2) : p.pat === 'patch' ? O(7, -37, 6, 6, d, 'opacity=".85"') : '')
    + M('e', eyes(p.e, 5.6, -34.5, 1.9, 0, ln)) + P('M-1.8,-31 h3.6 L0,-28.8Z', '#E9687E') + L('M0,-29 q-2.4,3 -4.4,.6 M0,-29 q2.4,3 4.4,.6', ln, 1.1)
    + L('M-11,-31 l-7,-1 M-11,-28.5 l-7,1 M11,-31 l7,-1 M11,-28.5 l7,1', ln, .8, 'opacity=".6"') + M('col', L('M-8,-23.5 Q0,-19.5 8,-23.5', p.col, 3.2) + C(0, -20, 2.6, YEL));
} };

K.rabbit = { wide: ['c'], v: { c: [WHT, '#E9CDB4', '#C7B6DE'], ear: ['up', 'bent'], e: ['open', 'shut', 'wink'], bow: ['none', RED, BLU], car: [0, 1] }, g: 'xf', draw: p => shadow(15) + C(12, -6, 4.5, p.c)
  + M('ear', O(-6, -52, 4, 13, p.c, 'transform="rotate(-8 -6 -52)"') + O(-6, -52, 1.8, 9, PNK, 'transform="rotate(-8 -6 -52)"'))
  + M('ear', p.ear === 'up' ? O(6, -52, 4, 13, p.c, 'transform="rotate(8 6 -52)"') + O(6, -52, 1.8, 9, PNK, 'transform="rotate(8 6 -52)"') : P('M3,-43 Q4,-59 10,-57 Q18,-54 19,-41 Q12,-42 10,-48Z', p.c) + P('M10,-54 Q15,-52 17,-44 Q13,-46 10,-54Z', PNK))
  + O(0, -11, 12, 12, p.c) + O(0, -9, 6.5, 8, '#fff', 'opacity=".6"') + O(-7, -1, 5.5, 2.8, p.c) + O(7, -1, 5.5, 2.8, p.c) + C(0, -32, 13, p.c)
  + cheeks(8.5, -28.5) + M('e', eyes(p.e, 5, -33, 1.8)) + P('M-1.7,-30.5 h3.4 L0,-28.4Z', '#E9687E') + mouth('smile', -27.5, 2.2)
  + M('car', p.car ? P('M6,-18 L17,-13 L7,-10Z', ORG) + P('M6,-18 q-4,-3 -5,0 q-3,2 0,4 q0,4 5,3.4Z', GRN) : '')
  + M('bow', p.bow === 'none' ? '' : P('M0,-20 L-8,-24 V-16Z M0,-20 L8,-24 V-16Z', p.bow) + C(0, -20, 2, WHT)) };

K.duck = { wide: ['c'], v: { c: [WHT, YEL], w: ['up', 'down'], bk: [ORG, RED] }, g: 'xf', draw: p => P('M-20,-14 Q-14,0 0,0 Q16,0 15,-12 Q8,-14 -4,-12 Q-14,-10 -20,-14Z', p.c) + C(11, -20, 7.5, p.c) + M('bk', P('M17,-21 L25,-18 L17,-16Z', p.bk)) + C(13, -22, 1.5, INK)
  + M('w', p.w === 'up' ? P('M-8,-9 Q-14,-22 -2,-24 Q4,-15 5,-7Z', '#D9C9A0') : P('M-9,-10 Q-4,-1 6,-7 Q2,-12 -9,-10Z', '#D9C9A0')) };

/* ---------- 公園 ---------- */
K.house = { wide: ['w'], v: { w: ['#FFF1D6', '#F7D0C4', '#D6E8F5'], rf: [RED, BLU, '#7C5BB5'], ch: [0, 1], win: [1, 2], door: ['#8C5A3A', GRN, YEL] }, g: '', draw: p => B(-24, -34, 48, 34, p.w) + B(10, -34, 14, 34, INK, 0, 'opacity=".07"') + M('ch', p.ch ? B(10, -58, 7, 18, '#9A5B45') : '')
  + M('rf', P('M-30,-32 L0,-60 L30,-32Z', p.rf)) + M('door', B(-17, -20, 12, 20, p.door, 1.5)) + C(-8, -10, 1.2, WHT)
  + M('win', B(2, -24, p.win > 1 ? 7 : 15, 10, '#6FB9DB', 1) + (p.win > 1 ? B(12, -24, 7, 10, '#6FB9DB', 1) : '')) + M('at', C(0, -43, 4, '#FFF1D6')) };

K.slide = { v: { c: [YEL, RED, TEA], st: [3, 4, 5], fl: ['none', 'flag'] }, g: 'f', draw: p => shadow(44, 8) + L('M-24,0 V-58 M-12,0 V-58', '#5B6E9C', 3.5) + rep(p.st, i => M('st', L(`M-24,${n1(-8 - i * 40 / (p.st - 1))} H-12`, '#5B6E9C', 3)))
  + M('fl', p.fl === 'flag' ? L('M-24,-72 V-88', '#5B6E9C', 2) + P('M-24,-88 L-10,-83 L-24,-78Z', RED) : '') + B(-26, -60, 18, 5, '#5B6E9C', 2) + L('M-25,-60 V-72 H-12 V-60', '#5B6E9C', 3)
  + M('c', L('M-8,-57 Q12,-44 24,-20 Q32,-5 50,-4', p.c, 9)) + L('M-8,-60 Q14,-48 27,-22 Q34,-9 50,-8', '#fff', 1.6, 'opacity=".55"') };

K.swing = { wide: ['sc'], v: { c: [RED, BLU, GRN], sw: ['l', 'r', 'c'], sc: ['#8C5A3A', YEL] }, g: '', draw: p => {
  const dx = { l: -9, r: 9, c: 0 }[p.sw];
  return shadow(40) + M('c', L('M-34,0 L-27,-62 H27 L34,0 M-20,0 L-27,-62 M20,0 L27,-62', p.c, 4)) + L('M-17,-61 V-18 M-5,-61 V-18', '#6C7488', 1.4) + B(-19, -19, 16, 4, p.sc, 1.5)
    + M('sw', L(`M6,-61 L${6 + dx},-18 M18,-61 L${18 + dx},-18`, '#6C7488', 1.4), B(4 + dx, -19, 16, 4, p.sc, 1.5));
} };

K.bench = { v: { c: ['#B5713F', '#4E8FC7', '#E28A9F'], sl: [2, 3] }, g: '', draw: p => shadow(32) + L('M-24,0 V-13 M24,0 V-13 M-22,-13 V-33 M22,-13 V-33', '#4B4F63', 3.2) + M('c', B(-30, -16, 60, 5, p.c, 1.5), B(-30, -26, 60, 5, p.c, 1.5)) + M('sl', p.sl > 2 ? B(-30, -34, 60, 5, p.c, 1.5) : '') };

K.ball = { v: { t: ['beach', 'soccer', 'star'], c: [RED, BLU, ORG] }, g: 'xsm', draw: p => shadow(10) + M('t', C(0, -10, 10, p.t === 'star' ? p.c : WHT), p.t === 'beach' ? P('M0,-20 Q-9,-10 0,0 A10,10 0 0 1 -7,-17Z', p.c) + P('M0,-20 Q9,-10 0,0 A10,10 0 0 0 9,-14Z', p.c) : p.t === 'soccer' ? P('M0,-15 l5,3.6 -2,5.6 h-6 l-2,-5.6Z', INK) + C(-8, -14, 2, INK) + C(8, -14, 2, INK) + C(0, -1.5, 2, INK) : star(0, -10, 5.5, YEL)) + C(0, -10, 10, 'url(#gBall)') };

K.kite = { v: { c: [RED, PUR, TEA], n: [2, 3, 4], m: ['x', 'ring', 'bar'] }, wide: ['c'], g: 'xr', draw: p => L('M0,20 Q8,32 0,42 Q-7,52 2,62', '#fff', 1.5) + rep(p.n, i => M('n', P(`M${[4, -4, 0, 2][i]},${29 + i * 10} l-6,-3.5 v7Z m0,0 l6,-3.5 v7Z`, [YEL, WHT, PNK, ORG][i])))
  + P('M0,-24 L17,-3 L0,20 L-17,-3Z', p.c) + P('M0,-24 L17,-3 L0,-3Z M0,20 L-17,-3 H0Z', '#fff', 'opacity=".28"') + M('m', p.m === 'ring' ? C(0, -3, 5.5, WHT) : p.m === 'bar' ? L('M-9,-10 H9 M-9,4 H9', '#fff', 2.4) : L('M0,-24 V20 M-17,-3 H17', '#fff', 1.6)) };

K.fountain = { v: { n: [1, 3], c: ['#C9CEDB', '#E3B89A'], top: ['ball', 'heart'] }, g: '', draw: p => shadow(38) + M('c', P('M-36,-14 H36 L30,0 H-30Z', p.c), P('M-17,-30 H17 L11,-23 H-11Z', p.c), B(-4, -26, 8, 14, p.c)) + O(0, -14, 34, 4, '#5FC0E4') + O(0, -30, 15, 2.2, '#5FC0E4')
  + M('n', p.n > 1 ? L('M0,-34 Q-15,-54 -24,-18 M0,-34 Q15,-54 24,-18', '#A9E4F7', 2.6) : '') + L('M0,-32 V-44', '#A9E4F7', 3) + M('top', p.top === 'ball' ? C(0, -48, 4.5, '#7FD0EE') : heart(0, -49, 5, PNK)) };

/* ---------- 海 ---------- */
K.fish = { wide: ['c', 'sh'], v: { c: [ORG, YEL, PNK, '#9BE07A', WHT], sh: ['round', 'long'], st: [0, 1, 2, 3], tl: ['fork', 'fan'], e: ['open', 'shut'], fn: [0, 1] }, g: 'xfs', draw: p => {
  const a = p.sh === 'round' ? 17 : 21, b = p.sh === 'round' ? 13 : 8.5, d = { [ORG]: RED, [YEL]: BLU, [PNK]: PUR, '#9BE07A': '#2C8A5A', [WHT]: '#E4483F' }[p.c];
  return M('tl', p.tl === 'fork' ? P(`M${-a + 4},0 L${-a - 12},-10 L${-a - 6},0 L${-a - 12},10Z`, d) : P(`M${-a + 4},0 Q${-a - 6},-14 ${-a - 11},-8 Q${-a - 7},0 ${-a - 11},8 Q${-a - 6},14 ${-a + 4},0Z`, d))
    + M('fn', p.fn ? P(`M-7,${-b + 2} Q0,${-b - 10} 8,${-b + 3}Z`, d) : '') + O(0, 0, a, b, p.c)
    + rep(p.st, i => { const x = -9 + i * 6, h = n1(b * Math.sqrt(1 - (x / a) ** 2) - 1.2); return M('st', L(`M${x},${-h} Q${x + 2.5},0 ${x},${h}`, d, 2.8)); })
    + P(`M-2,2 Q-9,9 -1,8 Q4,6 -2,2Z`, d, 'opacity=".75"') + shine(0, n1(-b * .6), 7, 1.8, -6)
    + M('e', p.e === 'open' ? C(a - 7, -2.5, 3.2, WHT) + C(a - 6.2, -2.5, 1.7, INK) : L(`M${a - 10},-2.5 q3,2.6 6,0`, INK, 1.5)) + L(`M${a - 5},4 q-2.5,1.6 -4.5,0`, INK, 1.2);
} };

K.octopus = { wide: ['c'], v: { c: ['#E8574A', '#B565C4', '#F28BA8'], m: ['o', 'smile'], e: ['open', 'shut', 'wink'], hat: ['none', 'band'], sp: [0, 3] }, g: 'xf', draw: p => shadow(28) + L('M-14,-14 Q-22,2 -31,-5 M-7,-12 Q-9,2 -17,-1 M7,-12 Q9,2 17,-1 M14,-14 Q22,2 31,-5', p.c, 7)
  + P('M-19,-12 Q-26,-48 0,-49 Q26,-48 19,-12 Q0,-4 -19,-12Z', p.c) + shine(-9, -40, 6, 3.4) + M('sp', p.sp ? C(10, -40, 2.4, '#fff', 'opacity=".55"') + C(15, -34, 1.8, '#fff', 'opacity=".55"') + C(6, -44.5, 1.6, '#fff', 'opacity=".55"') : '')
  + M('e', C(-7, -26, 4.6, WHT) + C(7, -26, 4.6, WHT) + eyes(p.e, 7, -26, 2.3)) + M('m', p.m === 'o' ? O(0, -16, 4, 4.4, '#8C2B3A') + O(0, -16, 2, 2.4, '#4E1522') : mouth('smile', -18, 5))
  + M('hat', p.hat === 'band' ? L('M-20.5,-35 Q0,-41 20.5,-35', WHT, 4.5) + P('M20,-36 l8,-4 -1,5 4,3Z', WHT) : '') };

K.crab = { wide: ['c'], v: { c: ['#E8573F', '#F39A3B', '#4C8FD0'], cl: ['up', 'down'], m: ['smile', 'open', 'sad'], lg: [2, 3] }, g: 'xs', draw: p => shadow(22) + rep(p.lg, i => M('lg', L(`M-13,${-8 + i * 2.6} l-9,${1 + i * 2} M13,${-8 + i * 2.6} l9,${1 + i * 2}`, p.c, 2.6)))
  + M('cl', p.cl === 'up' ? L('M-14,-13 L-22,-21 M14,-13 L22,-21', p.c, 3.4) + P('M-22,-20 Q-32,-24 -28,-35 L-24,-28 L-19,-34 Q-15,-25 -22,-20Z M22,-20 Q32,-24 28,-35 L24,-28 L19,-34 Q15,-25 22,-20Z', p.c) : L('M-14,-13 L-23,-13 M14,-13 L23,-13', p.c, 3.4) + P('M-23,-15 Q-34,-16 -36,-5 L-30,-8 L-28,-1 Q-20,-6 -23,-15Z M23,-15 Q34,-16 36,-5 L30,-8 L28,-1 Q20,-6 23,-15Z', p.c))
  + L('M-6,-19 V-25 M6,-19 V-25', p.c, 2.4) + O(0, -12, 17, 10, p.c) + shine(-6, -18, 5, 2) + C(-6, -26, 3.6, WHT) + C(6, -26, 3.6, WHT) + C(-6, -26, 1.8, INK) + C(6, -26, 1.8, INK) + M('m', mouth(p.m, -11, 4)) };

K.turtle = { v: { c: ['#3E9E58', '#B9743A', '#7B5CB8'], pt: ['hex', 'star', 'line'], e: ['open', 'shut'] }, g: 'xf', draw: p => O(-14, 8, 9, 4, '#8CCB6E', 'transform="rotate(35 -14 8)"') + O(11, 10, 10, 4.4, '#8CCB6E', 'transform="rotate(50 11 10)"') + P('M-24,2 l-9,4 8,3Z', '#8CCB6E')
  + O(29, -3, 9, 7.5, '#8CCB6E') + M('c', P('M-27,4 Q-23,-21 1,-21 Q23,-20 25,4 Q0,11 -27,4Z', p.c)) + M('pt', p.pt === 'hex' ? P('M-6,-14 h11 l5,8 -5,7 h-11 l-5,-7Z', '#fff', 'opacity=".45"') + L('M-11,-6 H-23 M10,-6 H22 M-6,-14 L-9,-19 M5,-14 L8,-19', '#fff', 1.6, 'opacity=".45"') : p.pt === 'star' ? star(0, -7, 8, YEL) : L('M-13,-15 Q-10,-6 -13,4 M0,-19 V5 M13,-15 Q10,-6 13,4', '#fff', 2, 'opacity=".55"'))
  + M('e', p.e === 'open' ? C(31, -5, 1.8, INK) : L('M29,-5 q2.4,2.2 4.6,0', INK, 1.4)) + L('M31,0 q3,1.6 5,-.6', INK, 1.2) };

K.jelly = { wide: ['c'], v: { c: ['#F7B5D3', '#BFE9F7', '#E5C8FF'], n: [3, 4, 5], rim: [0, 1], d: [0, 1] }, g: 'xsm', draw: p => rep(p.n, i => { const x = n1(-12 + i * 24 / (p.n - 1)); return M('n', L(`M${x},2 q-4,8 0,15 q4,7 0,13`, p.c, 2.6, 'opacity=".9"')); })
  + P('M-18,4 Q-20,-21 0,-22 Q20,-21 18,4 Q13,0 9,4 Q4,0 0,4 Q-4,0 -9,4 Q-13,0 -18,4Z', p.c) + shine(-8, -14, 4.5, 2.4) + M('d', p.d ? C(6, -16, 2, WHT) + C(11, -10, 1.6, WHT) + C(1, -18, 1.4, WHT) : '') + M('rim', p.rim ? L('M-17,-4 Q0,-9 17,-4', '#fff', 1.6, 'opacity=".75"') : '') };

K.seastar = { v: { c: ['#F5793B', '#F2668B', YEL], f: [0, 1], n: [5, 6] }, g: 'xr', draw: p => M('n', star(0, -9, 13, p.c, p.n, .5)) + M('f', p.f ? star(0, -9, 5, '#fff', p.n, .5) : C(0, -9, 1.5, WHT) + C(0, -16, 1.2, WHT) + C(-5.6, -11, 1.2, WHT) + C(5.6, -11, 1.2, WHT)) };

K.shell = { v: { c: ['#F9C7D3', '#FFE3A8', '#D8CDF5'], t: ['fan', 'spiral'] }, g: 'xf', draw: p => M('t', p.t === 'fan' ? P('M0,0 L-13,-9 Q-12,-20 0,-20 Q12,-20 13,-9Z', p.c) + L('M0,-1 L-8,-15 M0,-1 V-18 M0,-1 L8,-15', '#A8607A', 1.3) : P('M-14,0 Q-14,-14 0,-16 Q14,-15 13,-6 Q12,0 4,0Z', p.c) + L('M7,-6 Q3,-12 -2,-8 Q-5,-3 1,-2 Q8,-2 10,-8', '#A8607A', 1.5)) };

K.chest = { wide: ['c'], v: { o: [0, 1], c: ['#9A5A2E', '#4F6DB3', '#A8404F'], lk: [YEL, WHT], gem: [RED, TEA, PNK] }, g: 'f', draw: p => shadow(28) + M('o', p.o ? P('M-24,-32 L-28,-46 Q0,-56 28,-46 L24,-32Z', p.c) + L('M-27,-45 Q0,-55 27,-45', YEL, 2.4) + rep(7, i => C(-18 + i * 6, -25 - (i % 2) * 4, 5, YEL)) + C(4, -31, 4.5, p.gem) + C(-9, -31, 3.6, WHT) : P('M-25,-20 Q-26,-38 0,-38 Q26,-38 25,-20Z', p.c) + L('M-14,-21 V-36 M14,-21 V-36', YEL, 3)) + B(-25, -22, 50, 22, p.c, 2) + B(-25, -6, 50, 6, INK, 2, 'opacity=".16"') + L('M-25,-21 H25', YEL, 3) + L('M-14,-19 V-1 M14,-19 V-1', YEL, 3) + M('lk', B(-5, -24, 10, 11, p.lk, 2) + C(0, -18.5, 1.8, INK)) };

K.sub = { wide: ['c'], v: { c: [YEL, '#F0695A', '#8FD16B'], w: [2, 3], pr: ['l', 'r'], fl: [0, 1], pc: [RED, BLU] }, g: 'f', draw: p => M('pr', L(p.pr === 'r' ? 'M-2,-26 V-43 H8' : 'M-2,-26 V-43 H-12', '#5B6E9C', 4)) + P('M-14,-18 L-10,-31 H9 L13,-18Z', p.c) + P('M-14,-18 L-10,-31 H9 L13,-18Z', INK, 'opacity=".14"')
  + M('pc', P('M-36,-14 L-50,-20 V20 L-36,14Z', p.pc)) + L('M-52,-9 V9', '#5B6E9C', 5) + O(0, 0, 42, 21, p.c) + P('M-41,5 Q0,14 41,5 Q34,21 0,21 Q-34,21 -41,5Z', INK, 'opacity=".14"') + shine(-8, -14, 16, 2.6, -3)
  + rep(p.w, i => M('w', C(-18 + i * 17, -2, 7, '#5B6E9C') + C(-18 + i * 17, -2, 5, '#CFF1FB'))) + M('fl', p.fl ? P('M36,-6 L42,-9 V8 L36,5Z', '#FFF3B0') : '') };

K.weed = { v: { c: ['#2FA66A', '#7FBF3F', '#C75A7E'], n: [2, 3, 4] }, g: 'xf', draw: p => rep(p.n, i => { const x = -9 + i * 7, h = [44, 58, 36, 28][i]; return M(i < 2 ? 'c' : 'n', L(`M${x},0 q-7,${-h / 4} 0,${-h / 2} q7,${-h / 4} 0,${-h / 2}`, p.c, 5.5)); }) };

K.coral = { wide: ['c'], v: { c: ['#F2698B', '#F7A04B', '#B58AE8'], b: [3, 4, 5] }, g: 'xf', draw: p => shadow(18) + L('M0,-2 V-24 M0,-10 Q-13,-12 -13,-28 M0,-14 Q12,-16 12,-34', p.c, 7) + M('b', p.b > 3 ? L('M0,-22 V-43', p.c, 6) : '') + M('b', p.b > 4 ? L('M-13,-20 Q-23,-20 -23,-33', p.c, 5) : '') + C(-13, -26, 1.6, '#fff', 'opacity=".6"') + C(12, -31, 1.6, '#fff', 'opacity=".6"') };

K.bubbles = { v: { n: [2, 3, 4] }, g: 'xm', draw: p => rep(p.n, i => { const [x, y, r] = [[0, 0, 6], [8, -13, 4], [-3, -22, 3], [6, -30, 2.4]][i]; return M('n', C(x, y, r, '#E3FAFF', 'fill-opacity=".35" stroke="#E3FAFF" stroke-width="1.4"') + C(n1(x - r * .35), n1(y - r * .35), n1(r * .25), WHT)); }) };

K.whale = { wide: ['c'], v: { c: ['#3E6FB0', '#5B7F92'], sp: [0, 1], e: ['open', 'shut'] }, g: 'f', draw: p => M('sp', p.sp ? L('M18,-22 V-32 Q18,-41 9,-38 M18,-32 Q18,-41 27,-38', '#D9F6FF', 3) : '') + P('M-34,2 Q-52,-4 -56,-20 Q-46,-20 -44,-13 Q-41,-22 -31,-24 Q-33,-12 -26,-8Z', p.c) + P('M-36,4 Q-18,-24 14,-24 Q45,-22 44,2 Q42,20 10,20 Q-22,20 -36,4Z', p.c)
  + P('M43,6 Q38,20 10,20 Q-8,20 -21,14 Q12,14 43,6Z', '#E8F4F7') + P('M2,8 Q0,22 -10,24 Q-10,12 -5,6Z', p.c) + P('M2,8 Q0,22 -10,24 Q-10,12 -5,6Z', INK, 'opacity=".2"') + M('e', p.e === 'open' ? C(28, -3, 2.4, INK) : L('M25,-3 q3,2.6 6,0', INK, 1.6)) + cheeks(0, 3, 2.6, 33) };

/* ---------- 部屋 ---------- */
K.window = { v: { sky: ['day', 'dusk', 'night'], cur: [RED, YEL, BLU, WHT], th: ['cloud', 'bird', 'none'] }, fix: ['sky'], g: '', draw: p => B(-34, -30, 68, 60, WHT, 3) + B(-30, -26, 60, 52, { day: '#7CCBF0', dusk: '#F7A46B', night: '#2B3472' }[p.sky], 1)
  + (p.sky === 'night' ? C(14, -13, 6, '#FFE9A3') : p.sky === 'dusk' ? C(12, 12, 8, '#F2604B') : C(14, -13, 7, YEL)) + M('th', p.th === 'cloud' ? O(-13, 13, 11, 4, WHT) + C(-14, 9, 5, WHT) : p.th === 'bird' ? L('M-20,-9 q4,-5 7,0 q4,-5 7,0', p.sky === 'night' ? WHT : INK, 2) : '')
  + L('M0,-26 V26 M-30,0 H30', WHT, 3) + M('cur', P('M-39,-34 H-14 Q-18,-4 -33,4 Q-29,18 -31,33 H-39Z M39,-34 H14 Q18,-4 33,4 Q29,18 31,33 H39Z', p.cur)) + L('M-43,-34 H43', '#8C5A3A', 4) };

K.clock = { v: { t: ['3:00', '9:00', '6:00', '1:30', '10:10', '8:20'], c: [RED, NAV, YEL], pd: ['l', 'r'] }, g: '', draw: p => {
  const [h, m] = p.t.split(':').map(Number), a = (h % 12 + m / 60) * Math.PI / 6, b = m * Math.PI / 30;
  return M('pd', L(`M0,14 L${p.pd === 'l' ? -8 : 8},31`, '#8C5A3A', 2.2) + C(p.pd === 'l' ? -8 : 8, 32, 4.5, YEL)) + M('c', C(0, 0, 19, p.c)) + C(0, 0, 15, WHT) + rep(12, i => C(n1(Math.sin(i * .5236) * 12.4), n1(-Math.cos(i * .5236) * 12.4), i % 3 ? .7 : 1.3, INK))
    + M('t', L(`M0,0 L${n1(Math.sin(a) * 6.5)},${n1(-Math.cos(a) * 6.5)}`, INK, 2.6) + L(`M0,0 L${n1(Math.sin(b) * 10.5)},${n1(-Math.cos(b) * 10.5)}`, INK, 1.7)) + C(0, 0, 1.8, RED);
} };

K.picture = { v: { t: ['mt', 'boat', 'heart', 'flower'], f: ['#C98A3E', INK, WHT] }, g: 'xr', draw: p => M('f', B(-19, -15, 38, 30, p.f, 1.5)) + M('t', B(-15, -11, 30, 22, '#D9F0F5') + (p.t === 'mt' ? P('M-15,11 L-5,-5 L2,5 L7,-1 L15,11Z', '#4E8FC7') + P('M-5,-5 l-3.4,5.4 3.4,-1.4 3,1.6Z', WHT) : p.t === 'boat' ? P('M-15,5 H15 V11 H-15Z', BLU) + P('M-8,2 H9 L6,7 H-5Z', RED) + P('M0,-9 L8,0 H0Z', ORG) : p.t === 'heart' ? heart(0, 0, 7, RED) : rep(6, i => C(n1(Math.cos(i * 1.047) * 4.6), n1(Math.sin(i * 1.047) * 4.6), 3.2, PNK)) + C(0, 0, 3, YEL))) };

K.book = { v: { c: [RED, BLU, YEL, GRN, PUR, ORG, WHT], b: [0, 1, 2], h: [20, 24] }, g: 'x', draw: p => M('h', B(-4, -p.h, 8, p.h, p.c, .8)) + rep(p.b, i => M('b', B(-4, -p.h + 4 + i * 5, 8, 2, p.c === WHT || p.c === YEL ? INK : WHT))) };

K.lamp = { v: { c: [YEL, RED, TEA], pt: ['none', 'dot', 'line'], on: [0, 1] }, g: '', draw: p => shadow(15) + M('on', p.on ? P('M-15,-66 L-29,-20 H29 L15,-66Z', '#FFF3B0', 'opacity=".55"') : '') + L('M0,-2 V-68', '#6C5A50', 3) + O(0, -2, 12, 3, '#6C5A50') + M('c', P('M-10,-92 H10 L18,-66 H-18Z', p.c)) + M('pt', p.pt === 'dot' ? C(-7, -74, 2.4, WHT) + C(3, -83, 2.4, WHT) + C(9, -72, 2.4, WHT) : p.pt === 'line' ? L('M-5,-91 L-9,-67 M5,-91 L9,-67', WHT, 2) : '') };

K.sofa = { v: { c: ['#E8705C', '#4C86C6', '#6BAF6E'], lg: ['#8C5A3A', INK], bt: [0, 3] }, fix: ['c'], g: '', draw: p => shadow(58) + M('lg', B(-46, -7, 7, 7, p.lg), B(39, -7, 7, 7, p.lg)) + B(-46, -52, 92, 40, p.c, 9) + B(-46, -52, 92, 40, INK, 9, 'opacity=".12"') + M('bt', p.bt ? C(-22, -40, 2, WHT) + C(0, -40, 2, WHT) + C(22, -40, 2, WHT) : '') + B(-42, -28, 84, 18, p.c, 5) + L('M0,-27 V-12', INK, 1.4, 'opacity=".25"') + B(-56, -38, 17, 32, p.c, 7) + B(39, -38, 17, 32, p.c, 7) + shine(-48, -33, 5, 2, 0) + shine(47, -33, 5, 2, 0) };

K.cushion = { v: { c: [YEL, WHT, PUR, TEA], m: ['star', 'heart', 'x', 'none'] }, g: 'xr', draw: p => M('c', P('M-12,-23 Q0,-20 12,-23 Q10,-11 12,0 Q0,-3 -12,0 Q-10,-11 -12,-23Z', p.c)) + M('m', p.m === 'star' ? star(0, -11, 5, RED) : p.m === 'heart' ? heart(0, -11, 4.6, RED) : p.m === 'x' ? L('M-5,-16 L5,-7 M5,-16 L-5,-7', RED, 2) : '') };

K.table = { v: { c: ['#C98A4B', '#8C5A3A'] }, fix: ['c'], g: '', draw: p => shadow(44) + B(-34, -34, 5, 34, p.c) + B(29, -34, 5, 34, p.c) + B(-44, -40, 88, 7, p.c, 3) + B(-44, -35, 88, 2.4, INK, 1, 'opacity=".22"') };

K.mug = { wide: ['c'], v: { c: [RED, BLU, WHT, GRN], st: [0, 1], m: ['none', 'heart', 'line'] }, g: 'xf', draw: p => L('M7,-12 q8,0 7,5 q-1,4 -7,3', p.c, 2.6) + M('c', B(-8, -16, 16, 16, p.c, 2.5)) + M('m', p.m === 'heart' ? heart(0, -8, 3.4, p.c === WHT ? RED : WHT) : p.m === 'line' ? L('M-7,-10 H7 M-7,-6 H7', p.c === WHT ? BLU : WHT, 1.6) : '') + M('st', p.st ? L('M-3,-20 q-3,-4 0,-7 q3,-4 0,-7 M4,-20 q-3,-4 0,-7', '#fff', 1.8, 'opacity=".95"') : '') };

K.fruits = { v: { a: [RED, GRN], bn: [0, 1], gr: [0, 1], bc: [WHT, TEA] }, g: '', draw: p => M('bn', p.bn ? P('M-12,-11 Q-14,-27 -3,-29 Q-7,-19 -1,-11Z', YEL) : '') + M('gr', p.gr ? C(8, -17, 3.6, PUR) + C(13, -14, 3.6, PUR) + C(12, -20, 3.6, PUR) + C(16, -18, 3, PUR) : '') + M('a', C(0, -15, 7, p.a)) + L('M0,-21 q1,-4 3,-4', '#6E4429', 1.6) + M('bc', P('M-19,-12 H19 Q17,0 8,0 H-8 Q-17,0 -19,-12Z', p.bc)) };

K.plant = { v: { n: [4, 5, 6], pc: [WHT, ORG, BLU], pt: ['none', 'zig'], fl: [0, 1] }, g: '', draw: p => { const a = [-60, -25, 10, 45, -80, 72]; return shadow(16) + rep(p.n, i => M('n', `<g transform="translate(0 -24) rotate(${a[i]})">${P('M0,0 Q-10,-20 0,-40 Q10,-20 0,0Z', i % 2 ? '#3E9E58' : '#2B8C60')}${L('M0,-4 V-32', '#fff', 1, 'opacity=".3"')}</g>`)) + M('fl', p.fl ? C(3, -60, 5.5, PNK) + C(3, -60, 2.2, YEL) : '') + M('pc', P('M-14,-26 H14 L10,0 H-10Z', p.pc)) + M('pt', p.pt === 'zig' ? L('M-11,-13 l4,-5 4,5 4,-5 4,5 4,-5 2,3', p.pc === WHT ? RED : WHT, 1.9) : ''); } };

K.car = { v: { c: [RED, YEL, BLU, GRN], w: [INK, WHT], num: ['1', '3', '7'], tp: [0, 1] }, g: 'xf', draw: (p, f = 1) => shadow(24) + M('tp', p.tp ? B(-9, -30, 12, 4, '#8C5A3A', 1) + B(-6, -35, 7, 5, WHT, 1) : '') + M('c', P('M-23,-5 V-13 Q-22,-16 -15,-16 L-10,-26 H6 L13,-16 Q23,-15 23,-9 V-5Z', p.c)) + P('M-7,-23.5 H-3 V-16.5 H-11Z M0,-23.5 H4.6 L9,-16.5 H0Z', '#CFF1FB') + M('w', C(-12, -5, 5, p.w), C(12, -5, 5, p.w)) + C(-12, -5, 2, '#9AA3B5') + C(12, -5, 2, '#9AA3B5') + C(-1, -10, 4.4, WHT) + M('num', TF(f, -1, -7.4, 7.5, p.num, INK)) + C(21, -11, 1.8, '#FFF3B0') };

K.robot = { wide: ['c'], v: { c: ['#8FB2D6', '#F0A35E', '#A8D08D'], an: ['one', 'two'], e: ['round', 'square'], bt: [2, 3], arm: ['up', 'down'], m: ['smile', 'flat'] }, g: 'xf', draw: p => shadow(17) + B(-10, -9, 7, 9, '#5B6478', 1.5) + B(3, -9, 7, 9, '#5B6478', 1.5) + M('arm', p.arm === 'up' ? L('M13,-24 L23,-34', '#5B6478', 4) + C(24, -35, 3.6, p.c) : L('M13,-24 L22,-14', '#5B6478', 4) + C(23, -13, 3.6, p.c)) + L('M-13,-24 L-22,-14', '#5B6478', 4) + C(-23, -13, 3.6, p.c)
  + M('an', p.an === 'one' ? L('M0,-51 V-59', '#5B6478', 2) + C(0, -60, 3, RED) : L('M-6,-51 L-9,-59 M6,-51 L9,-59', '#5B6478', 2) + C(-9, -60, 2.6, RED) + C(9, -60, 2.6, RED)) + B(-14, -31, 28, 23, p.c, 4) + B(-12.5, -52, 25, 20, p.c, 5) + B(-9, -48, 18, 12, '#24304F', 3)
  + M('e', p.e === 'round' ? C(-4, -43.5, 2.3, '#8FF3E0') + C(4, -43.5, 2.3, '#8FF3E0') : B(-6.4, -46, 4.6, 4.6, '#8FF3E0') + B(1.8, -46, 4.6, 4.6, '#8FF3E0')) + M('m', p.m === 'smile' ? L('M-3,-39 q3,2.4 6,0', '#8FF3E0', 1.3) : L('M-3,-38.5 h6', '#8FF3E0', 1.3)) + rep(p.bt, i => M('bt', C(-6 + i * 6, -20, 2.2, [RED, YEL, WHT][i]))) };

K.teddy = { wide: ['c'], v: { c: ['#B9794A', '#F2D3A8', '#8A6A5A'], bow: [RED, BLU, YEL], e: ['open', 'shut', 'wink'], bl: ['none', 'heart'] }, g: 'xf', draw: p => shadow(18) + O(-11, -5, 7, 6, p.c) + O(11, -5, 7, 6, p.c) + C(-11, -4, 3, '#FBE6CC') + C(11, -4, 3, '#FBE6CC') + O(-14, -19, 4.6, 8, p.c, 'transform="rotate(30 -14 -19)"') + O(14, -19, 4.6, 8, p.c, 'transform="rotate(-30 14 -19)"') + O(0, -15, 12.5, 13, p.c) + O(0, -13, 7.5, 8.5, '#FBE6CC') + M('bl', p.bl === 'heart' ? heart(0, -13, 4.4, RED) : '')
  + C(-10, -46, 5.4, p.c) + C(10, -46, 5.4, p.c) + C(-10, -46, 2.6, '#FBE6CC') + C(10, -46, 2.6, '#FBE6CC') + O(0, -37, 14, 12, p.c) + O(0, -33, 6, 4.8, '#FBE6CC') + O(0, -35, 2.4, 1.8, INK) + L('M0,-33.5 v1.6 q-2,1.6 -3,0 M0,-32 q2,1.6 3,0', INK, 1) + M('e', eyes(p.e, 6, -39, 1.7)) + M('bow', P('M0,-25 L-8,-29 V-21Z M0,-25 L8,-29 V-21Z', p.bow) + C(0, -25, 2, WHT)) };

K.blocks = { v: { a: ['A', 'R', 'H'], b: ['B', '8', 'E'], c: [RED, BLU, GRN], top: ['tri', 'dome'] }, g: '', draw: p => shadow(22) + B(-20, -19, 19, 19, YEL, 2) + M('c', B(1, -19, 19, 19, p.c, 2)) + B(-17.5, -16.5, 14, 14, WHT, 1) + B(3.5, -16.5, 14, 14, WHT, 1) + M('a', T(-10.5, -4.6, 12, p.a, INK)) + M('b', T(10.5, -4.6, 12, p.b, INK)) + M('top', p.top === 'tri' ? P('M-10,-20 H10 L0,-36Z', PUR) : P('M-10,-20 a10,11 0 0 1 20,0Z', PUR)) };

K.calendar = { v: { d: ['1', '3', '5', '8', '12', '24', '31'], c: [RED, GRN, BLU] }, g: '', draw: p => B(-14, -17, 28, 35, WHT, 1.5) + M('c', B(-14, -17, 28, 9, p.c, 1.5)) + C(-7, -17, 1.6, INK) + C(7, -17, 1.6, INK) + M('d', T(0, 11, 17, p.d, INK)) };

/* ---------- おまつり ---------- */
K.moon = { v: { t: ['full', 'cres'] }, g: '', draw: p => M('t', p.t === 'full' ? C(0, 0, 15, '#FFE9A3') + C(5, 4, 3, '#F0CF74') + C(-6, 6, 2, '#F0CF74') : P('M4,-15 A15,15 0 1 0 14,7 A12,12 0 0 1 4,-15Z', '#FFE9A3')) };

K.firework = { v: { c: [RED, YEL, TEA, PNK], n: [8, 12], in: [0, 1] }, g: 's', draw: p => M('n', rep(p.n, i => { const a = i / p.n * 6.283, x = Math.cos(a), y = Math.sin(a); return L(`M${n1(x * 12)},${n1(y * 12)} L${n1(x * 21)},${n1(y * 21)}`, p.c, 3) + C(n1(x * 27), n1(y * 27), 1.8, WHT); })) + M('in', p.in ? rep(6, i => C(n1(Math.cos(i * 1.047) * 6), n1(Math.sin(i * 1.047) * 6), 1.9, YEL)) : C(0, 0, 3, WHT)) };

K.lantern = { v: { c: [RED, WHT, ORG, PNK], ch: ['祭', '夏', '光', '大'], ts: [0, 1] }, g: 'xs', draw: p => L('M0,-19 V-14', INK, 1.6) + M('ts', p.ts ? L('M0,14 V22 M-2.4,15 V21 M2.4,15 V21', YEL, 1.4) : '') + M('c', O(0, 0, 11.5, 13, p.c)) + L('M-10,-5 Q0,-2.6 10,-5 M-10,5 Q0,7.4 10,5', INK, .8, 'opacity=".28"') + B(-6, -15, 12, 3.4, INK, 1) + B(-6, 11.6, 12, 3.4, INK, 1) + M('ch', T(0, 4.6, 12.5, p.ch, p.c === WHT ? RED : INK)) };

K.stallBack = { v: {}, g: '', lock: 1, draw: () => shadow(56) + B(-46, -92, 92, 68, '#4B3260') + B(-50, -100, 5, 100, '#A8703F') + B(45, -100, 5, 100, '#A8703F') };
K.stall = { v: { c: [RED, BLU, GRN, ORG], sg: ['たこやき', 'かきごおり', 'わたあめ', 'りんごあめ'], sc: [WHT, YEL], bl: [0, 1] }, g: '',
  alt: { sg: { たこやき: ['たこやぎ', 'たいやき', 'たこせき'], かきごおり: ['かきこおり', 'かぎごおり', 'かきごおい'], わたあめ: ['わたしめ', 'わたまめ', 'ねたあめ'], りんごあめ: ['りんごまめ', 'いんごあめ', 'りんごあぬ'] } }, draw: p =>
  M('bl', p.bl ? C(-38, -82, 5, '#FFF3B0') + C(38, -82, 5, '#FFF3B0') : '') + M('c', rep(8, i => P(`M${-54 + i * 13.5},-112 h13.5 v20 a6.75,6 0 0 1 -13.5,0Z`, i % 2 ? WHT : p.c))) + B(-55, -114, 110, 4, '#A8703F', 1)
  + B(-52, -32, 104, 32, '#C98A4B', 1) + B(-55, -35, 110, 6, '#E3A966', 1.5) + B(-52, -5, 104, 5, INK, 0, 'opacity=".18"') + M('sc', B(-41, -25, 82, 18, p.sc, 2)) + M('sg', T(0, -10.8, 14.5, p.sg, '#C2302B')) };

K.kakigori = { v: { c: [RED, '#4DB8E8', '#7CCB4A', YEL], sp: ['l', 'r'], ch: [0, 1] }, g: 'xs', draw: p => M('sp', L(p.sp === 'r' ? 'M5,-20 L11,-31' : 'M-5,-20 L-11,-31', WHT, 2)) + P('M-9,-11 Q-9,-27 0,-28 Q9,-27 9,-11Z', WHT) + M('c', P('M-8.4,-17 Q-7,-27 0,-28 Q7,-27 8.4,-17 Q5,-14 3,-18 Q0,-13 -3,-18 Q-6,-14 -8.4,-17Z', p.c)) + M('ch', p.ch ? C(0, -30, 3, '#D32F34') : '') + P('M-10,-12 H10 L7,0 H-7Z', '#BFE6F5') + L('M-8.6,-7 H8.6', BLU, 1.6) };
K.candy = { v: { c: ['#D32F34', '#FF9D3C', '#A6D64B'], w: [0, 1] }, g: 'x', draw: p => L('M0,0 V-14', '#E9C88A', 2.4) + M('c', C(0, -19, 8, p.c)) + shine(-3, -22, 2.6, 1.5) + M('w', p.w ? P('M-4,-10 L4,-10 L0,-13Z', WHT) + P('M-5,-8 h10 l-2,-3 h-6Z', PNK) : '') };
K.wata = { v: { c: [PNK, WHT, '#BFE6F5'] }, g: 'xs', draw: p => L('M0,0 V-14', '#E9C88A', 2.4) + M('c', C(-5, -18, 7, p.c), C(5, -18, 7, p.c), C(0, -25, 8, p.c)) + shine(-3, -28, 3, 1.6) };
K.tako = { v: { n: [3, 4, 5], pk: [0, 1] }, g: '', draw: p => rep(p.n, i => M('n', C(-14 + i * 7, -8, 4.6, '#B9713A') + O(-14 + i * 7, -10.4, 3.4, 1.8, '#7A3F22'))) + M('pk', p.pk ? L('M12,-10 L19,-22', '#F2D9A8', 1.8) : '') + P('M-21,-6 H21 L16,0 H-16Z', '#EBC98F') };
K.fox = { v: { c: [WHT, YEL, RED], e: ['open', 'shut'], mk: [0, 1] }, g: 'xr', draw: p => M('c', P('M-11,-6 L-12,-20 L-4,-13 H4 L12,-20 L11,-6 Q9,6 0,11 Q-9,6 -11,-6Z', p.c)) + P('M-10,-9 L-10,-16 L-6,-12Z M10,-9 L10,-16 L6,-12Z', '#E4483F') + M('e', p.e === 'open' ? L('M-7,-4 l5,2 M7,-4 l-5,2', INK, 2.2) : L('M-7,-3 q2.5,2.4 5,0 M2,-3 q2.5,2.4 5,0', INK, 1.5)) + M('mk', p.mk ? C(0, -8, 2, p.c === RED ? YEL : RED) : '') + L('M-6,3 l-4,-1 M6,3 l4,-1', p.c === RED ? WHT : RED, 1.4) + C(0, 6, 1.8, INK) };
K.drum = { v: { c: ['#C2302B', NAV], mk: ['tomoe', 'star', 'moon'], st: [0, 1] }, g: '', draw: p => shadow(24) + L('M-15,0 L-6,-14 M15,0 L6,-14', '#6E4429', 5) + M('c', P('M-24,-44 Q-31,-27 -24,-11 H24 Q31,-27 24,-44Z', p.c)) + rep(5, i => C(-18 + i * 9, -13.5, 1.3, YEL)) + O(0, -28, 17, 17, '#FFF1D6') + L('M-17,-28 a17,17 0 0 1 34,0', INK, 1.4, 'opacity=".3"') + M('mk', p.mk === 'star' ? star(0, -27, 8, INK) : p.mk === 'moon' ? P('M3,-37 A9.5,9.5 0 1 0 9,-23 A8,8 0 0 1 3,-37Z', INK) : rep(3, i => `<g transform="rotate(${i * 120} 0 -28)">${C(0, -34, 3.8, INK)}${L('M3,-35 q4,3 2,8', INK, 2)}</g>`)) + M('st', p.st ? L('M-10,-50 L10,-44 M10,-51 L-10,-44', '#E9C88A', 3) : '') };
K.tub = { v: { n: [2, 3, 4], c: ['#4FB3DE', '#7ED0B0'], po: [0, 1], b: [0, 1] }, g: '', draw: p => shadow(36) + B(-34, -18, 68, 18, WHT, 6) + O(0, -18, 34, 9, WHT) + M('c', O(0, -17.5, 30, 7, p.c)) + rep(p.n, i => { const [x, y, f] = [[-15, -19, 1], [8, -15, -1], [-2, -21, 1], [20, -19, 1]][i]; return M('n', O(x, y, 4.6, 2.5, i === 1 ? INK : RED) + P(`M${x - 4 * f},${y} l${-5 * f},-3 v6Z`, i === 1 ? INK : RED)); }) + M('b', p.b ? L('M-26,-7 q5,-4 10,0 q5,4 10,0', BLU, 1.8) : '') + M('po', p.po ? L('M24,-20 L33,-31', '#F2D9A8', 2.6) + O(21, -19, 6, 4, WHT, 'stroke="#F58CB0" stroke-width="1.8"') : '') };
K.pinwheel = { v: { c: [RED, YEL, TEA], d: [WHT, PNK] }, g: 'xf', draw: p => L('M0,0 V-26', '#E9C88A', 2.4) + M('c', rep(4, i => `<g transform="translate(0 -28) rotate(${i * 90 + 20})">${P('M0,0 L0,-12 Q10,-10 9,-3Z', i % 2 ? p.d : p.c)}</g>`)) + C(0, -28, 1.8, INK) };

/* ---------- うちゅう ---------- */
K.star = { v: { n: [4, 5], c: ['#FFE07A', '#9BE8FF', '#FFB3D1'] }, g: 'xs', draw: p => M('n', star(0, 0, 7, p.c, p.n, p.n === 4 ? .32 : .46)) };
K.planet = { wide: ['c'], v: { c: ['#F2885C', '#5BB7E8', '#9ED66B', '#D585DB'], rg: [0, 1], rc: ['#FFE07A', '#F6F1FF'], pt: ['band', 'spot', 'none'] }, g: 'xs', draw: p => {
  const ring = s => L(s ? 'M-32,5 Q-30,14 0,9 Q31,2 33,-7' : 'M-32,5 Q-33,-3 -18,-5 M33,-7 Q33,-13 18,-10', p.rc, 4);
  return (p.rg ? M('rg', ring(0)) : M('rg')) + C(0, 0, 20, p.c) + M('pt', p.pt === 'band' ? P('M-19,-6 Q0,-1 19,-7 L20,-2 Q0,4 -20,-1Z M-18,8 Q0,13 18,8 L15,13 Q0,17 -14,13Z', '#fff', 'opacity=".42"') : p.pt === 'spot' ? C(-7, -7, 4.5, INK, 'opacity=".25"') + C(7, 3, 6, INK, 'opacity=".25"') + C(-5, 11, 3, INK, 'opacity=".25"') : '') + C(0, 0, 20, 'url(#gBall)') + (p.rg ? M('rg', ring(1)) : M('rg'));
} };
K.earth = { v: { cl: [0, 1], is: [0, 1] }, g: '', draw: p => C(0, 0, 25, '#3D9BE0') + P('M-20,-14 Q-12,-24 0,-21 Q3,-14 -5,-10 Q-4,-2 -13,-1 Q-22,-3 -20,-14Z M6,-8 Q16,-14 22,-6 Q24,6 14,14 Q6,12 9,3 Q3,-2 6,-8Z M-10,8 Q-3,7 -2,14 Q-5,21 -10,19 Q-15,13 -10,8Z', '#6CC265') + M('cl', p.cl ? O(-11, 3, 10, 2.6, WHT) + O(9, -15, 9, 2.4, WHT) : '') + M('is', p.is ? O(1, 6, 4.4, 2.6, '#6CC265') : '') + C(0, 0, 25, 'url(#gBall)') };
K.rocket = { wide: ['c'], v: { c: [RED, BLU, TEA, ORG], w: [1, 2], fl: ['big', 'small'], wc: ['#9BE8FF', YEL], ln: [0, 1] }, g: 'xr', draw: p => M('fl', p.fl === 'big' ? P('M-9,30 Q-14,44 0,62 Q14,44 9,30Z', '#FF8A2B') + P('M-5,30 Q-7,40 0,50 Q7,40 5,30Z', '#FFE07A') : P('M-7,30 Q-9,38 0,45 Q9,38 7,30Z', '#FFE07A'))
  + P('M-14,8 Q-27,16 -25,33 L-13,27Z M14,8 Q27,16 25,33 L13,27Z', p.c) + P('M0,-46 Q18,-24 15,12 L11,30 H-11 L-15,12 Q-18,-24 0,-46Z', '#F4F6FB') + P('M3,-42 Q18,-22 15,12 L11,30 H3Z', INK, 'opacity=".1"') + M('c', P('M0,-46 Q10,-34 13.4,-21 H-13.4 Q-10,-34 0,-46Z', p.c)) + M('ln', p.ln ? B(-13, 20, 26, 4, p.c) : '')
  + rep(p.w, i => M('w', C(0, -8 + i * 17, 7, '#6C7690') + C(0, -8 + i * 17, 5, p.wc) + shine(-1.6, -9.6 + i * 17, 1.8, 1))) };
K.astro = { v: { vs: ['#2E4C8F', '#E8A23B'], arm: ['up', 'down'], bg: [RED, YEL, GRN], pk: ['#8E97B2', ORG], sm: [0, 1] }, g: 'xf', draw: p => M('pk', B(-17, -40, 34, 24, p.pk, 5)) + L('M-12,-34 L-23,-24', '#F4F6FB', 8.5) + M('arm', p.arm === 'up' ? L('M12,-34 L23,-47', '#F4F6FB', 8.5) : L('M12,-34 L23,-24', '#F4F6FB', 8.5)) + L('M-6,-14 V-4 M6,-14 V-4', '#F4F6FB', 9.5) + O(-7, -1, 6.5, 3.4, '#8E97B2') + O(7, -1, 6.5, 3.4, '#8E97B2') + B(-12.5, -40, 25, 28, '#F4F6FB', 7) + B(-6, -29, 12, 8, '#CBD2E3', 1.5) + M('bg', C(-3, -25, 1.9, p.bg) + B(0, -26.6, 4.4, 3.2, p.bg)) + C(0, -52, 17, '#F4F6FB') + M('vs', O(1, -52, 12.5, 10.5, p.vs)) + M('sm', p.sm ? C(-3, -52, 1.6, WHT) + C(5, -52, 1.6, WHT) + L('M-2,-48 q3,2.6 6,0', WHT, 1.4) : '') + shine(-4, -58, 4, 1.8) };
K.alien = { wide: ['c'], v: { c: ['#8EDB5E', '#F28BC0', '#6CCBE8'], e: [1, 2, 3], an: [1, 2], m: ['smile', 'open', 'o'], bl: [0, 1] }, g: 'xf', draw: p => shadow(17) + M('an', p.an === 1 ? L('M0,-42 V-54', p.c, 2.6) + C(0, -55, 3.6, YEL) : L('M-7,-41 L-12,-53 M7,-41 L12,-53', p.c, 2.6) + C(-12, -54, 3.4, YEL) + C(12, -54, 3.4, YEL)) + P('M-17,0 Q-23,-44 0,-44 Q23,-44 17,0 L11,-4 L6,0 L0,-4 L-6,0 L-11,-4Z', p.c) + L('M-17,-17 L-25,-24 M17,-17 L25,-24', p.c, 4.4)
  + M('e', p.e === 1 ? C(0, -29, 8, WHT) + C(1, -29, 4, INK) : p.e === 2 ? C(-7, -29, 5.4, WHT) + C(7, -29, 5.4, WHT) + C(-6, -29, 2.6, INK) + C(8, -29, 2.6, INK) : C(-10, -28, 4.4, WHT) + C(0, -33, 4.4, WHT) + C(10, -28, 4.4, WHT) + C(-10, -28, 2.1, INK) + C(0, -33, 2.1, INK) + C(10, -28, 2.1, INK)) + M('m', mouth(p.m, -17, 5)) + M('bl', p.bl ? C(-6, -7, 1.9, '#fff', 'opacity=".6"') + C(5, -8, 2.4, '#fff', 'opacity=".6"') : '') };
K.ufo = { v: { c: ['#C7CEE6', '#F2A7C3', '#F7D35E'], n: [3, 4, 5], bm: [0, 1], pl: ['alien', 'cat', 'none'] }, g: 'xfr', draw: p => M('bm', p.bm ? P('M-13,8 L-24,46 H24 L13,8Z', '#FFF3B0', 'opacity=".42"') : '') + M('pl', p.pl === 'alien' ? C(0, -11, 7, '#8EDB5E') + eyes('open', 2.8, -12, 1.4) : p.pl === 'cat' ? P('M-7,-11 L-6,-21 L0,-16 L6,-21 L7,-11Z', '#F5A64C') + C(0, -10, 7, '#F5A64C') + eyes('open', 2.8, -11, 1.3) : '') + P('M-16,-5 A16,18 0 0 1 16,-5Z', '#BFF1FF', 'opacity=".5"') + shine(-7, -15, 3.4, 1.6, -45) + M('c', O(0, 2, 33, 10, p.c)) + O(0, -2, 20, 4, INK, 'opacity=".16"') + rep(p.n, i => M('n', C(n1(-22 + i * 44 / (p.n - 1)), n1(5 - Math.abs(i - (p.n - 1) / 2) * 1.2), 2.6, i % 2 ? RED : '#3B5BB5'))) };
K.satellite = { v: { n: [2, 3], c: ['#3F7FD6', '#D9A33B'], ds: ['l', 'r'] }, g: 'xr', draw: p => L('M-30,0 H30', '#AAB3CC', 2.4) + M('c', rep(p.n, i => B(-20 - i * 10, -8, 9, 16, p.c, 1)), rep(p.n, i => B(11 + i * 10, -8, 9, 16, p.c, 1))) + B(-8, -10, 16, 20, '#E8ECF7', 2) + C(0, 0, 3, RED) + M('ds', L(`M0,-10 L${p.ds === 'l' ? -5 : 5},-17`, '#AAB3CC', 2) + P(p.ds === 'l' ? 'M-13,-16 Q-10,-26 0,-21Z' : 'M13,-16 Q10,-26 0,-21Z', WHT)) };
K.flag = { v: { c: [RED, WHT, TEA], m: ['star', 'heart', 'moon', 'dot'] }, g: 'xf', draw: p => O(0, 0, 7, 1.6, INK, 'opacity=".25"') + L('M0,0 V-46', '#E8ECF7', 2.4) + M('c', P('M1,-46 Q12,-50 20,-45 T36,-45 V-25 Q28,-22 20,-25 T1,-26Z', p.c)) + M('m', p.m === 'star' ? star(18, -35, 5.6, p.c === WHT ? RED : YEL) : p.m === 'heart' ? heart(18, -35, 5, p.c === RED ? WHT : '#D32F34') : p.m === 'moon' ? P('M20,-42 A7,7 0 1 0 25,-32 A6,6 0 0 1 20,-42Z', p.c === WHT ? NAV : '#FFE07A') : C(18, -35, 5.4, p.c === WHT ? RED : WHT)) };
K.rover = { v: { c: [WHT, YEL, ORG], w: [2, 3], an: ['dish', 'pole'], e: [0, 1] }, g: 'xf', draw: p => shadow(26) + M('an', p.an === 'dish' ? L('M-14,-22 V-32', '#AAB3CC', 2.2) + P('M-23,-39 Q-14,-26 -5,-39Z', '#E8ECF7') : L('M-14,-22 V-42', '#AAB3CC', 2.2) + C(-14, -43, 3, RED)) + L('M12,-20 V-32', '#AAB3CC', 3) + B(5, -39, 15, 9, '#E8ECF7', 2.5) + M('e', p.e ? C(10, -34.5, 2, INK) + C(16, -34.5, 2, INK) : B(8, -36.4, 10, 3.8, INK, 1.5)) + M('c', B(-23, -23, 46, 13, p.c, 4)) + B(-17, -20, 15, 6, '#3F7FD6', 1) + M('w', rep(p.w, i => { const x = p.w > 2 ? -16 + i * 16 : -13 + i * 26; return C(x, -6, 6, INK) + C(x, -6, 2.4, '#AAB3CC'); })) };
K.crater = { v: { n: [0, 1, 2] }, g: 'xs', draw: p => O(0, 0, 18, 5, '#8A8FB0') + O(0, 1.2, 15, 3.4, '#A5AAC8') + M('n', p.n > 0 ? O(27, 5, 7, 2.6, '#8A8FB0') : '') + M('n', p.n > 1 ? O(-26, 6, 6, 2.4, '#8A8FB0') : '') };
K.comet = { wide: ['c'], v: { n: [2, 3], c: ['#FFE07A', '#9BE8FF'] }, g: 'xf', draw: p => L('M0,0 L-30,-16', p.c, 5, 'opacity=".55"') + L('M-2,5 L-24,-5', p.c, 2.6, 'opacity=".7"') + M('n', p.n > 2 ? L('M4,-5 L-18,-20', p.c, 2.6, 'opacity=".9"') : '') + M('c', star(4, 2, 9, p.c)) };

/* ---------- ケーキやさん ---------- */
K.shortcake = { v: { f: ['berry', 'blue', 'kiwi'], c: ['#FFFDF6', '#6E4429', '#F9B9CB'], ly: [1, 2] }, g: 'xf', draw: p => P('M-15,0 V-19 L14,-23 V0Z', '#F6CF7E') + M('ly', B(-15, -7, 29, 3, '#fff') + (p.ly > 1 ? P('M-15,-14.6 L14,-15.6 V-12.6 L-15,-11.6Z', '#fff') : '')) + M('c', P('M-15,-19 L4,-28 L14,-23 V-19 L-15,-15Z', p.c)) + M('f', p.f === 'berry' ? P('M-3,-26 Q-5,-35 2,-36 Q9,-35 6,-26 Q2,-22 -3,-26Z', RED) + P('M-2,-35 L2,-38 L6,-35Z', GRN) : p.f === 'blue' ? C(-1, -27, 3.6, '#4D5BB8') + C(6, -27, 3.6, '#4D5BB8') + C(2.5, -31, 3.6, '#4D5BB8') : O(2, -29, 6.4, 5, '#8CC63F') + O(2, -29, 2.4, 1.8, '#F3F7D9')) };
K.cupcake = { v: { c: ['#F9A8C0', '#FFFDF6', '#9FDCC9', '#7A4A30'], tp: ['cherry', 'star', 'none'], k: [YEL, BLU, RED], sp: [0, 1] }, g: 'xs', draw: p => M('k', P('M-12,-14 H12 L8,0 H-8Z', p.k)) + L('M-6,-13 L-4.4,-1 M0,-13 V-1 M6,-13 L4.4,-1', '#fff', 1.4, 'opacity=".7"') + M('c', O(0, -15, 14, 5, p.c), O(0, -20.5, 10.5, 4.6, p.c), O(0, -26, 6, 4.2, p.c)) + M('sp', p.sp ? L('M-8,-15 l2,-2 M1,-14 l3,0 M7,-17 l1,2 M-3,-21 l3,1 M4,-23 l1,-2', p.c === '#7A4A30' ? YEL : '#D83B6A', 1.8) : '') + M('tp', p.tp === 'cherry' ? C(0, -32, 4, '#D32F34') + L('M0,-35 q1,-5 5,-6', '#5B7A2F', 1.4) : p.tp === 'star' ? star(0, -33, 5, '#FFB41F') : '') };
K.donut = { v: { c: ['#F28BB0', '#6E4429', '#FFFDF6', '#8ED1B5'], sp: ['dot', 'line', 'none'], bt: [0, 1] }, g: 'xs', draw: p => C(0, -13, 13, '#D99A52') + M('c', P('M0,-25 a12,12 0 0 1 11.4,15 q-2,4 -5,1.4 q-3,4 -6,1 q-4,4 -7,0 q-4,1 -4.8,-3 A12,12 0 0 1 0,-25Z', p.c)) + M('sp', p.sp === 'dot' ? [[-6, -18], [5, -20], [8, -12], [-8, -11], [0, -22]].map(([x, y]) => C(x, y, 1.4, p.c === '#6E4429' ? YEL : '#D83B6A')).join('') : p.sp === 'line' ? L('M-9,-17 L-3,-8 M-4,-23 L6,-7 M3,-24 L10,-13', p.c === '#6E4429' ? '#FFFDF6' : '#6E4429', 1.5) : '') + C(0, -13, 4, '#fff') + M('bt', p.bt ? C(12, -23, 5.5, '#FCD3DC') : '') };
K.pudding = { v: { ch: [0, 1], cr: [0, 1], pl: [WHT, BLU, RED], mt: [0, 1] }, g: 'xs', draw: p => M('pl', O(0, -2, 18, 3.6, p.pl)) + P('M-9,-20 H9 L13,-3 Q0,1 -13,-3Z', '#FFD35C') + P('M-9,-20 Q0,-23 9,-20 L10.6,-13 Q7,-9 4,-13 Q1,-8 -3,-13 Q-6,-9 -10.6,-13Z', '#8A4B22') + M('cr', p.cr ? O(0, -22, 5.5, 3, '#fff') + O(0, -25, 3.2, 2.2, '#fff') : '') + M('ch', p.ch ? C(0, p.cr ? -29 : -24, 3.4, '#D32F34') : '') + M('mt', p.mt ? P('M10,-20 q9,-7 11,1 q-7,4 -11,-1Z', GRN) : '') };
K.roll = { v: { c: ['#F6CF7E', '#8A5A3C', '#A9CF83'], tw: ['l', 'r'], tp: [0, 1] }, g: 'x', draw: p => M('tp', p.tp ? C(0, -27, 3.8, RED) + O(0, -24, 6, 2.6, WHT) : '') + M('c', C(0, -12, 12, p.c)) + C(0, -12, 9.4, '#FFFDF6') + M('tw', L(p.tw === 'l' ? 'M0,-12 q4,-3 5,1 q-1,6 -7,4 q-6,-4 -1,-10 q5,-4 9,-1' : 'M0,-12 q-4,-3 -5,1 q1,6 7,4 q6,-4 1,-10 q-5,-4 -9,-1', p.c, 2.6)) };
K.cone = { v: { n: [1, 2, 3], a: ['#F9A8C0', '#8ED1B5', '#6E4429'], b: ['#FFFDF6', '#FFE07A', '#B99AE0'], st: [0, 1] }, g: 'x', draw: p => { const y = -24, cs = [p.a, p.b, '#F58B6C']; return M('st', p.st ? L(`M5,${y - (p.n - 1) * 12 - 4} L11,${y - (p.n - 1) * 12 - 17}`, '#C98A4B', 3) : '') + P('M-8,-22 H8 L0,0Z', '#E0A458') + L('M-5,-20 L2,-6 M5,-20 L-2,-6 M0,-21 L4,-13 M0,-21 L-4,-13', '#B9772F', 1) + rep(p.n, i => M(i === 0 ? 'a' : i === 1 ? 'b' : 'n', C(0, y - i * 12, 9 - i * .8, cs[i]))) + shine(-3, y - 4, 2.6, 1.4); } };
K.cookie = { v: { t: ['round', 'heart', 'star'], n: [3, 4, 5], c: ['#D99A52', '#7A4A30'] }, g: 'x', draw: p => M('t', p.t === 'round' ? C(0, -10, 10, p.c) : p.t === 'heart' ? heart(0, -10, 9, p.c) : star(0, -10, 10.5, p.c, 5, .56)) + rep(p.n, i => { const [x, y] = [[-3, -13], [3.4, -12], [0, -7.6], [-.5, -11], [4, -8]][i]; return M('n', C(x, y, 1.5, p.c === '#7A4A30' ? '#FFFDF6' : '#4A2A18')); }) };
K.bigcake = { wide: ['c'], v: { n: [3, 4, 5], c: ['#FFFDF6', '#F9B9CB', '#A7DCCB'], t: [1, 2], dc: ['berry', 'heart', 'dot'], pl: [WHT, YEL] }, g: '', draw: p => { const top = p.t > 1 ? -46 : -28, w = p.t > 1 ? 19 : 28; return M('pl', O(0, -2, 36, 5, p.pl), B(-6, -2, 12, 7, p.pl)) + B(-29, -28, 58, 26, p.c, 4) + B(-29, -28, 58, 26, INK, 4, 'opacity=".05"') + P('M-29,-24 q0,-5 5,-5 h48 q5,0 5,5 v3 q-5,6 -9.6,0 q-5,6 -9.7,0 q-5,6 -9.7,0 q-5,6 -9.7,0 q-5,6 -9.7,0 q-5,6 -9.6,0Z', p.c === '#FFFDF6' ? '#F28BB0' : WHT) + M('t', p.t > 1 ? B(-20, -47, 40, 20, p.c, 4) + P('M-20,-43 q0,-5 5,-5 h30 q5,0 5,5 v2 q-5,6 -10,0 q-5,6 -10,0 q-5,6 -10,0 q-5,6 -10,0Z', p.c === '#FFFDF6' ? '#F28BB0' : WHT) : '') + M('dc', rep(4, i => { const x = -20 + i * 13.3; return p.dc === 'berry' ? C(x, -9, 3.6, RED) + P(`M${x - 2.6},-12 h5.2 l-2.6,-2.4Z`, GRN) : p.dc === 'heart' ? heart(x, -9, 3.6, '#D83B6A') : C(x, -9, 2.8, YEL); })) + rep(p.n, i => { const x = n1(-w * .7 + i * w * 1.4 / (p.n - 1)); return M('n', B(x - 1.4, top - 13, 2.8, 12, [BLU, YEL, RED, GRN, PUR][i]) + P(`M${x},${top - 22} q4,5 0,8 q-4,-3 0,-8Z`, '#FF9D2B')); }); } };
K.jar = { v: { n: [5, 7], c: [RED, TEA, YEL], ld: [BLU, PNK, INK], lb: ['heart', 'star', 'none'] }, g: 'x', draw: p => B(-11, -26, 22, 26, '#E9F8FF', 5, 'fill-opacity=".85"') + M('n', rep(p.n, i => { const [x, y] = [[-6, -4], [0, -4], [6, -4], [-3, -9], [3, -9], [-6, -13.5], [5, -14]][i]; return C(x, y, 3, i % 2 ? p.c : WHT) + C(x, y, 3, p.c, 'opacity=".45"'); })) + M('ld', B(-10, -31, 20, 6, p.ld, 2)) + M('lb', p.lb === 'none' ? '' : C(0, -14, 6, WHT) + (p.lb === 'heart' ? heart(0, -14, 3.2, '#D83B6A') : star(0, -14, 3.6, '#FFB41F'))) + shine(-7, -18, 1.4, 5, 0) };
K.price = { v: { t: ['100', '120', '150', '180', '200', '300'], c: [WHT, '#FFE9A3'] }, g: '', draw: p => M('c', B(-13, -10, 26, 11, p.c, 2)) + M('t', T(0, -1.4, 8.4, p.t + '円', '#A8323B')) };
K.baker = { v: { hc: ['#3A2723', '#8A5230', '#9AA0AE'], m: ['smile', 'flat', 'o'], e: ['open', 'shut', 'wink'], hat: ['tall', 'round'], tie: [RED, BLU, YEL], arm: ['up', 'down'], ms: [0, 1], bt: [2, 3], gl: [0, 1] }, g: '', draw: p => M('arm', p.arm === 'up' ? L('M15,-24 L29,-41', WHT, 9) + C(30, -43, 4.6, SKIN) : L('M15,-24 L27,-9', WHT, 9) + C(28, -7, 4.6, SKIN)) + L('M-15,-24 L-27,-9', WHT, 9) + C(-28, -7, 4.6, SKIN)
  + P('M-18,0 L-17,-26 Q-15,-33 0,-33 Q15,-33 17,-26 L18,0Z', WHT) + L('M3,-30 L6,0', '#C9CFDD', 1.3) + rep(p.bt, i => M('bt', C(-3, -21 + i * 7, 1.5, '#8E97B2'))) + B(-4.5, -39, 9, 8, '#F2C49E')
  + M('hc', P('M-15,-50 Q-17,-66 0,-66 Q17,-66 15,-50 L13,-44 H-13Z', p.hc)) + P('M-12.5,-58 H12.5 V-48 Q12,-36 0,-35 Q-12,-36 -12.5,-48Z', SKIN) + M('ms', p.ms ? P('M0,-43 Q-4,-46 -9,-41.5 Q-4,-40 0,-42 Q4,-40 9,-41.5 Q4,-46 0,-43Z', p.hc) : '') + M('e', eyes(p.e, 5, -50, 1.7)) + M('gl', p.gl ? '<g fill="none" stroke="#2A2F45" stroke-width="1.2"><circle cx="-5" cy="-50" r="3.8"/><circle cx="5" cy="-50" r="3.8"/><path d="M-1.2,-50 H1.2"/></g>' : '') + M('m', mouth(p.m, -39.4, 2.6))
  + M('hat', p.hat === 'tall' ? P('M-14,-58 V-76 Q-22,-90 -6,-91 Q0,-97 8,-91 Q22,-89 14,-76 V-58Z', WHT) + L('M-14,-63 H14', '#C9CFDD', 1.6) : O(0, -68, 19, 9, WHT) + B(-14, -66, 28, 8, WHT)) + M('tie', P('M-8,-33 L0,-24 L8,-33 L0,-30Z', p.tie)) };

K.bunting = { v: { c: [RED, BLU, YEL, GRN, WHT], m: ['none', 'dot'] }, g: 'x', draw: p => M('c', P('M-10,0 H10 L0,17Z', p.c)) + M('m', p.m === 'dot' ? C(0, 5.5, 2.6, p.c === WHT || p.c === YEL ? RED : WHT) : '') };
K.menu = { v: { a: ['cup', 'cake', 'cone'], f: ['#8C5A3A', RED, INK], n: [2, 3] }, g: '', draw: p => M('f', B(-23, -27, 46, 54, p.f, 3)) + B(-19, -23, 38, 46, '#2E5A50', 1) + T(0, -11, 9.5, 'メニュー', WHT) + M('a', p.a === 'cup' ? B(-6, -4, 11, 9, WHT, 2) + L('M5,-2 q5,0 4,3 q-1,2.4 -4,2', WHT, 1.6) : p.a === 'cake' ? P('M-8,6 V-1 L6,-5 V6Z', '#F9B9CB') + C(3, -6, 2.6, RED) : P('M-5,-1 H5 L0,8Z', '#E0A458') + C(0, -3, 5, '#8ED1B5')) + rep(p.n, i => M('n', L(`M-12,${11.5 + i * 4.4} H12`, '#fff', 1.4, 'opacity=".75"'))) };

/* ============================================================
   場面  items(R) は [部品, x, y, {s:大きさ f:反転 r:回転 p:固定する設定 g:全体変化}]
   R.pick(配列) R.int(a,b) R.jit(幅)
   ============================================================ */
const SCENES = [
  { id: 'park', name: '公園',
    bg: () => B(0, 0, 400, 300, 'url(#gSky)') + O(70, 200, 150, 62, '#A9DBA0') + O(320, 205, 170, 72, '#97D08E') + P('M0,176 Q100,156 210,170 T400,166 V300 H0Z', '#8CCB66') + P('M0,232 Q120,212 230,226 T400,220 V300 H0Z', '#7ABD58') + P('M176,300 Q190,252 236,226 Q262,210 250,176 L264,176 Q288,214 262,238 Q236,262 246,300Z', '#EED9A4'),
    items: R => [
      ['sun', 352, 42], ['cloud', 62 + R.jit(10), 38, { p: { n: R.pick([3, 4]) } }], ['cloud', 208 + R.jit(14), 30, { s: .8 }], ['cloud', 284, 70, { s: .62 }],
      ['kite', 148 + R.jit(8), 52, { r: 18 }], ['bird', 246 + R.jit(8), 96, { s: .8, f: R.pick([1, -1]) }], ['bird', 34, 92, { s: .7 }],
      ['house', 212, 180, { s: .8 }], ['house', 314, 176, { s: .74 }],
      ['tree', 22, 212], ['tree', 380, 222, { s: 1.04 }], [R.pick(['pine', 'tree']), 158, 186, { s: .62, g: '' }],
      ['slide', 84, 234, { s: .92 }], ['swing', 318, 234, { s: .86 }], ['fountain', 224, 224, { s: .7 }],
      ['bench', 158, 252, { s: .86 }], [R.pick(['cat', 'rabbit']), 146 + R.jit(6), 240, { s: .72 }],
      ['butterfly', 250 + R.jit(4), 246], ['flower', 14, 262], ['flower', 34, 276, { s: 1.05 }], ['flower', 16, 294],
      ['kid', 72, 292, { p: { h: 'twin' } }], ['ball', 112, 290], ['kid', 206, 294, { p: { h: 'short' } }], ['dog', 266, 292],
      ['flower', 332, 278], ['flower', 352, 292, { s: 1.05 }], ['rabbit', 382, 292, { s: .8, f: -1 }],
    ] },
  { id: 'sea', name: '海の中',
    bg: () => B(0, 0, 400, 300, 'url(#gSea)') + P('M60,0 L10,230 H70 L104,0Z M190,0 L176,250 H250 L240,0Z M320,0 L352,220 H398 L352,0Z', '#fff', 'opacity=".09"') + P('M0,214 Q50,184 110,206 T230,196 T400,206 V300 H0Z', '#1C6FA6') + P('M0,252 Q80,232 170,246 T400,238 V300 H0Z', '#F1D8A0') + P('M0,276 Q120,262 230,274 T400,266 V300 H0Z', '#E3C283'),
    items: R => [
      ['whale', 322, 46, { f: R.pick([1, -1]) }], ['sub', 96, 62, { s: .95 }], ['bubbles', 26, 60], ['bubbles', 372 + R.jit(6), 122], ['bubbles', 180 + R.jit(6), 74],
      ['jelly', 216 + R.jit(6), 44, { s: .95 }], ['jelly', 24, 128, { s: .85 }],
      ['fish', 158 + R.jit(8), 118], ['fish', 88, 130, { s: .85, f: -1 }], ['fish', 266, 104, { s: .95, f: -1 }], ['fish', 324, 146], ['fish', 62, 178, { s: .9 }], ['fish', 246, 160, { s: .72, f: -1 }],
      ['turtle', 172 + R.jit(6), 172],
      ['weed', 18, 256], ['weed', 386, 250, { s: 1.1 }], ['weed', 232, 246, { s: .85 }], ['coral', 58, 262], ['coral', 350, 250, { s: 1.05 }], ['coral', 268, 248, { s: .7 }],
      ['octopus', 302, 276, { s: .95 }], ['chest', 122, 272], ['crab', 194, 286], ['seastar', 60, 293], ['shell', 246, 292], ['seastar', 368, 290, { s: .9 }], ['shell', 20, 286, { s: .85 }], ['fish', 180, 226, { s: .66 }],
    ] },
  { id: 'room', name: '部屋',
    bg: () => B(0, 0, 400, 300, 'url(#gWall)') + rep(10, i => B(i * 42 + 8, 0, 14, 206, '#fff', 0, 'opacity=".16"')) + B(0, 206, 400, 94, '#EFCFA2') + B(0, 200, 400, 7, '#FFF6E6') + L('M0,230 H400 M0,262 H400', '#D3A873', 1.4) + L('M70,207 V230 M210,207 V230 M330,207 V230 M130,230 V262 M280,230 V262 M40,262 V300 M200,262 V300 M350,262 V300', '#D3A873', 1.2) + O(196, 270, 128, 26, '#FFF8EA') + O(196, 270, 112, 21, '#E98B78') + O(196, 270, 92, 15.6, '#FFF8EA')
      + B(306, 62, 86, 140, '#9A6238', 3) + B(311, 67, 76, 38, '#6E4328') + B(311, 110, 76, 38, '#6E4328') + B(311, 153, 76, 44, '#6E4328'),
    items: R => [
      ['window', 66, 70], ['clock', 152, 40], ['picture', 206, 46], ['picture', 262, 78, { s: .92 }], ['calendar', 206, 98],
      ...[0, 1, 2, 3, 4, 5].map(i => ['book', 317 + i * 9, 105, {}]), ['blocks', 371, 105, { s: .56 }],
      ['teddy', 330, 148, { s: .68 }], ...[0, 1, 2, 3].map(i => ['book', 353 + i * 9, 148, {}]),
      ...[0, 1, 2, 3].map(i => ['book', 317 + i * 9, 197, {}]), ['fruits', 370, 197, { s: .72 }],
      ['lamp', 20, 224, { s: 1.02 }], ['plant', 262, 222, { s: .95 }], ['sofa', 118, 232, { s: 1.08 }], ['cushion', 86, 204, { r: -8 }], ['cushion', 152, 204, { r: 8 }], [R.pick(['cat', 'rabbit']), 119, 206, { s: .8 }],
      ['table', 226, 272, { s: .82 }], ['mug', 203, 239, { s: .9 }], ['mug', 249, 239, { s: .9, f: -1 }], ['cupcake', 226, 239, { s: .72 }],
      ['kid', 304, 284, { p: { h: R.pick(['bob', 'bun']) } }], ['robot', 154, 292, { s: .8 }], ['car', 88, 290], ['blocks', 36, 284], ['dog', 358, 292, { s: .92, f: -1 }],
    ] },
  { id: 'matsuri', name: '夏祭り',
    bg: () => B(0, 0, 400, 300, 'url(#gNight)') + [[24, 20], [130, 14], [168, 44], [252, 16], [286, 58], [388, 22], [112, 60], [232, 66]].map(([x, y]) => C(x, y, 1.1, '#FFF3C4')).join('') + P('M0,150 Q60,104 130,146 Q190,110 260,146 Q330,104 400,142 V300 H0Z', '#3C2E6B') + P('M0,218 Q200,202 400,218 V300 H0Z', '#B07A86') + P('M0,258 Q200,244 400,258 V300 H0Z', '#96616F') + L('M-4,68 Q100,102 200,76 Q300,102 404,68', '#1C1838', 1.8),
    items: R => [
      ['moon', 366, 32], ['firework', 62 + R.jit(6), 40], ['firework', 200, 40 + R.jit(4), { s: 1.08 }], ['firework', 304 + R.jit(6), 44, { s: .9 }],
      ...[[20, 94], [60, 102], [104, 106], [150, 104], [196, 95], [242, 101], [288, 107], [332, 104], [376, 95]].map(([x, y], i) => ['lantern', x, y, { s: .92, g: i % 2 ? 'xs' : 's' }]),
      ['stallBack', 84, 230], ['kid', 84, 222, { p: { h: 'short', arm: 'up' }, g: '', s: .92 }], ['stall', 84, 230], ['stallBack', 316, 230], ['kid', 316, 222, { p: { h: 'bun', arm: 'up' }, g: '', s: .92 }], ['stall', 316, 230],
      ['tako', 54, 196, { s: .9 }], [R.pick(['kakigori', 'wata']), 116, 196, { s: .86 }], ['candy', 280, 196, { s: .82 }], ['candy', 294, 196, { s: .82 }], [R.pick(['kakigori', 'wata']), 350, 196, { s: .86 }],
      ['drum', 200, 226, { s: .98 }], ['fox', 160, 160, { s: .8 }], ['fox', 240, 160, { s: .8 }],
      ['tub', 52, 290], ['yukata', 124, 294, { s: .92 }], ['yukata', 176, 296, { s: .92, f: -1 }], ['pinwheel', 212, 288, { s: .9 }], ['pinwheel', 230, 292, { s: .9 }], ['cat', 262, 292, { s: .82 }], ['yukata', 312, 295, { s: .92 }], ['dog', 366, 293, { f: -1 }],
    ] },
  { id: 'space', name: '宇宙',
    bg: () => B(0, 0, 400, 300, 'url(#gSpace)') + O(150, 90, 190, 46, '#6C4BB0', 'opacity=".22" transform="rotate(-18 150 90)"') + rep(46, i => C((i * 97) % 400, (i * 53) % 216, i % 5 ? .8 : 1.4, '#fff', 'opacity=".75"')) + P('M0,236 Q90,206 200,226 T400,214 V300 H0Z', '#9296B8') + P('M0,262 Q110,240 220,256 T400,248 V300 H0Z', '#C3C6DC') + P('M0,262 Q110,240 220,256 T400,248 V254 Q300,262 220,262 Q110,246 0,268Z', '#fff', 'opacity=".35"'),
    items: R => [
      ['earth', 352, 48], ['planet', 48, 46, { s: 1.05 }], ['planet', 282, 104, { s: .72 }], ['planet', 124, 148, { s: .66 }], ['planet', 370, 156, { s: .6 }],
      ['rocket', 200, 86, { r: R.pick([18, -18]) }], ['ufo', 118 + R.jit(6), 66], ['satellite', 280, 32, { r: -14 }], ['comet', 46, 116, { f: R.pick([1, -1]) }],
      ...[[90, 22], [156, 24], [238, 66], [310, 74], [22, 170], [168, 172], [240, 154], [326, 128], [390, 100], [76, 176]].map(([x, y]) => ['star', x + R.jit(5), y, { s: R.pick([.8, 1]) }]),
      ['crater', 60, 232, { s: .8 }], ['crater', 238, 236, { s: .8 }], ['crater', 340, 230, { s: .7 }], ['crater', 150, 288], ['crater', 372, 288, { s: .9 }],
      ['flag', 26, 246], ['astro', 88, 282], ['alien', 156, 262, { s: .84 }], ['rover', 222, 284], ['alien', 286, 286, { f: -1 }], ['astro', 338, 268, { s: .84, f: -1 }], ['cat', 30, 294, { s: .8 }], ['robot', 384, 262, { s: .72, f: -1 }],
    ] },
  { id: 'cake', name: 'ケーキ屋',
    bg: () => B(0, 0, 400, 300, 'url(#gShop)') + rep(20, i => B(i * 20, 0, 10, 190, '#fff', 0, 'opacity=".2"')) + L('M-4,12 Q100,32 200,18 Q300,32 404,12', '#8C5A3A', 1.8)
      + B(10, 92, 118, 6, '#B5713F', 2) + B(10, 142, 118, 6, '#B5713F', 2) + B(272, 92, 118, 6, '#B5713F', 2) + B(272, 142, 118, 6, '#B5713F', 2)
      + B(0, 168, 400, 12, '#C98A4B') + B(0, 180, 400, 120, '#FFF6E6') + B(0, 180, 400, 4, INK, 0, 'opacity=".12"') + B(8, 188, 384, 50, '#DDF2F5', 3) + B(8, 242, 384, 50, '#DDF2F5', 3) + P('M30,188 H60 L34,238 H8 V226Z M240,188 H262 L236,238 H214Z M330,242 H352 L326,292 H304Z', '#fff', 'opacity=".5"'),
    items: R => [
      ...[[24, 16], [62, 22], [100, 25], [142, 23], [258, 23], [300, 25], [338, 22], [376, 16]].map(([x, y]) => ['bunting', x, y, {}]),
      ['menu', 146, 108, { s: .86 }], ['clock', 246, 84, { s: .84 }], ['baker', 200, 168, { s: 1.06 }],
      ['jar', 28, 92], ['jar', 56, 92], ['cookie', 86, 92, { s: .95 }], ['cookie', 111, 92, { s: .95 }], ['cone', 26, 142, { s: .74 }], ['cone', 52, 142, { s: .74 }], ['cupcake', 82, 142, { s: .92 }], ['cupcake', 112, 142, { s: .92 }],
      ['teddy', 292, 92, { s: .74 }], ['cookie', 320, 92, { s: .95 }], ['jar', 346, 92], ['jar', 374, 92], ['cupcake', 290, 142, { s: .92 }], ['roll', 320, 142], ['cone', 350, 142, { s: .74 }], ['cone', 376, 142, { s: .74 }],
      ['mug', 262, 168, { s: .85 }], ['flower', 140, 168, { s: 1 }],
      ['shortcake', 32, 226], ['shortcake', 72, 226], ['donut', 114, 226], ['donut', 150, 226], ['pudding', 192, 226], ['pudding', 234, 226], ['roll', 274, 226], ['roll', 308, 226], ['shortcake', 346, 226, { f: -1 }], ['cupcake', 378, 226, { s: .85 }],
      ['cupcake', 28, 280], ['cupcake', 62, 280], ['bigcake', 114, 280, { s: .64 }], ['donut', 166, 280], ['cookie', 198, 280], ['donut', 232, 280], ['bigcake', 284, 280, { s: .64 }], ['pudding', 334, 280], ['shortcake', 374, 280, { f: -1 }],
      ...[[52, 237], [132, 237], [213, 237], [291, 237], [362, 237], [45, 291], [114, 291], [198, 291], [284, 291], [354, 291]].map(([x, y]) => ['price', x, y, { s: .92 }]),
    ] },
];
