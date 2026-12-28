/* 맞고 규칙 + 상대 두뇌. 화면(DOM)을 전혀 모른다 - 시험은 test.html 로.
   카드 번호 0~47: 월 = (번호>>2)+1, 종류 = KIND[번호]  G광 Y열끗 T띠 P피 D쌍피 */
(function (g) {
  'use strict';
  const KIND = 'GTPPYTPPGTPPYTPPYTPPYTPPYTPPGYPPYTPPYTPPGDPPGYTD';
  const mon = c => c >> 2;
  const GODORI = [4, 12, 29], HONG = [1, 5, 9], CHO = [13, 17, 25], CHEONG = [21, 33, 37];
  const SETS = [[GODORI, 5, '고도리'], [HONG, 3, '홍단'], [CHEONG, 3, '청단'], [CHO, 3, '초단']];
  const SETOF = {};
  SETS.forEach((s, i) => s[0].forEach(c => { SETOF[c] = i; }));
  const GUKJIN = 32, BIGWANG = 44, WIN = 7;

  /* ---------- 점수 ---------- */
  function tally(cap, gukPi) {
    let G = 0, Y = 0, T = 0, P = 0, bi = false;
    const st = [0, 0, 0, 0];
    for (const c of cap) {
      const k = KIND[c];
      if (k === 'G') { G++; if (c === BIGWANG) bi = true; }
      else if (k === 'Y') { if (c === GUKJIN && gukPi) P += 2; else Y++; }
      else if (k === 'T') T++;
      else P += k === 'D' ? 2 : 1;
      const si = SETOF[c];
      if (si !== undefined) st[si]++;
    }
    let total = 0;
    if (G === 5) total += 15; else if (G === 4) total += 4; else if (G === 3) total += bi ? 2 : 3;
    if (Y >= 5) total += Y - 4;
    if (T >= 5) total += T - 4;
    if (P >= 10) total += P - 9;
    for (let i = 0; i < 4; i++) if (st[i] === 3) total += SETS[i][1];
    return { total, G, Y, T, P, bi, st };
  }
  function score(cap) {
    const a = tally(cap, false);
    if (!cap.includes(GUKJIN)) return a;
    const b = tally(cap, true);
    return b.total > a.total ? b : a;
  }
  function parts(t) {
    const r = [];
    if (t.G === 5) r.push(['오광', 15]); else if (t.G === 4) r.push(['사광', 4]);
    else if (t.G === 3) r.push([t.bi ? '비삼광' : '삼광', t.bi ? 2 : 3]);
    SETS.forEach((s, i) => { if (t.st[i] === 3) r.push([s[2], s[1]]); });
    if (t.Y >= 5) r.push(['열끗 ' + t.Y + '장', t.Y - 4]);
    if (t.T >= 5) r.push(['띠 ' + t.T + '장', t.T - 4]);
    if (t.P >= 10) r.push(['피 ' + t.P + '장', t.P - 9]);
    return r;
  }
  /* 이겼을 때 최종 점수. 국진(9월 열끗)은 열끗/쌍피 중 이긴 사람에게 유리한 쪽 */
  function settle(s, w) {
    const l = 1 - w, L = tally(s.caps[l], true);
    let best = null;
    for (const gp of s.caps[w].includes(GUKJIN) ? [false, true] : [false]) {
      const t = tally(s.caps[w], gp), go = s.go[w];
      let pts = t.total + go;
      const mul = [];
      if (go >= 3) mul.push([go + '고', 2 ** (go - 2)]);
      if (t.P >= 10 && L.P <= 7) mul.push(['피박', 2]);
      if (t.G >= 3 && L.G === 0) mul.push(['광박', 2]);
      if (t.Y >= 7) mul.push(['멍따', 2]);
      if (s.go[l] > 0) mul.push(['고박', 2]);
      if (s.shake[w]) mul.push([s.shake[w] > 1 ? '흔들기·폭탄 ' + s.shake[w] + '번' : '흔들기·폭탄', 2 ** s.shake[w]]);
      if (s.carry > 1) mul.push(['지난 판 나가리', s.carry]);
      for (const m of mul) pts *= m[1];
      if (!best || pts > best.points) best = { w, points: pts, base: t.total, goAdd: go, parts: parts(t), mul };
    }
    return best;
  }

  /* ---------- 판 시작 ---------- */
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  const four = a => { const n = new Array(12).fill(0); for (const c of a) if (++n[mon(c)] === 4) return mon(c); return -1; };
  function fresh(starter, carry, rnd) {
    rnd = rnd || Math.random;
    for (;;) {
      const d = shuffle([...Array(48).keys()], rnd);
      const s = {
        hands: [d.slice(0, 10), d.slice(10, 20)], floor: d.slice(20, 28), deck: d.slice(28),
        caps: [[], []], pass: [0, 0], go: [0, 0], goScore: [0, 0], shake: [0, 0], shown: [[], []],
        ppuk: [0, 0], ppukBy: {}, turn: starter, starter, carry: carry || 1, phase: 'play', pend: null, res: null
      };
      s.hands.forEach(h => h.sort((a, b) => a - b));
      if (four(s.floor) >= 0) continue;
      const a = four(s.hands[0]), b = four(s.hands[1]);
      if (a >= 0 && b >= 0) continue;
      if (a >= 0 || b >= 0) {
        const w = a >= 0 ? 0 : 1;
        s.phase = 'over';
        s.res = { w, points: 10 * s.carry, base: 10, goAdd: 0, parts: [['총통 (' + ((a >= 0 ? a : b) + 1) + '월 넉 장)', 10]], mul: s.carry > 1 ? [['지난 판 나가리', s.carry]] : [], chongtong: true };
      }
      return s;
    }
  }

  /* ---------- 낼 수 있는 수 ---------- */
  const ofMon = (a, m) => a.filter(c => c >> 2 === m);
  function options(f) { // 바닥 두 장 중 고르기 - 같은 종류면 물을 필요 없음
    return f.length === 2 && KIND[f[0]] !== KIND[f[1]] ? f : f.slice(0, 1);
  }
  function moves(s) {
    const p = s.turn, h = s.hands[p], r = [], bombed = {};
    for (const c of h) {
      const m = mon(c), f = ofMon(s.floor, m), same = ofMon(h, m).length;
      if (same === 3 && f.length === 1 && !bombed[m]) { bombed[m] = 1; r.push({ c, bomb: 1 }); }
      if (same === 3 && f.length === 0) r.push({ c, shake: 1 });
      if (f.length) for (const k of options(f)) r.push({ c, pick: k });
      else r.push({ c });
    }
    if (s.pass[p] > 0) r.push({ flip: 1 });
    return r;
  }

  /* ---------- 한 차례 진행: 화면이 재생할 사건 목록을 돌려준다 ---------- */
  const drop = (a, c) => { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); };
  function play(s, mv) {
    const p = s.turn, ev = [], last = s.deck.length === 1;
    let c = -1, n = 0, held = [], steal = 0;
    if (mv.flip) { s.pass[p]--; }
    else if (mv.bomb) {
      const m = mon(mv.c), mine = ofMon(s.hands[p], m), f = ofMon(s.floor, m);
      mine.forEach(x => drop(s.hands[p], x)); f.forEach(x => drop(s.floor, x));
      held = mine.concat(f); steal = 1; s.shake[p]++; s.pass[p] += 2;
      ev.push({ t: 'hand', p, cards: mine, bomb: 1 }, { t: 'fx', k: 'bomb', p });
    } else {
      c = mv.c;
      const m = mon(c);
      if (mv.shake) {
        s.shake[p]++; s.shown[p] = s.shown[p].concat(ofMon(s.hands[p], m));
        ev.push({ t: 'fx', k: 'shake', p, cards: ofMon(s.hands[p], m) });
      }
      drop(s.hands[p], c);
      const f = ofMon(s.floor, m); n = f.length;
      ev.push({ t: 'hand', p, cards: [c], hit: n > 0 });
      if (n === 0) s.floor.push(c);
      else if (n === 3) {
        f.forEach(x => drop(s.floor, x)); held = [c].concat(f);
        const own = s.ppukBy[m] === p; steal = own ? 2 : 1; delete s.ppukBy[m];
        ev.push({ t: 'fx', k: own ? 'selfppuk' : 'eatppuk', p });
      } else { const k = f.includes(mv.pick) ? mv.pick : f[0]; drop(s.floor, k); held = [c, k]; }
    }
    const d = s.deck.pop(), dm = mon(d);
    const fl = ofMon(s.floor, dm);
    ev.push({ t: 'flip', p, card: d, hit: fl.length > 0 || (c >= 0 && dm === mon(c)) });
    if (c >= 0 && dm === mon(c)) {
      if (n === 0) { drop(s.floor, c); held = [c, d]; if (!last) steal++; ev.push({ t: 'fx', k: 'jjok', p }); }
      else if (n === 1) {
        s.floor.push(...held, d); held = []; s.ppukBy[dm] = p; s.ppuk[p]++;
        ev.push({ t: 'fx', k: 'ppuk', p, n: s.ppuk[p] });
      } else { fl.forEach(x => drop(s.floor, x)); held.push(d, ...fl); if (!last) steal++; ev.push({ t: 'fx', k: 'ttadak', p }); }
    } else if (fl.length === 0) s.floor.push(d);
    else if (fl.length === 3) {
      fl.forEach(x => drop(s.floor, x)); held.push(d, ...fl);
      const own = s.ppukBy[dm] === p; steal += own ? 2 : 1; delete s.ppukBy[dm];
      ev.push({ t: 'fx', k: own ? 'selfppuk' : 'eatppuk', p });
    } else {
      const op = options(fl);
      if (op.length === 2) { s.phase = 'pick'; s.pend = { d, op: op.slice(), held, steal, last }; return ev; }
      drop(s.floor, op[0]); held.push(d, op[0]);
    }
    return finish(s, held, steal, last, ev);
  }
  function pick(s, k) {
    const q = s.pend; s.pend = null; s.phase = 'play';
    if (!q.op.includes(k)) k = q.op[0];
    drop(s.floor, k); q.held.push(q.d, k);
    return finish(s, q.held, q.steal, q.last, []);
  }
  function finish(s, held, steal, last, ev) {
    const p = s.turn, o = 1 - p;
    if (held.length) { s.caps[p].push(...held); ev.push({ t: 'take', p, cards: held.slice() }); }
    if (s.floor.length === 0 && !last) { steal++; ev.push({ t: 'fx', k: 'sweep', p }); }
    if (steal) {
      const got = [];
      while (steal-- > 0) {
        let x = s.caps[o].find(c => KIND[c] === 'P');
        if (x === undefined) x = s.caps[o].find(c => KIND[c] === 'D');
        if (x === undefined) break;
        drop(s.caps[o], x); s.caps[p].push(x); got.push(x);
      }
      if (got.length) ev.push({ t: 'steal', p, cards: got });
    }
    if (s.ppuk[p] === 3) {
      s.phase = 'over';
      s.res = { w: p, points: WIN * s.carry, base: WIN, goAdd: 0, parts: [['세 번 뻑', WIN]], mul: s.carry > 1 ? [['지난 판 나가리', s.carry]] : [] };
      return ev;
    }
    const sc = score(s.caps[p]).total;
    if (sc >= WIN && sc > s.goScore[p]) {
      if (s.hands[p].length + s.pass[p] === 0) win(s, p); else s.phase = 'go';
    } else next(s);
    return ev;
  }
  function next(s) {
    s.turn = 1 - s.turn; s.phase = 'play';
    if (!s.deck.length) { s.phase = 'over'; s.res = { w: -1, points: 0 }; }
  }
  function win(s, p) { s.phase = 'over'; s.res = settle(s, p); }
  function goStop(s, go) {
    const p = s.turn;
    if (!go) return win(s, p);
    s.go[p]++; s.goScore[p] = score(s.caps[p]).total; next(s);
  }

  /* ---------- 상대 두뇌 (상대 손패·뒷패는 절대 보지 않는다) ---------- */
  // 고수 이상이 쓰는 저울값: 내줄 위험, 짝 기회, 뻑 위험, 안전한 짝 미루기, 상대 막기, 뒤집기, 피 욕심, 족보 욕심, 고 한계
  const W = [1.12, .12, 4.08, 2.3, 1, .8, 1.44, 1.21, 4];
  function info(s, p) {
    const o = 1 - p, seen = new Uint8Array(48);
    for (const a of [s.hands[p], s.floor, s.caps[0], s.caps[1]]) for (const c of a) seen[c] = 1;
    if (s.pend) { seen[s.pend.d] = 1; for (const c of s.pend.held) seen[c] = 1; }
    const un = new Uint8Array(12); let total = 0;
    for (let c = 0; c < 48; c++) if (!seen[c]) { un[c >> 2]++; total++; }
    return { seen, un, total, me: tally(s.caps[p], false), op: tally(s.caps[o], false) };
  }
  function worth(c, a, b, block) { // a 내가 먹은 것, b 상대가 먹은 것
    const k = KIND[c];
    let v;
    if (k === 'G') { v = (c === BIGWANG ? 2.5 : 4) + a.G * 1.5; if (block) v += (b.G >= 2 ? 3 : b.G * .7) * W[4]; }
    else if (k === 'Y') v = c === GUKJIN ? 3 : 1.3 + (a.Y >= 4 ? 1 : 0);
    else if (k === 'T') v = 1.2 + (a.T >= 4 ? 1 : 0);
    else { v = (k === 'D' ? 2 : 1) * (block ? W[6] : 1.1); if (a.P >= 8) v *= 1.3; if (block && a.P < 8) v *= 1.1; }
    const si = SETOF[c];
    if (si !== undefined) {
      const w = SETS[si][1];
      if (b.st[si] === 0) v += [.25, .7, 1.6][Math.min(2, a.st[si])] * w * (block ? W[7] : 1);
      if (block && a.st[si] === 0) v += [0, .35, 1.4][Math.min(2, b.st[si])] * w * W[4];
    }
    return v;
  }
  function rate(s, p, mv, I, lv) {
    if (mv.flip) return lv >= 3 ? W[5] : .2;
    const a = I.me, b = I.op, block = lv >= 3, m = mon(mv.c), v = c => worth(c, a, b, block);
    if (mv.bomb) return 14;
    const f = ofMon(s.floor, m);
    if (f.length === 3) return v(mv.c) + f.reduce((x, c) => x + v(c), 0) + 3;
    if (f.length) {
      let r = v(mv.c) + v(mv.pick);
      if (lv >= 3) {
        if (f.length === 1 && I.un[m]) r -= W[2] * I.un[m] / Math.max(1, I.total); // 뻑 위험
        if (I.un[m] === 0 && f.length === 1) r -= W[3];                        // 남이 못 먹으니 급하지 않음
      }
      return r;
    }
    let r = (mv.shake ? 1.5 : 0);
    if (lv < 3) return r - v(mv.c) * .5;
    const risk = I.un[m] ? Math.min(1, .3 + .25 * I.un[m]) : 0;
    r -= risk * worth(mv.c, b, a, true) * W[0];
    r += I.un[m] * W[1];
    if (!I.un[m]) r += .3;
    return r;
  }
  function bestOf(s, p, ms, lv, rnd) {
    const I = info(s, p);
    let b = ms[0], bv = -1e9;
    for (const mv of ms) { const v = rate(s, p, mv, I, lv) + rnd() * (lv >= 3 ? .15 : .8); if (v > bv) { bv = v; b = mv; } }
    return b;
  }
  function bestPick(s, p, lv) {
    const I = info(s, p), [x, y] = s.pend.op;
    return worth(x, I.me, I.op, lv >= 3) >= worth(y, I.me, I.op, lv >= 3) ? x : y;
  }
  function goRule(s, p, lv, rnd) {
    const o = 1 - p, rem = s.hands[p].length + s.pass[p], os = score(s.caps[o]);
    if (lv === 1) return rnd() < .55;
    if (lv === 2) return os.total <= 3 && rem >= 3;
    const near = os.st.some((n, i) => n === 2 && s.caps[p].every(c => SETOF[c] !== i)) || os.G === 2;
    return os.total + (near ? 3 : 0) <= W[8] && os.P <= 10 && rem >= 3;
  }
  const clone = s => ({
    hands: [s.hands[0].slice(), s.hands[1].slice()], floor: s.floor.slice(), deck: s.deck.slice(),
    caps: [s.caps[0].slice(), s.caps[1].slice()], pass: s.pass.slice(), go: s.go.slice(), goScore: s.goScore.slice(),
    shake: s.shake.slice(), shown: [s.shown[0], s.shown[1]], ppuk: s.ppuk.slice(), ppukBy: Object.assign({}, s.ppukBy),
    turn: s.turn, starter: s.starter, carry: s.carry, phase: s.phase, res: s.res,
    pend: s.pend && { d: s.pend.d, op: s.pend.op.slice(), held: s.pend.held.slice(), steal: s.pend.steal, last: s.pend.last }
  });
  function imagine(s, p, rnd) { // 안 보이는 패를 무작위로 다시 나눈 가상의 판
    const o = 1 - p, I = info(s, p), t = clone(s);
    const known = s.shown[o].filter(c => s.hands[o].includes(c)), pool = [];
    for (let c = 0; c < 48; c++) if (!I.seen[c] && !known.includes(c)) pool.push(c);
    shuffle(pool, rnd);
    t.hands[o] = known.concat(pool.splice(0, s.hands[o].length - known.length));
    t.deck = pool;
    return t;
  }
  const U = [40, 10, .7]; // 상상 대국의 값: 점수 상한, 이기는 것 자체의 값, 바꿀 때 요구하는 확신
  function rollout(s, p, rnd) {
    while (s.phase !== 'over') {
      const q = s.turn;
      if (s.phase === 'play') play(s, bestOf(s, q, moves(s), 3, rnd));
      else if (s.phase === 'pick') pick(s, bestPick(s, q, 3));
      else goStop(s, goRule(s, q, 3, rnd));
    }
    if (s.res.w < 0) return 0;
    const v = Math.min(s.res.points, U[0]) + U[1];
    return s.res.w === p ? v : -v;
  }
  /* acts[0] 은 고수가 고를 수. 나머지는 같은 가상 판에서 견줘 보고, 가망 없으면 빼고, 확실히 나을 때만 바꾼다 */
  function search(s, p, acts, ms, rnd) {
    const end = Date.now() + ms, sum = acts.map(() => 0), sq = acts.map(() => 0);
    let live = acts.map((_, i) => i).slice(1), n = 0;
    const se = i => Math.sqrt(Math.max(1, sq[i] / n - (sum[i] / n) ** 2) / n);
    while (live.length && n < 4000 && (n < 40 || Date.now() < end)) {
      const base = imagine(s, p, rnd), z = clone(base);
      acts[0](z); const v0 = rollout(z, p, rnd);
      for (const i of live) { const t = clone(base); acts[i](t); const d = rollout(t, p, rnd) - v0; sum[i] += d; sq[i] += d * d; }
      if (++n % 20 === 0) {
        const top = Math.max(0, ...live.map(i => sum[i] / n - se(i)));
        live = live.filter(i => sum[i] / n + 1.3 * se(i) > top);
      }
    }
    let b = 0, bv = 0;
    for (const i of live) { const v = sum[i] / n - se(i) * U[2]; if (v > bv) { bv = v; b = i; } }
    return b;
  }
  const ai = {
    move(s, lv, rnd, ms) {
      rnd = rnd || Math.random;
      const p = s.turn, all = moves(s);
      if (all.length === 1) return all[0];
      if (lv === 1) {
        const hit = all.filter(m => m.pick !== undefined || m.bomb);
        const from = hit.length && rnd() < .72 ? hit : all;
        return from[Math.floor(rnd() * from.length)];
      }
      if (lv === 2) {
        const hit = all.filter(m => m.pick !== undefined || m.bomb);
        if (hit.length && rnd() < .4) return hit[Math.floor(rnd() * hit.length)];
        return bestOf(s, p, all, lv, rnd);
      }
      if (lv === 3) return bestOf(s, p, all, rnd() < .15 ? 2 : 3, rnd); // 가끔은 욕심에 진다
      const first = bestOf(s, p, all, 3, rnd);
      all.sort((x, y) => (y === first) - (x === first));
      return all[search(s, p, all.map(m => t => play(t, m)), ms || 600, rnd)];
    },
    pick(s, lv, rnd, ms) {
      rnd = rnd || Math.random;
      if (lv === 1) return s.pend.op[rnd() < .5 ? 0 : 1];
      if (lv < 4) return bestPick(s, s.turn, lv);
      const k0 = bestPick(s, s.turn, 3), op = [k0].concat(s.pend.op.filter(k => k !== k0));
      return op[search(s, s.turn, op.map(k => t => pick(t, k)), ms || 300, rnd)];
    },
    go(s, lv, rnd, ms) {
      rnd = rnd || Math.random;
      if (lv < 4) return goRule(s, s.turn, lv, rnd);
      const g0 = goRule(s, s.turn, 3, rnd);
      return (search(s, s.turn, [t => goStop(t, g0), t => goStop(t, !g0)], ms || 500, rnd) === 0) === g0;
    }
  };
  g.Engine = { KIND, mon, SETS, SETOF, GUKJIN, WIN, tally, score, parts, settle, fresh, moves, play, pick, goStop, ai, W, U, ofMon, imagine };
})(typeof window !== 'undefined' ? window : globalThis);
