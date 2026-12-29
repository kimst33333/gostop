/* 화면과 진행. 규칙은 engine.js, 그림은 cards.js, 소리는 sound.js. 0 = 나, 1 = 상대 */
(function () {
  'use strict';
  const E = Engine, $ = id => document.getElementById(id), KEY = 'gostop1', SEED = 30000;
  /* 1점 금액: 밑천(D.base)을 이만큼의 점수로 나눈 값. 한 판 지면 보통 40점, 크게 지면 75~140점이라 두세 판이면 바닥난다.
     밑천은 돈을 채우거나 두 배로 불거나 상대를 거덜 낼 때만 바뀐다(잃는 동안 금액이 같이 줄면 영영 0이 안 된다) */
  const LIFE = [0, 120, 100, 80, 60], NICE = [1, 1.2, 1.5, 1.8, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10];
  const unitOf = l => { const v = Math.max(100, D.base / LIFE[l]), p = 10 ** Math.floor(Math.log10(v)); return Math.round(p * NICE.reduce((a, b) => Math.abs(b - v / p) <= Math.abs(a - v / p) ? b : a)); };
  const potOf = l => unitOf(l) * 150;
  const WHO = [null,
    { name: '삐약이', tag: '초보', desc: '실수투성이' },
    { name: '너굴이', tag: '중수', desc: '욕심쟁이' },
    { name: '여우댁', tag: '고수', desc: '눈치 백 단' },
    { name: '호선생', tag: '초고수', desc: '패를 다 외움' }];
  /* ---------- 저장 ---------- */
  let D = { me: SEED, base: SEED, unit: [0, 0, 0, 0, 0], opp: [0, 0, 0, 0, 0], rec: [0, [0, 0], [0, 0], [0, 0], [0, 0]], set: { sfx: 1, talk: 1, sp: 1, ori: 1 }, carry: 1, starter: 0, lv: 1, game: null };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.opp) { D = Object.assign(D, o); if (!o.base) D.base = Math.max(D.me, 10000); } } catch (e) { /* 처음이거나 저장이 막힌 폰 */ }
  if (D.set.ori === undefined) D.set.ori = 1;
  if (D.game && D.game.v !== 3) D.game = null; // 조커·미션이 없던 때의 판
  if (D.game && !D.game.unit) D.game.unit = unitOf(D.lv);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장 못 해도 놀이는 된다 */ } };
  const won = n => { const m = Math.floor(n / 10000), k = n % 10000; return (m ? m.toLocaleString('ko-KR') + '만' + (k ? ' ' : '') : '') + (k || !m ? k.toLocaleString('ko-KR') : '') + '원'; };
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- 카드 만들기 ---------- */
  const NAMES = { G: '광', Y: '열끗', T: '띠', P: '피', D: '쌍피', Z: '쓰리피' };
  const cardEl = Cards.face.map((src, i) => {
    const b = document.createElement('button');
    b.className = 'card'; b.innerHTML = `<span class="in"><img alt="" src="${src}"><img class="bk" alt="" src="${Cards.back}"></span>${i < 48 ? `<span class="num">${E.mon(i) + 1}</span><span class="tag"></span>` : ''}`;
    b.onclick = () => tapCard(i);
    $('cards').append(b); return b;
  });
  const badge = Array.from({ length: 9 }, (_, i) => { const e = document.createElement('div'); e.className = 'cnt'; if (i === 8) e.id = 'deckN'; $('cards').append(e); return e; });

  /* ---------- 배치: 창 크기에서 모든 자리를 계산해 잘리는 것이 없게 한다 ---------- */
  let V = null, Z = null, S = null, gen = 0, lv = 1;
  function measure() {
    const B = $('board'), W = B.clientWidth, H = B.clientHeight, land = W > H * 1.15, z = { W, H, land };
    const box = (id, x, y, w, h) => { const s = $(id).style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; return { x, y, w, h }; };
    B.classList.toggle('land', land);
    if (land) { // 가로: 왼쪽 판(상대 먹은 패, 바닥, 내 먹은 패, 손패 한 줄), 오른쪽 정보 칸(상대, 미션, 나)
      const sw = Math.min(260, Math.max(150, W * .2)), lw = W - sw, c = H * .14, hh = Math.min(H * .3, lw / 10 * .96 * 1.52 + 14), sc = Math.max(62, lw * .11), f = H - c * 2 - hh;
      z.capO = box('capO', 0, 0, lw - sc, c); box('oppS', lw - sc, 0, sc, c); z.felt = box('felt', 0, c, lw, f);
      z.capM = box('capM', 0, c + f, lw - sc, c); box('myS', lw - sc, c + f, sc, c); z.hand = box('handBg', 0, H - hh, lw, hh);
      z.opp = box('opp', lw, 0, sw, H * .37); box('mis', lw, H * .37, sw, H * .33); z.me = box('me', lw, H * .7, sw, H * .3);
    } else {
      const bo = Math.min(84, Math.max(54, H * .09)), bm = Math.max(46, H * .07), ms = 44, c = H * .085, hh = Math.min(H * .28, W * .62), sc = 74, f = H - bo - bm - ms - c * 2 - hh;
      z.opp = box('opp', 0, 0, W, bo); box('mis', 0, bo, W, ms); z.capO = box('capO', 0, bo + ms, W - sc, c); box('oppS', W - sc, bo + ms, sc, c);
      z.felt = box('felt', 0, bo + ms + c, W, f); z.capM = box('capM', 0, H - hh - bm - c, W - sc, c); box('myS', W - sc, H - hh - bm - c, sc, c);
      z.me = box('me', 0, H - hh - bm, W, bm); z.hand = box('handBg', 0, H - hh, W, hh);
    }
    const fit = (cols, rows, b, k) => { const cw = b.w / cols, ch = b.h / rows; return { cols, rows, cw, ch, w: Math.min(cw * k, (ch - 8) / 1.52) }; };
    const f5 = fit(5, 3, z.felt, .7), f7 = fit(7, 2, z.felt, .7); z.grid = f5.w >= f7.w ? f5 : f7;
    z.order = z.grid.cols === 5 ? [6, 8, 2, 12, 1, 3, 11, 13, 0, 4, 10, 14, 5, 9] : [2, 4, 9, 11, 1, 5, 8, 12, 0, 6, 7, 13];
    const h5 = fit(5, 2, z.hand, .93), h10 = fit(10, 1, z.hand, .96); z.hg = h5.w >= h10.w ? h5 : h10;
    const bs = $('bubble').style;
    if (land) { const w = Math.min(z.capO.w - 12, 440); bs.left = z.felt.w - w - 12 + 'px'; bs.top = '4px'; bs.width = w + 'px'; bs.minHeight = z.capO.h - 4 + 'px'; }
    else { const bx = z.opp.h + 12; bs.left = bx + 'px'; bs.top = '4px'; bs.width = W - bx - 6 + 'px'; bs.minHeight = z.opp.h - 8 + 'px'; }
    Z = z;
  }
  function put(c, x, y, w, up, zi) {
    const e = cardEl[c];
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(w / 100).toFixed(4)})`;
    e.style.zIndex = zi; e.classList.toggle('up', up);
  }
  const cell = i => { const g = Z.grid; return { x: Z.felt.x + (i % g.cols) * g.cw, y: Z.felt.y + Math.floor(i / g.cols) * g.ch, g }; };
  function slotOf(m) {
    if (V.slot[m] === undefined) { const used = Object.values(V.slot); V.slot[m] = Z.order.find(i => !used.includes(i)); }
    return V.slot[m];
  }
  function layout() {
    if (!V || !Z) return;
    const g = Z.grid, dx = Z.felt.x + (Z.felt.w - g.w) / 2, dy = Z.felt.y + (Z.felt.h - g.w * 1.52) / 2;
    V.deck.forEach((c, i) => put(c, dx - Math.min(4, i / 5), dy - Math.min(4, i / 5), g.w, false, 1 + i));
    const n = badge[8]; n.textContent = V.deck.length ? V.deck.length + '장' : ''; n.style.left = dx + g.w / 2 + 'px'; n.style.top = dy + g.w * .76 - 10 + 'px';
    const by = {}, loose = []; // 뻑에 묶인 조커(V.at)는 그 달 더미에, 막 뒤집힌 조커는 뒷패 옆에
    V.floor.forEach(c => { const m = E.joker(c) ? V.at[c] : E.mon(c); if (m === undefined) loose.push(c); else (by[m] = by[m] || []).push(c); });
    loose.forEach((c, i) => put(c, dx + g.w * (.55 + i * .3), dy, g.w, true, 280 + i));
    for (const m in V.slot) if (!by[m]) delete V.slot[m];
    for (const m in by) {
      const a = by[m].sort((x, y) => 'ZDPTYG'.indexOf(E.KIND[x]) - 'ZDPTYG'.indexOf(E.KIND[y])), q = cell(slotOf(m)), k = a.length, st = k > 1 ? Math.min(g.w * .42, (g.cw - g.w - 4) / (k - 1)) : 0, x0 = q.x + (g.cw - g.w - st * (k - 1)) / 2, y = q.y + (g.ch - g.w * 1.52) / 2;
      a.forEach((c, i) => put(c, x0 + st * i, y + (k > 1 ? (i - (k - 1) / 2) * 3 : 0), g.w, true, 60 + i));
    }
    if (V.lift !== undefined) put(V.lift, dx - g.w * .1, dy - g.w * .3, g.w * 1.2, true, 300);
    // 손패
    const h = V.hands[0].concat([50, 51].slice(0, V.pass)), H = Z.hg; [50, 51].forEach((c, i) => { cardEl[c].hidden = i >= V.pass; });
    const rows = H.rows === 2 && h.length > 5 ? 2 : 1, per = rows === 2 ? Math.ceil(h.length / 2) : Math.max(1, h.length);
    h.forEach((c, i) => {
      const r = Math.floor(i / per), inRow = r ? h.length - per : Math.min(per, h.length), cw = Z.hand.w / Math.max(H.cols, 1);
      put(c, Z.hand.x + (Z.hand.w - cw * inRow) / 2 + cw * (i - r * per) + (cw - H.w) / 2, Z.hand.y + (Z.hand.h - rows * H.ch) / 2 + r * H.ch + (H.ch - H.w * 1.52) / 2, H.w, true, 100 + i);
    });
    const ow = Z.land ? Math.min(Z.opp.w * .13, Z.opp.h * .17) : Math.min(Z.opp.h * .4, Z.opp.w * .07), os = Z.land ? (Z.opp.w - 16 - ow) / 9 : Math.min(ow * .5, (Z.opp.w * .16) / 9);
    V.hands[1].forEach((c, i) => put(c, Z.land ? Z.opp.x + 8 + os * i : Z.opp.x + Z.opp.w - 8 - ow - os * (V.hands[1].length - 1 - i), Z.land ? Z.opp.y + Z.opp.h - ow * 1.52 - 6 : Z.opp.y + (Z.opp.h - ow * 1.52) / 2, ow, false, 20 + i));
    // 먹은 패
    [0, 1].forEach(p => {
      const b = p ? Z.capO : Z.capM, gs = [[], [], [], []];
      V.caps[p].forEach(c => gs['DZ'.includes(E.KIND[c]) ? 3 : 'GYTP'.indexOf(E.KIND[c])].push(c));
      const w = Math.min((b.h - 6) / 1.52, b.w * .15), y = b.y + (b.h - w * 1.52) / 2; let x = b.x + 6; // 광·열끗·띠·피 자리는 늘 같다
      gs.forEach((a, i) => {
        const cw = b.w * [.17, .22, .25, .36][i], st = Math.min(w * .62, (cw - w - 8) / Math.max(1, a.length - 1)), e = badge[p * 4 + i];
        a.forEach((c, k) => put(c, x + st * k, y, w, true, 200 + k));
        e.hidden = !a.length; e.textContent = ['광', '열', '띠', '피'][i] + ' ' + (i === 3 ? a.reduce((q, c) => q + E.PI[E.KIND[c]], 0) : a.length);
        e.style.left = x + 'px'; e.style.top = y + w * 1.52 - 17 + 'px'; x += cw;
      });
    });
  }
  function viewOf(s) {
    const fl = s.floor.concat(s.pend ? s.pend.held.concat(s.pend.d) : [], ...Object.values(s.stuck)), at = {};
    for (const m in s.stuck) s.stuck[m].forEach(c => { at[c] = +m; });
    return { hands: [s.hands[0].slice().sort((a, b) => a - b), s.hands[1].slice()], floor: fl, deck: s.deck.slice(), caps: [s.caps[0].slice(), s.caps[1].slice()], slot: {}, at, pass: s.pass[0] };
  }
  function bars() {
    $('oppScore').textContent = E.score(V.caps[1]).total; $('myScore').textContent = E.score(V.caps[0]).total;
    [['myStat', 0], ['oppStat', 1]].forEach(([id, p]) => { $(id).innerHTML = [['고', S.go[p]], ['흔들', S.shake[p]], ['뻑', S.ppuk[p]]].filter(x => x[1]).map(x => `<u>${x[0]} ${x[1]}</u>`).join(''); });
    misBox();
    $('oppMoney').textContent = won(D.opp[lv]); $('myMoney').textContent = won(D.me);
  }

  /* 이번 판 미션 칸 */
  const RACE = { G: '광', Y: '열끗', T: '띠' };
  function misBox() {
    const m = S.mis, own = c => V.caps[0].includes(c) ? 'mine' : V.caps[1].includes(c) ? 'lost' : '';
    let h = '';
    if (!m) h = '<b>미션 없음</b>';
    else if (m.k === 'any') h = `<b>무조건 <em>×${m.x}</em></b><span>누가 이겨도 ${m.x}배</span>`;
    else if (m.k === 'cards') h = `<div class="mc">${m.cards.map(c => `<img alt="${E.mon(c) + 1}월 ${NAMES[E.KIND[c]]}" class="${own(c)}" src="${Cards.face[c]}">`).join('')}</div><span>한 장마다 +1배</span>`;
    else if (m.k === 'race') h = `<b>${RACE[m.g]} ${m.n}장 <em>×${m.x}</em></b><span>${m.by < 0 ? '먼저 모으면 성공!' : m.by ? '상대가 성공했어요' : '내가 성공했어요!'}</span>`;
    else h = `<b>콤보 <em>×${E.misMul(S, 0)}</em></b><span>둘 다 맞으면 +1배<br>상대 ×${E.misMul(S, 1)}</span>`;
    $('mis').innerHTML = `<div class="in ${m && m.k === 'race' && m.by === 0 ? 'done' : ''}"><i>미션${S.carry > 1 ? ' · 이번 판 ' + S.carry + '배' : ''}</i>${h}<i>1점 ${won(S.unit)}</i></div>`;
  }

  /* ---------- 도우미 ---------- */
  const STOP = { stop: 1 };
  const chk = g => { if (g !== gen) throw STOP; };
  const wait = ms => new Promise(r => setTimeout(r, ms * D.set.sp));
  const diff = () => E.score(V.caps[1]).total - E.score(V.caps[0]).total;
  let bubT = 0, moodT = 0;
  function mood(m) {
    if (m) { $('face').innerHTML = Cards.avatar(lv, m); clearTimeout(moodT); moodT = setTimeout(() => mood(), 2800); return; }
    const d = V ? diff() : 0; $('face').innerHTML = Cards.avatar(lv, d >= 3 ? 'smug' : d <= -3 ? 'sad' : 'calm');
  }
  const FEEL = { hello: 'calm', lead: 'smug', behind: 'sad', slow: 'calm', youBad: 'smug', meBad: 'sad', youGood: 'wow', meGood: 'smug', youGo: 'wow', meGo: 'smug', win: 'smug', lost: 'sad', nag: 'wow', ha: 'smug', hu: 'sad' };
  /* 말하기: 한 번에 하나만. 잡담은 드문드문(CHAT 간격), 큰일(뻑·고·승패)은 하던 말을 끊고 바로 */
  const BIG = ['hello', 'youBad', 'meBad', 'youGo', 'meGo', 'win', 'lost', 'nag'], CHAT = 14000, SOON = 6000;
  let lastSay = 0, lastLine = {};
  function say(k) {
    mood(FEEL[k]);
    if (!D.set.talk) return;
    const now = Date.now(), big = BIG.includes(k), good = k === 'youGood' || k === 'meGood';
    if (!big && (Sound.talking() || now - lastSay < (good ? SOON : CHAT))) return;
    if ((k === 'lead' || k === 'behind') && Math.random() < .4) k = k === 'lead' ? 'ha' : 'hu'; // 말 대신 웃음·훌쩍
    const a = LINES[lv][k], id = lv + k; let i = Math.floor(Math.random() * a.length);
    if (i === lastLine[id]) i = (i + 1) % a.length;
    lastLine[id] = i; lastSay = now;
    const b = $('bubble'); b.hidden = true; void b.offsetWidth; b.textContent = a[i]; b.hidden = false;
    const len = Sound.talk(lv, k, i);
    clearTimeout(bubT); bubT = setTimeout(() => { b.hidden = true; }, Math.max(2200, len * 1000 + 500));
  }
  function boom(t, bad) {
    const e = document.createElement('div'); e.className = 'boom' + (bad ? ' bad' : ''); e.textContent = t;
    e.style.left = Z.felt.x + Z.felt.w / 2 + 'px'; e.style.top = Z.felt.y + Z.felt.h / 2 + 'px'; $('fx').append(e); setTimeout(() => e.remove(), 1100);
  }
  function spark(m) {
    const q = cell(slotOf(m)), e = document.createElement('div'); e.className = 'spark';
    e.style.left = q.x + q.g.cw / 2 + 'px'; e.style.top = q.y + q.g.ch / 2 + 'px'; $('fx').append(e); setTimeout(() => e.remove(), 340);
    const b = $('board'); b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt');
    if (D.set.sfx && navigator.vibrate) try { navigator.vibrate(25); } catch (x) { /* 진동 없는 폰 */ }
  }
  function ask(html, mid) { // data-v 단추 값으로 끝난다
    const m = $('modal'); $('sheet').innerHTML = html; m.classList.toggle('mid', !!mid); m.hidden = false; $('sheet').scrollTop = 0;
    return new Promise(r => { m.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { Sound.play('tap'); m.hidden = true; r(b.dataset.v); } else if (e.target === m && !mid) { m.hidden = true; r(''); } }; });
  }
  const btns = a => '<div class="btns">' + a.map(b => `<button data-v="${b[0]}" class="${b[2] || ''}">${b[1]}</button>`).join('') + '</div>';
  const cardBtns = (a, own) => '<div class="picks">' + a.map(c => `<button data-v="${c}" aria-label="${E.mon(c) + 1}월 ${NAMES[E.KIND[c]]}"><img alt="" src="${Cards.face[c]}"><span class="tag">${tags(goals(own.concat(c)))}</span></button>`).join('') + '</div>';

  /* ---------- 사건 재생 ---------- */
  const rm = (a, c) => { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); };
  const FX = {
    jjok: ['쪽!', 'jjok', 'Good'], ppuk: ['뻑!', 'ppuk', 'Bad'], ttadak: ['따닥!', 'ttadak', 'Good'], sweep: ['싹쓸이!', 'sweep', 'Good'],
    bomb: ['폭탄!', 'bomb', 'Good'], shake: ['흔들기!', 'shake', ''], eatppuk: ['왕창!', 'eat', 'Good'], selfppuk: ['자뻑!', 'eat', 'Good'],
    mission: ['미션!', 'coin', ''], combo: ['콤보!', 'jjok', '']
  };
  async function animate(ev, g) {
    let spoke = false; V.pass = S.pass[0];
    for (const e of ev) {
      chk(g);
      if (e.t === 'hand') {
        e.cards.forEach(c => { rm(V.hands[e.p], c); V.floor.push(c); cardEl[c].classList.add('slam'); });
        layout(); await wait(250); chk(g);
        Sound.play(e.hit || e.bomb ? 'slap' : 'drop'); if (e.hit || e.bomb) spark(E.mon(e.cards[0]));
        await wait(300); e.cards.forEach(c => cardEl[c].classList.remove('slam'));
      } else if (e.t === 'joker') { // 손에서 낸 조커
        rm(V.hands[e.p], e.card); V.floor.push(e.card); cardEl[e.card].classList.add('slam'); layout(); await wait(260); chk(g);
        Sound.play('slap'); boom('보너스!'); await wait(650); cardEl[e.card].classList.remove('slam'); chk(g);
        rm(V.floor, e.card); V.caps[e.p].push(e.card); Sound.play('take'); layout(); bars(); await wait(380);
      } else if (e.t === 'draw') {
        rm(V.deck, e.card); V.hands[e.p].push(e.card); if (!e.p) V.hands[0].sort((a, b) => a - b); Sound.play('drop'); layout(); await wait(420);
      } else if (e.t === 'stick') {
        e.cards.forEach(c => { V.at[c] = e.m; }); layout(); await wait(200);
      } else if (e.t === 'flip') {
        rm(V.deck, e.card); V.lift = e.card; layout(); await wait(330); chk(g);
        delete V.lift; V.floor.push(e.card); cardEl[e.card].classList.add('slam', 'new'); layout(); await wait(240); chk(g);
        Sound.play('flip'); if (e.hit) spark(E.mon(e.card)); if (e.joker) { boom('보너스!'); await wait(350); }
        await wait(380); cardEl[e.card].classList.remove('slam');
      } else if (e.t === 'fx') {
        const f = FX[e.k]; boom(e.k === 'combo' ? e.n + '콤보!' : f[0], e.k === 'ppuk'); bars(); Sound.play(f[1]);
        if (e.k === 'shake' && e.p === 1) { const x = document.createElement('div'); x.className = 'showc'; x.innerHTML = e.cards.map(c => `<img alt="" src="${Cards.face[c]}">`).join(''); x.style.left = Z.felt.x + Z.felt.w / 2 + 'px'; x.style.top = Z.felt.y + Z.felt.h * .72 + 'px'; $('fx').append(x); setTimeout(() => x.remove(), 1750); await wait(800); }
        if (f[2] && !spoke) { spoke = true; const k = (e.p ? 'me' : 'you') + f[2]; setTimeout(() => { if (g === gen) say(k); }, 500); }
        await wait(800);
      } else if (e.t === 'take') {
        e.cards.forEach(c => { rm(V.floor, c); V.caps[e.p].push(c); delete V.at[c]; cardEl[c].classList.remove('new'); });
        Sound.play('take'); layout(); bars(); await wait(420);
      } else if (e.t === 'steal') {
        e.cards.forEach(c => { rm(V.caps[1 - e.p], c); V.caps[e.p].push(c); });
        Sound.play('steal'); layout(); bars(); await wait(480);
      }
    }
    cardEl.forEach(e => e.classList.remove('new'));
    chk(g); bars(); return spoke;
  }

  /* ---------- 내 차례 ---------- */
  let tap = null, idle = 0;
  function tapCard(c) { // 폭탄 패(50·51)나 뒷패를 누르면 뒤집기만
    if (tap && c >= 50) tap('flip'); else if (tap && V.hands[0].includes(c)) tap(c); else if (tap && S.pass[0] && V.deck.includes(c)) tap('flip');
  }
  /* 이 패들을 가져오면 무엇이 되나: [글, 완성인가, 색]. 상대가 한 장이라도 가져가 이미 깨진 것은 뺀다 */
  const TAG = ['godori', 'hong', 'cheong', 'cho'];
  function goals(gain) {
    const me = V.caps[0], op = V.caps[1], r = [], G = a => a.filter(c => E.KIND[c] === 'G').length;
    E.SETS.forEach((q, i) => {
      if (!gain.some(c => q[0].includes(c)) || q[0].some(c => op.includes(c))) return;
      const n = q[0].filter(c => me.includes(c) || gain.includes(c)).length;
      r.push([n === 3 ? q[2] + '!' : `${q[2]} ${n}/3`, n === 3, TAG[i], n * 10 + q[1]]);
    });
    if (G(gain) && G(op) < 3) {
      const n = G(me) + G(gain);
      r.push([n >= 3 ? ['삼광!', '사광!', '오광!'][n - 3] : `광 ${n}/3`, n >= 3, 'gwang', n * 10 + 4]);
    }
    if (S.mis && S.mis.k === 'cards' && gain.some(c => S.mis.cards.includes(c))) r.push(['미션', false, 'mission', 1]);
    return r.sort((a, b) => b[1] - a[1] || b[3] - a[3]).slice(0, 2);
  }
  const tags = a => a.map(x => `<i class="${x[2]}${x[1] ? ' done' : ''}">${x[0]}</i>`).join('');
  function gains(c) { // 손패 c 를 냈을 때 바닥에서 가져올 수 있는 묶음들
    const f = V.floor.filter(x => x < 48 && E.mon(x) === E.mon(c)), same = V.hands[0].filter(x => x < 48 && E.mon(x) === E.mon(c));
    return f.length === 3 ? [[c, ...f]] : f.length === 1 && same.length === 3 ? [[...same, ...f]] : f.map(x => [c, x]);
  }
  /* 짝마다 다른 색(손패와 바닥이 같은 색). 앞쪽일수록 서로 잘 구분되는 순서. 한번 정한 색은 그 짝이 있는 동안 안 바뀐다 */
  const TONE = [['#f6cf4f', '#1e1a22'], ['#86c5ee', '#1e1a22'], ['#f0906a', '#1e1a22'], ['#bfa0ea', '#1e1a22'], ['#2f9c95', '#fff'], ['#f9bfd3', '#1e1a22'], ['#4a68b0', '#fff'], ['#855426', '#fff']];
  let tone = {};
  function hints(on) {
    // 짝이 되는 패는 손과 바닥 양쪽에 굵은 색 띠 + 같은 달 숫자를 크게, 짝 없는 손패는 살짝 어둡게
    const mine = V.hands[0], months = V.floor.filter(c => !E.joker(c)).map(E.mon), hit = c => c < 48 && months.includes(E.mon(c)), any = mine.some(hit);
    if (on) {
      const ms = [...new Set(mine.filter(hit).map(E.mon))], old = tone; tone = {};
      ms.forEach(m => { if (m in old) tone[m] = old[m]; });
      ms.forEach(m => { if (!(m in tone)) { const u = Object.values(tone), i = TONE.findIndex((_, k) => !u.includes(k)); tone[m] = i < 0 ? m % TONE.length : i; } });
    }
    cardEl.forEach((e, c) => {
      const inHand = !!on && mine.includes(c), pair = inHand ? hit(c) : !!on && c < 48 && V.floor.includes(c) && mine.some(h => h < 48 && E.mon(h) === E.mon(c));
      e.classList.toggle('can', !!on && c >= 50 || inHand && (pair || E.joker(c))); e.classList.toggle('fit', pair && !inHand); e.classList.toggle('dim', inHand && any && !pair && !E.joker(c));
      e.toggleAttribute('data-m', pair);
      if (pair) { const t = TONE[tone[E.mon(c)]]; e.style.setProperty('--tone', t[0]); e.style.setProperty('--on', t[1]); }
      const tg = e.querySelector('.tag'); if (!tg) return;
      if (!pair) { tg.innerHTML = ''; return; }
      // 바닥 패에는 그 패 자신이 보태는 것만
      const g = inHand ? gains(c).map(goals) : mine.filter(h => h < 48 && E.mon(h) === E.mon(c)).flatMap(h => gains(h).filter(q => q.includes(c)).map(q => goals(q).filter(x => goals([c]).some(y => y[2] === x[2]))));
      tg.innerHTML = tags(g.sort((a, b) => (b[0] ? b[0][1] * 100 + b[0][3] : 0) - (a[0] ? a[0][1] * 100 + a[0][3] : 0))[0] || []);
    });
    $('turn').textContent = on ? '내 차례!' : ''; $('board').classList.toggle('my', !!on);
  }
  async function myMove(g) {
    const all = E.moves(S);
    for (;;) {
      hints(true); clearTimeout(idle); idle = setTimeout(() => { if (g === gen && tap) say('slow'); }, 25000);
      const c = await new Promise(r => { tap = r; }); tap = null; clearTimeout(idle); chk(g);
      if (c === 'flip') { hints(false); return all.find(m => m.flip); }
      const mine = all.filter(m => m.c === c), bomb = all.find(m => m.bomb && E.mon(m.c) === E.mon(c)), shake = mine.find(m => m.shake);
      if (bomb) {
        const a = await ask('<h2>폭탄이에요!</h2><p>석 장을 한꺼번에 낼까요? 이기면 점수가 두 배예요.</p>' + btns([['b', '폭탄!', 'red'], ['o', '한 장만', '']])); chk(g);
        if (a === 'b') { hints(false); return bomb; } if (!a) continue;
      }
      if (shake) {
        const a = await ask('<h2>흔들까요?</h2><p>석 장을 보여 주고, 이기면 점수가 두 배예요.</p>' + btns([['s', '흔들기!', 'red'], ['n', '그냥 내기', '']])); chk(g);
        if (a === 's') { hints(false); return shake; } if (!a) continue;
      }
      if (mine[0].joker) { hints(false); return mine[0]; }
      const pl = mine.filter(m => !m.bomb && !m.shake);
      if (pl.length > 1) {
        const a = await ask('<h2>어느 패를 먹을까요?</h2>' + cardBtns(pl.map(m => m.pick), [c])); chk(g);
        if (!a) continue; hints(false); return pl.find(m => m.pick === +a);
      }
      hints(false); return pl[0];
    }
  }

  /* ---------- 한 판 ---------- */
  async function loop(g) {
    try {
      while (S.phase !== 'over') {
        chk(g); const p = S.turn; let ev = [];
        if (S.phase === 'play') {
          let mv;
          if (p === 0) mv = await myMove(g);
          else { $('turn').textContent = '상대 차례'; await wait(550); chk(g); mv = E.ai.move(S, lv, null, 350); $('turn').textContent = ''; }
          ev = E.play(S, mv);
        } else if (S.phase === 'pick') {
          let k;
          if (p === 0) { do { k = await ask('<h2>뒤집은 패로 무엇을 먹을까요?</h2>' + cardBtns(S.pend.op, S.pend.held.concat(S.pend.d))); chk(g); } while (!k); k = +k; } else k = E.ai.pick(S, lv, null, 250);
          ev = E.pick(S, k);
        } else {
          let go;
          if (p === 0) {
            const r = E.settle(S, 0); let a;
            do { a = await ask(`<h2>${E.score(S.caps[0]).total}점 났어요!</h2><p>지금 멈추면 <b>${r.points}점, ${won(Math.min(r.points * S.unit, D.opp[lv]))}</b>을 따요.<br>고를 했다가 상대가 먼저 나면 두 배로 잃어요.</p>` + btns([['g', '고!', 'red'], ['s', '스톱', 'blue']])); chk(g); } while (!a);
            go = a === 'g';
          } else { await wait(500); chk(g); go = E.ai.go(S, lv, null, 400); }
          E.goStop(S, go); if (S.phase !== 'over') D.game = S; save();
          boom(go ? S.go[p] + '고!' : '스톱!'); Sound.play(go ? 'go' : 'stop'); bars();
          if (go) setTimeout(() => { if (g === gen) say(p ? 'meGo' : 'youGo'); }, 500);
          await wait(1300); continue;
        }
        save();
        const spoke = await animate(ev, g), d = diff();
        if (!spoke && S.phase === 'play' && S.turn !== p && Math.abs(d) >= 2 && Math.random() < .22) say(d > 0 ? 'lead' : 'behind'); else if (!spoke) mood();
      }
      await wait(500); chk(g); await finish(g);
    } catch (e) { if (e !== STOP) throw e; }
  }
  async function finish(g) {
    const r = S.res, w = r.w, base0 = D.base; let money = 0, extra = '';
    if (w >= 0) {
      money = Math.min(r.points * S.unit, w ? D.me : D.opp[lv]);
      D.me += w ? -money : money; D.opp[lv] += w ? money : -money; D.rec[lv][w]++; D.starter = w; D.carry = 1;
      if (D.me < 100) extra = '<p>주머니가 비었어요. 돈은 마음껏 다시 채울 수 있어요!</p>';
      if (D.opp[lv] < 100) { extra = `<p>${WHO[lv].name} 돈을 몽땅 땄어요! 다시 채워 온대요.</p>`; }
      if (w === 0 && (extra || D.me >= D.base * 2)) { const u = unitOf(lv); D.base = Math.max(D.base, D.me); if (unitOf(lv) > u) extra += `<p>판이 커져요! 이제 1점에 ${won(unitOf(lv))}</p>`; }
    } else D.carry = Math.min(8, D.carry * 2);
    D.game = null; save(); bars();
    Sound.play(w === 0 ? 'win' : w === 1 ? 'lose' : 'stop'); if (w === 0) setTimeout(() => Sound.play('coin'), 1200);
    boom(w === 0 ? '이겼다!' : w === 1 ? '졌네요' : '나가리', w !== 0); setTimeout(() => { if (g === gen) say(w === 0 ? 'lost' : w === 1 ? 'win' : 'nag'); }, 1000);
    await wait(2300); chk(g);
    const rows = w < 0 ? '' : '<table>' + r.parts.map(x => `<tr><td>${x[0]}</td><td>${x[1]}점</td></tr>`).join('') + (r.goAdd ? `<tr><td>${r.goAdd}고</td><td>+${r.goAdd}점</td></tr>` : '') + r.mul.map(x => `<tr><td>${x[0]}</td><td>×${x[1]}</td></tr>`).join('') + '</table>';
    // 밀기: 이번 돈을 안 받는 대신 다음 판을 2배·4배로
    const push = w === 0 && D.opp[lv] >= 100 ? [2, 4].filter(k => S.carry * k <= 8 && (k === 2 || r.points >= 14)) : [], mul = r.mul.reduce((q, x) => q * x[1], 1);
    const a = await ask(`<div class="res"><div><div class="svg">${Cards.avatar(lv, w === 0 ? 'sad' : w === 1 ? 'smug' : 'wow')}</div><h2>${w === 0 ? '이겼어요!' : w === 1 ? WHO[lv].name + ' 승리' : '나가리! 다음 판은 ' + D.carry + '배'}</h2></div>${w < 0 ? '' : `<div>${rows}<div class="total ${w ? 'lost' : ''}">${w ? '-' : '+'}${won(money)}</div><p>${mul > 1 ? `${r.points / mul}점 × ${mul}배 = ` : ''}${r.points}점</p>${extra}</div>`}</div>${push.length ? '<p class="tip">밀면 이번 돈을 안 받고, 다음 판이 커져요</p>' : ''}` + btns([['m', '처음으로', ''], ...push.map(k => ['p' + k, k + '배 밀기', 'gold']), ['a', w === 0 ? '받고 한 판 더' : '한 판 더!', 'red']]), true);
    chk(g);
    if (a[0] === 'p') { D.me -= money; D.opp[lv] += money; D.base = base0; D.carry = Math.min(8, S.carry * +a[1]); save(); }
    if (a !== 'm') { if (D.me < 100) { await fill(); chk(g); } start(lv); } else menu();
  }

  /* 돈 채우기: 언제든, 몇 번이든. 빈털터리일 때는 채워야 칠 수 있으니 닫기 단추가 없다 */
  async function fill() {
    const empty = D.me < 100;
    const a = await ask(`<h2>얼마나 채울까요?</h2><p>지금 ${won(D.me)} 있어요. 마음껏 채우세요!</p><div class="col">${[[30000, '3만 원'], [100000, '10만 원'], [1000000, '100만 원']].map(x => `<button data-v="${x[0]}" class="gold">${x[1]}</button>`).join('')}${empty ? '' : '<button data-v="">닫기</button>'}</div>`, true);
    if (!a) return;
    D.me += +a; D.base = D.me; save(); Sound.play('coin'); if ($('game').hidden) menu();
  }
  $('fill').onclick = () => { Sound.init(); fill(); };

  /* ---------- 화면 전환 ---------- */
  function start(level, resume) {
    const g = ++gen; Sound.init(); Sound.hush(); tap = null; lv = D.lv = level; Sound.load(lv); lastSay = 0; $('modal').hidden = true; $('bubble').hidden = true; $('fx').innerHTML = '';
    if (resume && D.game) S = D.game; else { S = E.fresh(D.starter, D.carry); D.game = S.phase === 'over' ? null : S; S.unit = unitOf(lv); if (D.opp[lv] < 100) D.opp[lv] += potOf(lv); /* 바닥났을 때만 채운다. 따 놓은 돈은 금액이 바뀌어도 그대로 */ }
    save(); $('menu').hidden = true; $('game').hidden = false; orient(); document.documentElement.style.setProperty('--sp', D.set.sp);
    $('oppName').textContent = WHO[lv].name; measure();
    const full = viewOf(S);
    V = { hands: [[], []], floor: [], deck: [...Array(50).keys()], caps: [[], []], slot: {}, at: {}, pass: 0 };
    hints(false); layout(); bars(); mood(); awake();
    setTimeout(async () => {
      if (g !== gen) return;
      V = full; Sound.play('deal'); layout(); bars();
      await wait(900); if (g !== gen) return;
      if (S.res && S.res.chongtong) { boom('총통!'); Sound.play('bomb'); await wait(1300); } else if (!resume) { Promise.race([Sound.load(lv), wait(1500)]).then(() => { if (g === gen) say('hello'); }); if (S.carry > 1) boom(S.carry + '배 판!'); else if (S.gift.length) { boom('보너스!'); Sound.play('steal'); } }
      loop(g);
    }, 350);
  }
  /* 가로로 치기: 되는 폰은 전체 화면 + 가로 고정, 안 되는 폰(아이폰)이 세워져 있으면 판을 눕혀 그린다 */
  function orient() {
    const w = innerWidth, h = innerHeight, r = document.documentElement, rot = !!D.set.ori && !$('game').hidden && h > w;
    r.style.setProperty('--ww', w + 'px'); r.style.setProperty('--hh', h + 'px'); r.classList.toggle('rot', rot); r.classList.toggle('wide', rot || w > h);
  }
  async function goFull() {
    if (!D.set.ori || !matchMedia('(pointer:coarse)').matches) return;
    const r = document.documentElement;
    try { if (!document.fullscreenElement && !matchMedia('(display-mode:standalone)').matches && r.requestFullscreen) await r.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { /* 안 되면 orient() 가 눕혀 그린다 */ }
  }
  addEventListener('resize', orient);
  function menu() {
    gen++; tap = null; clearTimeout(idle); Sound.hush(); $('modal').hidden = true; $('game').hidden = true; $('menu').hidden = false; orient();
    $('wallet').textContent = '내 돈 ' + won(D.me); $('resume').hidden = !D.game;
    $('levels').innerHTML = [1, 2, 3, 4].map(i => `<button data-l="${i}">${Cards.avatar(i, 'calm')}<b>${WHO[i].tag}</b><span>${WHO[i].name}, ${D.rec[i][0] + D.rec[i][1] ? D.rec[i][0] + '승 ' + D.rec[i][1] + '패' : WHO[i].desc}</span><em>1점 ${won(unitOf(i))}</em></button>`).join('');
  }
  $('levels').onclick = e => { const b = e.target.closest('[data-l]'); if (b) enter(+b.dataset.l); };
  async function enter(l, resume) { Sound.init(); goFull(); if (D.me < 100) await fill(); start(l, resume); }
  $('resume').onclick = () => enter(D.lv, true);
  $('quit').onclick = async () => { // 물음이 열려 있을 땐 창이 덮고 있어 눌리지 않는다
    const a = await ask('<h2>잠깐 쉴까요?</h2><p>하던 판은 그대로 남아 있어요.</p>' + btns([['m', '처음으로', ''], ['s', '소리·속도', ''], ['', '계속하기', 'red']]));
    if (a === 'm') menu(); else if (a === 's') settings();
  };
  async function settings() {
    for (;;) {
      const o = (t, k, a) => `<div class="opt"><span>${t}</span><div>${a.map(x => `<button data-v="${k}:${x[0]}" class="${+D.set[k] === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div></div>`;
      const a = await ask('<h2>소리·속도</h2>' + o('패 소리', 'sfx', [[1, '켜기'], [0, '끄기']]) + o('상대가 말하고 놀리기', 'talk', [[1, '켜기'], [0, '끄기']]) + o('속도', 'sp', [[1.5, '느리게'], [1, '보통'], [.6, '빠르게']]) + o('화면', 'ori', [[1, '눕혀서'], [0, '세워서']]) + btns([['', '다 됐어요', 'gold']]), true);
      if (!a) return;
      const [k, v] = a.split(':'); D.set[k] = +v; apply(); save();
      if (k === 'ori') { if (+v) goFull(); else { try { screen.orientation.unlock(); } catch (e) { /* 잠금 없는 폰 */ } } orient(); }
      if (k === 'sfx' && +v) { Sound.init(); Sound.play('slap'); }
      if (k === 'talk') { if (+v) { Sound.init(); Sound.load(lv).then(() => Sound.talk(lv, 'ha', 0)); } else { Sound.hush(); $('bubble').hidden = true; } }
    }
  }
  function apply() { Sound.opt.sfx = !!D.set.sfx; Sound.opt.talk = !!D.set.talk; document.documentElement.style.setProperty('--sp', D.set.sp); }
  $('openSet').onclick = () => { Sound.init(); settings(); };
  $('openRules').onclick = () => ask(`<h2>규칙</h2><div class="rules">
    <p>같은 달 그림끼리 짝을 맞춰 가져옵니다. 색 띠가 뜬 패는 짝이 있어요. 손패와 바닥에서 <b>색과 숫자가 같은 것끼리</b> 짝이에요. 패 아래에 '홍단!'이라고 뜨면 그 패를 내서 홍단이 완성된다는 뜻이고, '홍단 2/3'은 석 장 중 두 장째라는 뜻이에요. <b>7점</b>이 되면 고나 스톱을 고릅니다.</p>
    <h3>점수</h3><p>광 3장 3점(비광이 끼면 2점), 4장 4점, 5장 15점<br>고도리(새 그림 3장) 5점<br>홍단·청단·초단 각각 3점<br>열끗 5장, 띠 5장부터 1점, 한 장 늘 때마다 1점<br>피 10장부터 1점, 한 장 늘 때마다 1점(쌍피는 2장, 쓰리피는 3장)<br>9월 술잔은 열끗과 쌍피 중 유리한 쪽으로 저절로 셉니다</p>
    <h3>보너스 패</h3><p>2피와 3피가 한 장씩 있어요. 내면 내 피가 되고, 상대 피도 한 장 가져오고, 새 패를 한 장 받아 이어서 칩니다. 뒤집다 나와도 내 거예요. 뻑이 나면 같이 묶여요.</p>
    <h3>미션</h3><p>판마다 하나씩 나와요. 이긴 사람이 미션을 했으면 그만큼 배가 됩니다.<br>무조건: 누가 이겨도 몇 배<br>그림 패: 이긴 사람이 가진 그림 한 장마다 +1배<br>먼저 모으기: 광 2장, 열끗 3장, 띠 4장 중 하나를 먼저 모은 사람<br>콤보: 낸 패와 뒤집은 패가 둘 다 맞을 때마다 +1배(5배까지)</p>
    <h3>폭탄 패</h3><p>폭탄을 터뜨리면 폭탄 패 두 장이 생겨요. 이 패를 누르면 손패를 안 내고 뒤집기만 합니다.</p>
    <h3>밀기</h3><p>이겼을 때 돈을 안 받고 밀면 다음 판이 2배, 14점 이상이면 4배까지 커져요.</p>
    <h3>상대 피 가져오기</h3><p>쪽, 따닥, 싹쓸이, 폭탄, 뻑 가져가기는 한 장, 자기가 싼 뻑을 먹으면 두 장. 마지막 패에서는 쪽·따닥·싹쓸이로 피를 못 가져와요.</p>
    <h3>두 배씩</h3><p>피박(진 쪽 피 7장 이하), 광박(진 쪽 광 없음), 고박(고 했다가 짐), 멍따(열끗 7장), 흔들기, 폭탄, 나가리 다음 판<br>1고 +1점, 2고 +2점, 3고부터는 두 배씩 커져요</p>
    <h3>바로 이기기</h3><p>같은 달 넉 장을 받으면 총통 10점, 세 번 싸면 7점</p>
    <p>1점 금액은 가진 돈에 맞춰 정해지고, 센 상대일수록 커요. 크게 지면 두세 판에 바닥나니 조심하세요! 돈은 첫 화면의 돈 채우기로 언제든 채울 수 있어요.</p>
    <p class="credit">화투 그림: <a href="https://commons.wikimedia.org/wiki/Category:SVG_Hwatu" target="_blank" rel="noopener">Hwatu</a> © Marcus Richert (Louie Mantia, Jr.의 Hanafuda 바탕, Spenĉjo 올림), <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. 크기와 여백을 고쳐 썼고, 고친 그림도 같은 조건으로 쓸 수 있습니다.</p></div>` + btns([['', '알겠어요', 'gold']]), true);

  /* 게임 중 화면이 꺼지지 않게, 돌아오면 소리도 되살리기 */
  let lock = null;
  async function awake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; /* 지원 안 하는 폰 */ } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.hush(); else if (!$('game').hidden) awake(); });
  document.addEventListener('pointerdown', () => Sound.init(), true);
  new ResizeObserver(() => { if (!$('game').hidden) { const old = Z && Z.grid.cols; measure(); if (V && old !== Z.grid.cols) V.slot = {}; layout(); } }).observe($('board'));
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* 없어도 놀이는 된다 */ });
  apply(); menu(); try { sessionStorage.removeItem('retry'); } catch (e) { /* 저장 막힌 폰 */ }
  if (location.hostname === 'localhost') window.__t = { get S() { return S; }, get V() { return V; }, get Z() { return Z; }, D, unitOf, cardEl, say, tap: c => tapCard(c), ready: () => !!tap };
})();
