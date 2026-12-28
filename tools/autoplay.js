/* 点検用: 各モードを、本物のタップと同じ経路で最後まで解く。solve(モード, 難しさ, 数, 場面) */
const caught = {};
for (const f of ['make', 'odd', 'kanji']) { const org = Puzzle[f]; Puzzle[f] = async (...a) => caught.z = await org(...a); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = id => document.getElementById(id);
function tapAt(i, x, y) { // i枚目の絵の、もとの座標 (x, y) をタップ
  const pic = el('pics').children[i], r = pic.getBoundingClientRect(), svg = pic.querySelector('svg'), vb = svg.viewBox.baseVal, m = save_mode();
  if (i === 1 && m === 'mirror') x = 400 - x;
  if (i === 1 && m === 'turn') { x = 400 - x; y = 300 - y; }
  svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + x / vb.width * r.width, clientY: r.top + y / vb.height * r.height }));
}
const save_mode = () => document.querySelector('[name=mode]:checked').value;
async function begin(mode, level, count, scene) {
  if (!el('play').hidden) el('back').click();
  for (const i of ['mode-' + mode, 'level-' + level, 'count-' + count]) el(i).click();
  el(scene ? 'card-' + scene : 'start').click();
  await wait(500);
  if (mode === 'memory') { el('ready').click(); await wait(900); }
}
async function solve(mode, level, count, scene) {
  await begin(mode, level, count, scene);
  const two = el('pics').children.length > 1;
  if (scene) for (const [i, d] of caught.z.diffs.entries()) tapAt(two ? i % 2 : 0, d.x, d.y);
  else for (let i = 0; i < count; i++) { tapAt(0, caught.z.spot.x, caught.z.spot.y); await wait(i < count - 1 ? 900 : 0); }
  await wait(300);
  return `${mode}/${level}/${count}/${scene || '-'}: ${el('result').hidden ? '×終わらない' : el('praise').textContent} ${el('detail').textContent}`;
}
