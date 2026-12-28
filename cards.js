/* 화투 48장은 hwatu.js, 여기서는 보너스 패·폭탄 패·뒷면과 상대 캐릭터를 SVG 로 그린다. 카드 한 장 = 100x152 */
(function (g) {
  'use strict';
  const INK = '#1e1a22', RED = '#e8141c', YEL = '#f2b52a', GRN = '#23663a', PUR = '#6a3fa0', BLU = '#2449a6', CREAM = '#fbf5e4', LEAF = '#2b3a2c';
  const n = x => Math.round(x * 10) / 10;
  const C = (x, y, r, f, o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o || ''}/>`;
  const E = (x, y, a, b, f, rot, o) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${rot ? `transform="rotate(${n(rot)} ${n(x)} ${n(y)})"` : ''} ${o || ''}/>`;
  const P = (d, f, o) => `<path d="${d}" fill="${f || 'none'}" ${o || ''}/>`;
  const L = (d, c, w) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  const TX = (x, y, s, t, f, o) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-weight="900" font-family="'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif" fill="${f}" ${o || ''}>${t}</text>`;
  const ring = (k, f) => Array.from({ length: k }, (_, i) => f(i * 360 / k, i)).join('');
  const pol = (x, y, r, a) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];

  /* ---- 열두 달 식물 ---- */
  const flower = (x, y, r, f, f2) => ring(5, a => { const [u, v] = pol(x, y, r * .58, a - 90); return C(u, v, r * .5, f); }) + C(x, y, r * .3, f2 || YEL) + ring(5, a => { const [u, v] = pol(x, y, r * .5, a - 54); return C(u, v, r * .08, f2 || YEL); });
  /* ---- 동물·물건 ---- */
  /* ---- 띠 ---- */
  /* ---- 카드별 그림 ---- */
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
    return g.HWATU[c];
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
