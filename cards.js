/* 화투 48장과 상대 캐릭터를 SVG 로 직접 그린다(외부 그림 없음). 카드 한 장 = 100x152 */
(function (g) {
  'use strict';
  const INK = '#1e1a22', RED = '#d21f2b', YEL = '#f2b52a', GRN = '#23663a', PUR = '#6a3fa0', BLU = '#2449a6', CREAM = '#fbf5e4', LEAF = '#2b3a2c';
  const n = x => Math.round(x * 10) / 10;
  const C = (x, y, r, f, o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o || ''}/>`;
  const E = (x, y, a, b, f, rot, o) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${rot ? `transform="rotate(${n(rot)} ${n(x)} ${n(y)})"` : ''} ${o || ''}/>`;
  const P = (d, f, o) => `<path d="${d}" fill="${f || 'none'}" ${o || ''}/>`;
  const L = (d, c, w) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  const G = (x, y, s, body, rot) => `<g transform="translate(${x} ${y}) scale(${s})${rot ? ` rotate(${rot})` : ''}">${body}</g>`;
  const TX = (x, y, s, t, f, o) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-weight="900" font-family="'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif" fill="${f}" ${o || ''}>${t}</text>`;
  const ring = (k, f) => Array.from({ length: k }, (_, i) => f(i * 360 / k, i)).join('');
  const pol = (x, y, r, a) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];

  /* ---- 열두 달 식물 ---- */
  function pine(x, y, r) {
    let s = P(`M${x - r} ${y}A${r} ${r * .95} 0 0 1 ${x + r} ${y}Q${x} ${y + r * .3} ${x - r} ${y}Z`, GRN);
    for (let a = 190; a <= 350; a += 13) { const [u, v] = pol(x, y + 1, r * .9, a); s += L(`M${x} ${y + 1}L${n(u)} ${n(v)}`, '#a9cf8c', 1.1); }
    return s + E(x, y + 1, r * .28, r * .16, RED);
  }
  const flower = (x, y, r, f, f2) => ring(5, a => { const [u, v] = pol(x, y, r * .58, a - 90); return C(u, v, r * .5, f); }) + C(x, y, r * .3, f2 || YEL) + ring(5, a => { const [u, v] = pol(x, y, r * .5, a - 54); return C(u, v, r * .08, f2 || YEL); });
  const cherry = (x, y, r, f) => ring(5, a => { const [u, v] = pol(x, y, r * .55, a - 90); return E(u, v, r * .5, r * .4, f || '#f27f9b', a - 90, `stroke="#c9284e" stroke-width=".8"`); }) + C(x, y, r * .22, '#c9284e');
  const peony = (x, y, r) => ring(8, a => { const [u, v] = pol(x, y, r * .62, a); return C(u, v, r * .4, RED); }) + ring(6, a => { const [u, v] = pol(x, y, r * .34, a + 20); return C(u, v, r * .3, '#ef6a6c', `stroke="${RED}" stroke-width="1"`); }) + C(x, y, r * .24, YEL);
  const mum = (x, y, r, f, f2) => ring(16, a => { const [u, v] = pol(x, y, r * .6, a); return E(u, v, r * .42, r * .13, f, a, `stroke="${f2}" stroke-width=".9"`); }) + ring(10, a => { const [u, v] = pol(x, y, r * .3, a + 9); return E(u, v, r * .26, r * .1, f, a + 9, `stroke="${f2}" stroke-width=".8"`); }) + C(x, y, r * .14, f2);
  function maple(x, y, r, f, rot) {
    const tip = [1, .92, .72, .5], pts = [];
    for (let i = -3; i <= 3; i++) {
      const a = -90 + i * 44, t = tip[Math.abs(i)] * r;
      pts.push(pol(0, 0, t, a).map(n).join(' '));
      if (i < 3) pts.push(pol(0, 0, r * .36, a + 22).map(n).join(' '));
    }
    pts.push(`0 ${n(r * .2)}`);
    let v = ''; for (let i = -2; i <= 2; i++) { const [a, b] = pol(0, 0, r * .62, -90 + i * 44); v += L(`M0 ${n(r * .15)}L${n(a)} ${n(b)}`, 'rgba(255,235,190,.75)', .8); }
    return G(x, y, 1, L(`M0 0L0 ${n(r * .8)}`, INK, 1.6) + P('M' + pts.join('L') + 'Z', f) + v, rot || 0);
  }
  function clover(x, y, h, lean) { // 싸리
    let s = L(`M${x} ${y}q${lean * .2} ${-h * .6} ${lean} ${-h}`, INK, 1.8);
    for (let i = 1; i <= 7; i++) {
      const t = i / 7, px = x + lean * (.4 * t * (1 - t) + t * t), py = y - h * (1.2 * t * (1 - t) + t * t);
      s += E(px - 6, py, 6, 3.4, i % 2 ? RED : INK, 25) + E(px + 6, py - 2, 6, 3.4, i % 2 ? INK : RED, -25);
    }
    return s;
  }
  function wisteria(x, y, h) { // 흑싸리
    let s = L(`M${x} ${y}q3 ${h * .5} 0 ${h}`, INK, 1.6);
    for (let i = 0; i < 8; i++) { const t = i / 8, w = 7.5 * (1 - t * .6); s += E(x - w * .8 + 1, y + 5 + h * t, w, w * .5, LEAF, 32) + E(x + w * .8 + 1, y + 5 + h * t, w, w * .5, LEAF, -32); }
    return s;
  }
  function iris(x, y, h, f) {
    return L(`M${x} ${y}L${x} ${y - h}`, GRN, 2.2) + E(x - 7, y - h + 1, 9, 5, f, -35) + E(x + 7, y - h + 1, 9, 5, f, 35) + E(x, y - h - 7, 4.6, 9, f) + E(x, y - h + 4, 4.2, 7, f) + E(x, y - h + 2, 1.8, 4.5, YEL);
  }
  const blades = (xs, y) => xs.map(([x, h, b]) => P(`M${x - 3.5} ${y}Q${x - 2} ${y - h * .6} ${x + b} ${y - h}Q${x + 3} ${y - h * .5} ${x + 3.5} ${y}Z`, x % 2 ? GRN : LEAF)).join('');
  function hill(top) {
    let s = P(`M4 148V${top + 22}Q50 ${top - 24} 96 ${top + 22}V148Z`, INK);
    for (let i = 0; i < 9; i++) { const x = 12 + i * 9.5, y = top + 20 - Math.sin((x - 4) / 92 * Math.PI) * 20; s += L(`M${x} ${n(y + 22)}Q${x + 1} ${n(y + 8)} ${x + 6} ${n(y + 3)}M${x} ${n(y + 22)}Q${x - 1} ${n(y + 10)} ${x - 5} ${n(y + 7)}`, '#d8d2bd', 1); }
    return s;
  }
  function pleaf(x, y, r, rot) { // 오동잎
    return G(x, y, r / 20, P('M0 18C-8 10-24 12-22-2C-18-8-12-6-10-8C-12-18-4-22 0-24C4-22 12-18 10-8C12-6 18-8 22-2C24 12 8 10 0 18Z', INK) + L('M0 16V-18M0 8L-15 0M0 8L15 0M0-4L-6-11M0-4L6-11', '#a9a48f', 1.1), rot || 0);
  }
  function pspike(x, y, h) {
    let s = L(`M${x} ${y}V${y - h}`, INK, 1.6);
    for (let i = 0; i < 4; i++) { const t = i / 4, w = 8 * (1 - t * .7); s += C(x - w, y - h * t - 5, 3.6 - t, PUR) + C(x + w, y - h * t - 5, 3.6 - t, PUR); }
    return s + C(x, y - h - 3, 3, PUR);
  }
  function willow(x, y, h, b) {
    let s = L(`M${x} ${y}q${b} ${h * .5} ${b * .6} ${h}`, INK, 1.4);
    for (let i = 1; i < 8; i++) { const t = i / 8, px = x + b * (2 * t * (1 - t) + .6 * t * t), py = y + h * t; s += E(px - 3.5, py, 4.6, 1.7, GRN, 60) + E(px + 3.5, py, 4.6, 1.7, INK, -60); }
    return s;
  }

  /* ---- 동물·물건 ---- */
  const sun = (x, y, r) => C(x, y, r, RED);
  const crane = G(47, 88, 1, L('M-6 22V46M4 22V46M-10 46H-4M0 46H8', INK, 2.2) + P('M-26 10Q-34 26-16 30Q0 24 10 20Z', INK) + P('M-24 8Q-6-10 14 2Q20 12 8 20Q-10 28-24 8Z', '#fff', `stroke="${INK}" stroke-width="1.6"`) + L('M10 4C22-6 8-20 16-32', INK, 7.5) + L('M10 4C22-6 8-20 16-32', '#fff', 4.6) + E(18, -33, 6, 4.6, '#fff', 0, `stroke="${INK}" stroke-width="1.3"`) + E(17, -37, 4.4, 2.3, RED) + P('M23-35L36-30L23-31Z', YEL, `stroke="${INK}" stroke-width=".7"`) + C(19.5, -33.5, 1, INK) + L('M-16 10Q-4 14 6 10M-14 15Q-4 19 4 15', '#777', 1.2));
  const bird = (f, f2) => P('M-22 8Q-12-10 6-8Q18-6 16 4Q8 16-8 12Z', f, `stroke="${INK}" stroke-width="1.4"`) + P('M-18 6L-36 14L-32 4L-38 0L-20 0Z', INK) + P('M-10-2Q-2 12-18 14Q-22 4-10-2Z', f2, `stroke="${INK}" stroke-width="1"`) + C(12, -8, 8, f, `stroke="${INK}" stroke-width="1.4"`) + P('M19-10L29-7L19-4Z', YEL, `stroke="${INK}" stroke-width=".8"`) + C(14, -10, 1.7, INK) + L('M0 12L2 20M6 10L9 18', INK, 1.6);
  const goose = P('M-15 1Q-9-9-2-1Q7-12 17-6Q7-3 3 4Q-2 8-7 4Q-10 2-15 1Z', INK) + C(-14, 1, 2.6, INK) + P('M-16 0L-21 2L-15 3Z', YEL);
  const butterfly = (f) => P('M0 0C-6-18-24-18-20-4C-18 4-6 4 0 0C6-18 24-18 20-4C18 4 6 4 0 0Z', f, `stroke="${INK}" stroke-width="1.3"`) + P('M0 0C-14 2-16 16-8 14C-3 12 0 6 0 0C14 2 16 16 8 14C3 12 0 6 0 0Z', RED, `stroke="${INK}" stroke-width="1.3"`) + C(-13, -7, 2.6, '#fff') + C(13, -7, 2.6, '#fff') + E(0, 2, 1.8, 8, INK) + L('M0-5Q-3-14-8-15M0-5Q3-14 8-15', INK, 1);
  const boar = P('M-32 6Q-30-14-8-16Q14-20 24-8L36 0Q38 6 32 8Q20 14 12 14H-22Q-32 14-32 6Z', '#a8402c', `stroke="${INK}" stroke-width="1.6"`) + P('M-30-2Q-18-20 14-17L6-10L0-14L-6-8L-12-13L-18-6L-24-9Z', INK) + P('M10-15L14-27L20-13Z', '#a8402c', `stroke="${INK}" stroke-width="1.4"`) + C(23, -5, 1.8, INK) + P('M26 6Q31 4 30-3L33 5Z', '#fff', `stroke="${INK}" stroke-width=".7"`) + L('M-22 14V22M-14 14V22M6 14V22M14 13V21', INK, 4) + L('M-32 2Q-38 0-37-6', INK, 1.8);
  const deer = L('M-16 14L-18 36M-9 15L-9 36M10 14L10 36M16 12L18 36', INK, 3) + P('M-24 2Q-20-8 0-6Q12-8 16-20L26-18Q24 0 20 10Q10 18-14 16Q-26 14-24 2Z', '#d58a2d', `stroke="${INK}" stroke-width="1.5"`) + P('M15-19Q14-31 24-31L36-24Q34-18 26-18Z', '#d58a2d', `stroke="${INK}" stroke-width="1.5"`) + L('M20-31Q14-40 17-48M17-40L10-44M25-31Q27-40 33-44M28-39L25-46', INK, 2) + C(26, -26, 1.6, INK) + [[-14, 2], [-5, 0], [4, 2], [-10, 8], [0, 8], [11, 5]].map(q => C(q[0], q[1], 1.9, '#fff')).join('') + P('M-24 2L-31-2L-27 7Z', '#fff', `stroke="${INK}" stroke-width="1"`);
  const cup = P('M-26-12H26Q22 14 8 17V22H-8V17Q-22 14-26-12Z', RED, `stroke="${INK}" stroke-width="1.5"`) + E(0, -12, 26, 6.5, YEL, 0, `stroke="${INK}" stroke-width="1.5"`) + E(0, -11, 19, 3.8, '#fff3c4') + TX(0, 11, 19, '壽', YEL);
  const phoenix = L('M-8 8C-30 14-26 34-36 42M-6 10C-16 22-10 36-20 48M-2 12C-4 28 4 36-2 50', RED, 5) + L('M-8 8C-30 14-26 34-36 42M-6 10C-16 22-10 36-20 48M-2 12C-4 28 4 36-2 50', YEL, 2) + C(-36, 42, 4.5, BLU) + C(-20, 48, 4.5, BLU) + C(-2, 50, 4.5, BLU) + P('M-14 6Q-10-14 8-12Q20-6 12 8Q0 18-14 6Z', YEL, `stroke="${INK}" stroke-width="1.5"`) + P('M-6-6Q-34-26-36-6Q-28-6-26 2Q-20 0-16 6Q-6 6-6-6Z', RED, `stroke="${INK}" stroke-width="1.4"`) + L('M-28-8L-12-2M-22-1L-10 2', YEL, 1.6) + L('M8-8Q16-20 14-28', INK, 9) + L('M8-8Q16-20 14-28', YEL, 6) + C(15, -30, 7, YEL, `stroke="${INK}" stroke-width="1.4"`) + P('M21-33L32-28L21-26Z', RED, `stroke="${INK}" stroke-width=".8"`) + C(17, -31, 1.5, INK) + L('M12-36Q6-44 10-50M15-37Q15-46 20-49', RED, 2.6);
  const man = P('M-15 46Q-14 10-6 4H8Q17 12 18 46Z', BLU, `stroke="${INK}" stroke-width="1.6"`) + L('M-4 10L6 44M8 6L0 30', YEL, 1.7) + C(1, -5, 8.5, '#fbe0bd', `stroke="${INK}" stroke-width="1.4"`) + P('M-8-8Q-8-20 1-20Q10-20 10-8Q1-13-8-8Z', INK) + E(1, -21, 4, 4.5, INK) + C(-2, -4, 1, INK) + C(4, -4, 1, INK) + L('M12 18L24-28', INK, 2.4) + P('M-14-24Q0-50 30-44Q54-36 58-14Q22-30-14-24Z', RED, `stroke="${INK}" stroke-width="1.6"`) + L('M26-44Q10-38 4-27M27-44Q28-36 26-28M28-44Q42-34 43-20', INK, 1.2) + E(-7, 48, 7, 3, INK) + E(11, 48, 7, 3, INK);
  const frog = E(0, 0, 9, 6, '#4b9a3c', -15, `stroke="${INK}" stroke-width="1.2"`) + C(6, -6, 3.2, '#4b9a3c', `stroke="${INK}" stroke-width="1"`) + C(7, -6.5, 1.2, INK) + L('M-6 4L-13 7M5 4L10 8', INK, 2);
  const swallow = P('M-4 0Q-26-24-40-20Q-26-6-14 6Q-26 16-38 30L-10 14L-14 36Q4 20 10 6Q22 4 22-6Q14-14 4-8Z', INK) + P('M0 4Q12 6 18-2Q12 12-2 14Z', RED) + E(12, -5, 6, 4, YEL) + P('M20-9L32-6L21-3Z', YEL, `stroke="${INK}" stroke-width=".8"`) + C(15, -7, 1.5, INK);
  const curtain = (() => {
    let s = P('M4 92Q50 104 96 92V146H4Z', '#fff');
    for (let i = 0; i < 6; i++) s += P(`M${4 + i * 16} ${92 + Math.sin((i + .3) / 6 * Math.PI) * 6}h9V146h-9Z`, i % 2 ? INK : RED);
    return s + L('M4 92Q50 104 96 92', INK, 5) + L('M4 92Q50 104 96 92', YEL, 2) + [22, 50, 78].map(x => C(x, x === 50 ? 98 : 96, 4.5, YEL, `stroke="${INK}" stroke-width="1"`)).join('');
  })();
  const bridge = P('M0 122L34 112L52 126L100 110V120L54 136L36 122L0 132Z', '#b7773a', `stroke="${INK}" stroke-width="1.6"`) + L('M12 119V130M24 115V127M66 122V131M82 116V126', INK, 1.4) + L('M10 132V148M34 124V148M54 136V148M88 124V148', INK, 3);
  const cloud = (x, y) => E(x, y, 13, 4.5, '#e9c9c0') + E(x + 9, y - 4, 9, 4, '#e9c9c0');

  /* ---- 띠 ---- */
  function ribbon(f, t, x) {
    return `<g transform="rotate(7 ${x} 76)">` + P(`M${x - 11} 24Q${x} 28 ${x + 11} 24V122Q${x} 117 ${x - 11} 122Z`, f, `stroke="${INK}" stroke-width="1.6"`) + P(`M${x - 8} 29V117`, 'none', 'stroke="rgba(255,255,255,.4)" stroke-width="1.4"') + (t ? TX(x, 66, 19, t[0], '#fff') + TX(x, 90, 19, t[1], '#fff') : '') + '</g>';
  }

  /* ---- 카드별 그림 ---- */
  const pines = pine(24, 60, 21) + pine(70, 44, 22) + pine(76, 92, 20) + pine(32, 118, 22);
  const branch = L('M4 128Q34 118 42 88T82 36', INK, 5) + L('M42 88Q20 74 18 50M58 62Q80 68 92 58', INK, 3);
  const plum = branch + flower(18, 48, 11, RED) + flower(44, 84, 12, RED) + flower(80, 36, 12, RED) + flower(78, 68, 9, '#ea5560') + C(60, 58, 4, RED) + C(28, 72, 4, RED);
  const cherries = (k) => [[18, 26, 13], [44, 20, 13], [72, 28, 14], [28, 50, 13], [58, 50, 14], [86, 54, 11], [16, 76, 11], [44, 78, 12], [74, 80, 12]].slice(0, k).map(q => cherry(q[0], q[1], q[2])).join('');
  const wis = (hs) => hs.map((h, i) => wisteria(16 + i * 17, 8, h)).join('');
  const irisAll = blades([[14, 80, -6], [27, 104, -4], [41, 92, 4], [56, 112, 2], [70, 90, 6], [84, 100, 9]], 148) + iris(33, 140, 86, PUR) + iris(64, 140, 98, '#7d4fc0') + iris(84, 140, 58, PUR);
  const leaves6 = [[18, 60, -30], [82, 62, 30], [20, 112, -140], [80, 116, 140], [50, 130, 180]].map(q => G(q[0], q[1], 1, P('M0 16Q-13 2 0-18Q13 2 0 16Z', LEAF) + L('M0 12V-12', '#9ab08d', 1), q[2])).join('');
  const clov = clover(20, 148, 100, 10) + clover(46, 148, 122, -8) + clover(72, 148, 104, 14);
  const mums = L('M26 148Q30 100 32 60M70 148Q66 120 68 96', GRN, 3) + [[18, 104, -40], [50, 122, 30], [84, 126, 50], [46, 92, 40]].map(q => G(q[0], q[1], 1, P('M0 12Q-14 4-9-8Q-4-6 0-15Q4-6 9-8Q14 4 0 12Z', LEAF), q[2])).join('') + mum(32, 52, 23, YEL, '#c0471d') + mum(68, 92, 21, '#e9474a', '#fbe0a0');
  const maples = maple(26, 38, 20, RED, -15) + maple(70, 34, 18, '#e2632b', 20) + maple(46, 72, 21, RED, 5) + maple(82, 78, 16, '#c21f3a', 25) + maple(20, 100, 17, '#e2632b', -25) + maple(66, 114, 20, RED, 12);
  const paul = pspike(26, 70, 40) + pspike(50, 62, 46) + pspike(75, 70, 38) + pleaf(27, 96, 24, -8) + pleaf(73, 96, 24, 8) + pleaf(50, 124, 26);
  const wil = willow(14, 6, 100, -6) + willow(34, 6, 74, 6) + willow(58, 6, 92, -4) + willow(80, 6, 66, 8);

  const ART = [
    sun(74, 30, 17) + pine(20, 40, 17) + pine(84, 138, 20) + pine(20, 142, 20) + crane, pines + ribbon(RED, '홍단', 50), pines, pine(50, 40, 24) + pine(24, 84, 20) + pine(76, 86, 21) + pine(50, 128, 24),
    plum + G(56, 112, 1, bird('#8fae3a', '#d9c24a')), plum + ribbon(RED, '홍단', 52), plum, L('M96 130Q62 116 58 84T14 30', INK, 5) + L('M58 84Q80 70 82 46', INK, 3) + flower(14, 30, 12, RED) + flower(48, 58, 12, RED) + flower(82, 44, 12, RED) + flower(62, 96, 11, '#ea5560') + flower(28, 88, 9, RED) + C(34, 46, 4, RED),
    cherries(6) + cherry(50, 74, 12) + curtain, cherries(9) + ribbon(RED, '홍단', 50), cherries(9) + cherry(30, 106, 13) + cherry(62, 112, 13), cherries(6) + L('M8 140Q50 110 92 84', INK, 4) + cherry(26, 124, 13) + cherry(54, 106, 12) + cherry(82, 88, 12),
    sun(72, 98, 16) + C(66, 93, 14, CREAM) + wis([58, 44, 34, 46, 56]) + G(46, 112, 1, bird('#e8d9a8', '#b98d3c')), wis([96, 74, 104, 80, 92]) + ribbon(RED, '초단', 50), wis([104, 82, 112, 88, 100]), wis([78, 108, 88, 114, 80]),
    irisAll + bridge, irisAll + ribbon(RED, '초단', 50), irisAll, blades([[12, 96, -5], [29, 78, 3], [44, 110, -3], [59, 88, 5], [74, 106, 4], [88, 82, 6]], 148) + iris(24, 140, 98, '#7d4fc0') + iris(54, 140, 74, PUR) + iris(80, 140, 92, PUR),
    leaves6 + peony(50, 100, 27) + G(30, 40, .9, butterfly(YEL), -12) + G(72, 30, .7, butterfly('#f08a2c'), 16), leaves6 + peony(50, 86, 32) + ribbon(BLU, '청단', 50), leaves6 + peony(50, 78, 34), leaves6 + peony(34, 54, 25) + peony(66, 104, 26),
    clov + G(50, 118, 1, boar), clov + ribbon(RED, '초단', 50), clov, clover(28, 148, 118, -10) + clover(52, 148, 96, 6) + clover(78, 148, 120, -4),
    P('M4 4H96V148H4Z', RED) + C(50, 50, 33, '#fffbe9') + hill(98), hill(100) + G(26, 30, .95, goose) + G(66, 46, .95, goose) + G(34, 66, .95, goose), hill(74), hill(86) + E(50, 36, 30, 3, '#ddd3bb') + E(60, 48, 26, 2.6, '#ddd3bb'),
    mum(26, 34, 19, YEL, '#c0471d') + mum(74, 40, 17, '#e9474a', '#fbe0a0') + G(20, 132, 1, P('M0 12Q-14 4-9-8Q-4-6 0-15Q4-6 9-8Q14 4 0 12Z', LEAF), -30) + G(82, 134, 1, P('M0 12Q-14 4-9-8Q-4-6 0-15Q4-6 9-8Q14 4 0 12Z', LEAF), 30) + G(50, 96, 1.15, cup), mums + ribbon(BLU, '청단', 50), mums, L('M70 148Q72 100 70 56M30 148Q32 124 30 100', GRN, 3) + mum(68, 48, 24, '#e9474a', '#fbe0a0') + mum(32, 96, 23, YEL, '#c0471d') + G(82, 112, 1, P('M0 12Q-14 4-9-8Q-4-6 0-15Q4-6 9-8Q14 4 0 12Z', LEAF), 40),
    maple(22, 32, 18, RED, -15) + maple(56, 26, 16, '#e2632b', 10) + maple(84, 40, 15, RED, 25) + maple(16, 70, 14, '#e2632b', -20) + G(48, 106, 1, deer), maples + ribbon(BLU, '청단', 50), maples, maple(50, 34, 22, RED, 0) + maple(22, 68, 18, '#e2632b', -20) + maple(76, 70, 19, '#c21f3a', 18) + maple(46, 104, 21, RED, -6) + maple(82, 118, 15, '#e2632b', 22) + maple(16, 122, 14, RED, -20),
    pleaf(24, 120, 22, -8) + pleaf(76, 122, 22, 8) + pleaf(50, 134, 20) + G(56, 60, 1, phoenix), P('M4 104H96V148H4Z', YEL) + paul, paul, pspike(34, 60, 38) + pspike(66, 66, 46) + pleaf(50, 86, 27) + pleaf(24, 122, 22, -10) + pleaf(76, 122, 22, 10),
    willow(10, 6, 84, -3) + willow(92, 6, 62, 3) + P('M4 132Q30 118 52 134T96 130V148H4Z', '#7aa7c9') + L('M10 140Q30 130 48 142', '#fff', 1.6) + G(36, 84, .92, man) + G(82, 126, .9, frog), wil + G(54, 106, .95, swallow), wil + ribbon(RED, '', 50), P('M4 4H96V148H4Z', RED) + P('M16 148V52H84V148H68V72H32V148Z', INK) + P('M8 42Q50 24 92 42L88 56Q50 40 12 56Z', INK) + C(50, 102, 15, YEL, `stroke="${INK}" stroke-width="3"`) + L('M50 87V117M37 94L63 110M63 94L37 110', RED, 2.4) + P('M78 4L58 26H68L56 40L84 20H73L88 4Z', YEL, `stroke="${INK}" stroke-width="1"`)
  ];
  const KIND = 'GTPPYTPPGTPPYTPPYTPPYTPPYTPPGYPPYTPPYTPPGDPPGYTDDZ';
  const svg = b => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 152" width="200" height="304">${b}</svg>`);
  const label = t => `<rect x="22" y="117" width="56" height="27" rx="8" fill="${INK}" stroke="#fff" stroke-width="2"/>` + TX(50, 138, 21, t, '#fff');
  function extra(c) { // 48·49 조커(보너스 피), 50·51 폭탄 뒤에 받는 '뒤집기만' 패
    const frame = f => `<rect width="100" height="152" rx="8" fill="${RED}"/><rect x="4" y="4" width="92" height="144" rx="4" fill="${f}"/>`;
    if (c >= 50) return svg(frame('#ffd23f') + ring(12, a => P(`M50 70L${pol(50, 70, 90, a).map(n)}L${pol(50, 70, 90, a + 14).map(n)}Z`, '#ff9d2e')).replace(/^/, '<g clip-path="inset(4px)">') + '</g>' + L('M64 44Q74 28 84 36', INK, 4) + ring(6, a => { const [x, y] = pol(85, 36, 9, a); return L(`M85 36L${n(x)} ${n(y)}`, RED, 3); }) + C(50, 76, 33, INK) + E(38, 60, 8, 5, 'rgba(255,255,255,.45)', -35) + C(40, 76, 5, '#fff') + C(60, 76, 5, '#fff') + L('M42 90Q50 98 58 90', '#fff', 4) + E(32, 87, 5, 3, '#ff8f9a') + E(68, 87, 5, 3, '#ff8f9a') + label('폭탄'));
    const two = c === 48;
    return svg(frame(two ? '#cfeaff' : '#ffd9e4') + ring(5, a => { const [x, y] = pol(50, 66, 42, a - 90); return flower(x, y, 9, two ? '#7dbbe8' : '#ff9fb8', '#fff3b8'); }) + avatar(two ? 1 : 3, 'smug').replace('<svg ', '<svg x="8" y="20" width="86" height="86" ') + TX(50, 21, 15, '보너스', two ? '#2449a6' : RED) + label(two ? '2피' : '3피'));
  }
  function face(c) {
    if (c >= 48) return extra(c);
    const m = (c >> 2) + 1, k = KIND[c];
    let s = `<defs><clipPath id="q"><rect x="4" y="4" width="92" height="144" rx="4"/></clipPath></defs><rect width="100" height="152" rx="8" fill="${RED}"/><rect x="4" y="4" width="92" height="144" rx="4" fill="${CREAM}"/><g clip-path="url(#q)">${ART[c]}</g>`;
    s += `<rect x="4" y="4" width="${m > 9 ? 29 : 22}" height="23" rx="4" fill="${CREAM}" stroke="${INK}" stroke-width="1.3"/>` + TX(m > 9 ? 18.5 : 15, 22, 19, m, INK);
    if (k === 'G') s += C(81, 133, 14, RED, 'stroke="#fff" stroke-width="2.5"') + TX(81, 139.5, 18, '光', '#fff');
    if (k === 'D') s += `<rect x="54" y="123" width="42" height="24" rx="6" fill="${INK}" stroke="#fff" stroke-width="1.6"/>` + TX(75, 141, 17, '쌍피', '#fff');
    return svg(s);
  }
  const back = svg(`<rect width="100" height="152" rx="8" fill="#a3131d"/><rect x="5" y="5" width="90" height="142" rx="5" fill="${RED}"/>` + ring(8, a => { const [x, y] = pol(50, 76, 17, a); return C(x, y, 7, '#e2545b'); }) + C(50, 76, 9, '#e9737a'));

  /* ---- 상대 캐릭터: 말랑한 찹쌀떡 몸 + 콩알 눈 + 볼터치. 표정 calm(보통) smug(놀림) sad(징징) wow(깜짝) ---- */
  function avatar(lv, mood) {
    const O = '#5a4036', ln = `stroke="${O}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
    const S = (d, f) => P(d, f, ln), B = (x, y, a, b, f, r) => E(x, y, a, b, f, r, ln);
    const HEAD = 'M13 60C12 32 33 17 60 17S108 32 107 60C106 83 86 92 60 92S14 83 13 60Z';
    const [skin, belly, pale] = [0, ['#fff0a3', '#fffbe0', '#fffbe0'], ['#dcc7ae', '#f8eee0', '#fbf4ea'], ['#ffc78f', '#fff4e6', '#fff6ea'], ['#ffd48c', '#fff4e0', '#fff8ec']][lv];
    // 팔: 놀릴 땐 만세, 징징댈 땐 입가로, 깜짝이면 볼로
    const arm = { calm: [[36, 101, 25], [84, 101, -25]], smug: [[24, 92, -52], [96, 92, 52]], sad: [[47, 95, 60], [73, 95, -60]], wow: [[33, 93, -20], [87, 93, 20]] }[mood];
    const body = B(47, 113, 8, 4.5, skin) + B(73, 113, 8, 4.5, skin) + S('M36 88C31 104 36 114 60 114S89 104 84 88Z', skin) + E(60, 103, 14, 9, belly);
    const arms = arm.map(q => B(q[0], q[1], 5.4, 8.6, skin, q[2])).join('');
    const x1 = 39, x2 = 81, y = 61;
    let eyes;
    if (mood === 'smug') eyes = L(`M${x1 - 7} ${y + 2}Q${x1} ${y - 8} ${x1 + 7} ${y + 2}M${x2 - 7} ${y + 2}Q${x2} ${y - 8} ${x2 + 7} ${y + 2}`, O, 3.6);
    else if (mood === 'wow') eyes = [x1, x2].map(x => C(x, y, 8.6, '#fff', ln) + C(x, y, 3, O)).join('');
    else eyes = [x1, x2].map(x => E(x, y, 5.6, 6.8, '#38261f') + C(x + 1.9, y - 2.5, 2.3, '#fff') + C(x - 1.8, y + 2.8, 1.2, '#fff') + (mood === 'sad' ? E(x, y + 4.6, 4, 1.8, '#bfe6fb') : '')).join('');
    const brow = mood === 'sad' ? L(`M${x1 - 6} ${y - 11}L${x1 + 5} ${y - 15}M${x2 + 6} ${y - 11}L${x2 - 5} ${y - 15}`, O, 2.8) : '';
    const tears = mood === 'sad' ? [[x1 - 7, 1], [x2 + 7, -1]].map(q => P(`M${q[0]} ${y + 6}c${-6 * q[1]} 7 ${-6 * q[1]} 13 0 13s${5 * q[1]} -7 0 -13Z`, '#9bdcff', 'stroke="#5aa9d6" stroke-width="1.6"')).join('') : '';
    const blush = [27, 93].map(x => E(x, 73, 8.5, 5.4, '#ff9fa6', 0, 'opacity=".75"') + L(`M${x - 4} 75l2-4M${x} 75l2-4M${x + 4} 75l2-4`, '#ec6f7c', 1.4)).join('');
    const mouth = m => mood === 'smug' ? P(`M50 ${m - 2}Q60 ${m + 1} 70 ${m - 2}Q69 ${m + 12} 60 ${m + 12}T50 ${m - 2}Z`, '#d8555f', ln) + E(60, m + 8, 5, 3, '#ffabb0')
      : mood === 'sad' ? L(`M51 ${m + 5}q3-5 6 0t6 0t6 0`, O, 3) : mood === 'wow' ? E(60, m + 4, 4.4, 5.6, '#d8555f', 0, ln) : L(`M52 ${m}q1 6 8 1q7 5 8-1`, O, 3);
    const extra = mood === 'smug' ? TX(108, 24, 20, '♪', '#ffd76a') : mood === 'wow' ? L('M103 22l7-9M109 31l9-4M95 15l3-10', '#ffd76a', 3.4) : '';
    let back = '', top = '', nose = '', m = 73;
    if (lv === 1) {
      top = S('M57 18C50 11 47 6 51 3C56 3 58 8 59 11C60 5 65 0 70 4C70 10 65 15 62 18Z', '#ffd45e');
      nose = mood === 'smug' ? S('M50 68Q60 62 70 68Q67 82 60 82T50 68Z', '#f79a3e') + E(60, 76, 5, 3.4, '#d8555f') : mood === 'wow' ? S('M53 69Q60 63 67 69Q66 80 60 80T53 69Z', '#f79a3e') : S('M52 70Q60 63 68 70Q60 78 52 70Z', '#f79a3e') + L('M54 70.5H66', O, 1.6);
    } else if (lv === 2) {
      back = S('M82 108C104 114 116 98 110 84C106 78 98 82 98 88C98 96 92 98 84 98Z', '#b89a80') + L('M99 88l12-1M96 97l13 5', O, 4);
      back += B(27, 24, 11, 11, '#a98a70') + B(93, 24, 11, 11, '#a98a70') + C(27, 25, 5, '#f3d9c4') + C(93, 25, 5, '#f3d9c4');
      top = E(37, 62, 15.5, 12.5, '#a58672', -18) + E(83, 62, 15.5, 12.5, '#a58672', 18) + (mood === 'smug' ? '' : C(x1, y, 9.4, pale) + C(x2, y, 9.4, pale)) + E(60, 79, 17, 11, pale) + S('M60 19C50 14 51 5 62 3C72 4 73 13 60 19Z', '#8ccf7e') + L('M60 18L65 8', O, 1.6);
      nose = E(60, 71, 4, 2.9, O); m = 77;
    } else if (lv === 3) {
      back = S('M80 108C100 118 120 104 116 84C114 74 104 72 101 80C100 92 94 98 82 98Z', skin) + S('M116 84C114 74 104 72 101 80C105 85 111 87 116 84Z', '#fff8ef');
      back += S('M17 48C10 28 12 12 18 9C28 11 38 19 44 28Z', skin) + S('M103 48C110 28 108 12 102 9C92 11 82 19 76 28Z', skin) + P('M22 34C19 25 19 19 21 17C27 19 31 23 34 27Z', '#ffe1d3') + P('M98 34C101 25 101 19 99 17C93 19 89 23 86 27Z', '#ffe1d3');
      top = P('M15 64C28 60 44 66 52 75Q56 70 60 70T68 75C76 66 92 60 105 64C103 83 85 90.5 60 90.5S17 83 15 64Z', pale) + (mood === 'calm' ? L(`M${x1 - 7} ${y - 4}l-4-3M${x2 + 7} ${y - 4}l4-3`, O, 2.4) : '') + flower(33, 25, 10, '#ff8fa3', '#fff3b8');
      nose = E(60, 71, 3.4, 2.5, O); m = 76;
    } else {
      back = L('M84 104C102 110 112 100 108 86', O, 13) + L('M84 104C102 110 112 100 108 86', skin, 7) + L('M99 104l3 5M106 96l6 2', O, 3);
      back += B(26, 25, 11, 11, skin) + B(94, 25, 11, 11, skin) + C(26, 26, 5, '#fff1dc') + C(94, 26, 5, '#fff1dc');
      top = L('M60 20V31M50 21L52 29M70 21L68 29M16 55L24 57M15 64L23 64M104 55L96 57M105 64L97 64', '#c9803a', 4) + E(60, 79, 17, 11, pale);
      if (!brow) top += E(x1 - 1, y - 14, 9, 4.2, '#fff', -8, `stroke="${O}" stroke-width="2"`) + E(x2 + 1, y - 14, 9, 4.2, '#fff', 8, `stroke="${O}" stroke-width="2"`);
      nose = E(60, 71, 4.4, 3.1, '#e88088', 0, `stroke="${O}" stroke-width="1.6"`); m = 77;
    }
    const beard = lv === 4 ? S('M50 91Q53 104 60 106Q67 104 70 91Q60 94 50 91Z', '#fff') : '';
    return `<svg viewBox="0 -2 124 122" xmlns="http://www.w3.org/2000/svg">${back}${body}${S(HEAD, skin)}${top}${blush}${eyes}${brow}${lv === 1 ? nose : nose + mouth(m)}${tears}${beard}${arms}${extra}</svg>`;
  }
  g.Cards = { face: Array.from({ length: 52 }, (_, i) => face(i)), back, avatar };
})(window);
