/* 화면과 진행. 규칙은 engine.js, 그림은 cards.js, 소리는 sound.js. 0 = 나, 1 = 상대 */
(function () {
  'use strict';
  const E = Engine, $ = id => document.getElementById(id), KEY = 'gostop1', SEED = 30000;
  const UNIT = [0, 100, 200, 500, 1000], POT = UNIT.map(u => u * 300); // 난이도별 1점 금액, 상대 밑천(300점어치)
  const WHO = [null,
    { name: '삐약이', tag: '초보', desc: '실수투성이' },
    { name: '너굴이', tag: '중수', desc: '욕심쟁이' },
    { name: '여우댁', tag: '고수', desc: '눈치 백 단' },
    { name: '호선생', tag: '초고수', desc: '패를 다 외움' }];
  /* 대사: hello 시작, lead 이기는 중(놀림), behind 지는 중(징징), slow 오래 생각할 때,
     youBad 내가 뻑, meBad 자기 뻑, youGood 내가 잘함, meGood 자기가 잘함, youGo, meGo, win 상대 승, lost 상대 패, nag 나가리 */
  const LINES = [null, {
    hello: ['삐약! 잘 부탁드려요~', '오늘은 꼭 이길 거예요, 삐약!'],
    lead: ['삐약삐약~ 제가 이기고 있지요~', '어머, 저 초보인데요~? 삐약!', '메롱메롱~ 못 잡겠지요~'],
    behind: ['히잉, 살살 해 주세요~', '삐약… 저 울 거예요~', '한 번만 봐주세요, 네~?'],
    slow: ['삐약? 주무세요~?', '저 알 하나 낳고 올까요~?'],
    youBad: ['꺄하하! 뻑이다, 뻑!', '삐약! 고맙습니다~ 제가 먹을게요~'],
    meBad: ['으앙, 싸 버렸어요~', '삐약… 못 본 걸로 해 주세요~'],
    youGood: ['헉! 너무 잘하세요~', '삐약?! 어떻게 하셨어요~?'],
    meGood: ['우와, 저 천재인가 봐요~', '삐약삐약! 봤어요? 봤어요~?'],
    youGo: ['네? 고라고요~? 무서워요~'], meGo: ['고! 고! 삐약 고!'],
    win: ['만세! 제가 이겼어요~ 삐약!', '에헤헤, 병아리한테 졌대요~'],
    lost: ['으앙~ 엄마한테 이를 거예요~', '히잉, 한 판만 더 해요~'], nag: ['어라? 아무도 못 이겼네요~']
  }, {
    hello: ['도토리 걸고 한 판 할까요~?', '내 주머니가 비었거든요, 흐흐~'],
    lead: ['흐흐흐, 도토리가 쌓이네~', '이러다 집문서까지 따겠는데요~?', '아이고 배부르다~ 또 주세요~'],
    behind: ['어어, 내 도토리~! 돌려줘요~', '너굴너굴… 작전이 틀렸네~', '에잇, 오늘 패가 왜 이래~'],
    slow: ['패 닳겠어요~ 얼른 내요~', '낮잠 한숨 자고 올게요~'],
    youBad: ['어이쿠, 싸셨네~ 잘 먹겠습니다~', '흐흐, 그건 내 간식이네~'],
    meBad: ['앗, 뻑! 이건 연습이에요, 연습~', '너굴… 다시 하면 안 될까요~?'],
    youGood: ['엥? 그걸 가져가요~?', '아이고 아까워라, 내 건데~'],
    meGood: ['냠냠! 맛있다~', '이 맛에 고스톱 치지~'],
    youGo: ['고~? 욕심내다 큰코다쳐요~'], meGo: ['고! 배가 덜 찼어요~'],
    win: ['흐흐, 도토리 잘 받을게요~', '또 오세요~ 단골손님~'],
    lost: ['내 도토리… 겨울 어떡해~', '흥, 오늘은 봐준 거예요~'], nag: ['에이, 헛배만 불렀네~']
  }, {
    hello: ['어머, 또 지러 오셨어요~?', '호호, 살살 해 드릴게요~'],
    lead: ['호호호~ 벌써 끝난 것 같은데요~?', '어머나, 손이 미끄러우세요~?', '제 꼬리나 구경하세요~ 살랑살랑~'],
    behind: ['어머 어머, 이게 아닌데~', '흥! 꼬리가 다 빠지겠네~', '호호… 아직 안 끝났거든요~'],
    slow: ['호호, 화투패에 꽃 피겠어요~', '고민하면 주름 생겨요~'],
    youBad: ['어머! 싸셨어요~? 호호호~', '이런 건 제가 치워 드려야죠~'],
    meBad: ['어머, 창피해라~ 보지 마세요~', '아이참, 꼬리에 걸렸잖아요~'],
    youGood: ['어머, 제법이신데요~?', '흥, 그 정도는 저도 해요~'],
    meGood: ['호호, 이게 바로 기술이에요~', '눈 깜짝할 새 가져갔지요~?'],
    youGo: ['어머, 고요~? 후회하실 텐데~'], meGo: ['고! 더 놀다 가셔야죠~'],
    win: ['호호호, 여우한테 홀리셨네요~', '한 판 더~? 또 따 드릴게요~'],
    lost: ['어머, 이럴 리가 없는데~ 흑흑~', '흥! 한 판 더 해요, 얼른~'], nag: ['호호, 무승부라니 싱거워라~']
  }, {
    hello: ['어흥. 이 산에서 내가 제일 잘 치지.', '으흠, 도전을 받아 주마.'],
    lead: ['허허, 호랑이 굴에 들어왔구먼~', '어흥! 아직도 모르겠느냐~', '곶감이나 챙겨 오게나~'],
    behind: ['어, 어흥…? 이럴 리가 없는데~', '크흠! 발톱이 걸렸을 뿐이네~', '어흑, 호랑이 체면이 말이 아니네~'],
    slow: ['허허, 담배 한 대 피우던 시절 다 가겠네~', '으흠, 해가 저무는구먼~'],
    youBad: ['허허허! 고맙게 먹겠네~', '어흥! 뻑 냄새가 나는구먼~'],
    meBad: ['크흠… 원숭이도 나무에서 떨어지는 법~', '이, 이건 미끼라네~'],
    youGood: ['호오, 보통이 아니구먼~', '어흥? 그 수를 보았단 말인가~'],
    meGood: ['다 계산한 대로일세~', '허허, 이쯤이야~'],
    youGo: ['고라? 간이 배 밖에 나왔구먼~'], meGo: ['고! 어흥!'],
    win: ['허허, 백 년은 더 배우고 오게나~', '어흥! 잘 놀았네~'],
    lost: ['어흑… 이빨 빠진 호랑이가 됐네~', '크흥, 자네를 산신령으로 모시겠네~'], nag: ['으흠, 산이 고요하구먼~']
  }];

  /* ---------- 저장 ---------- */
  let D = { me: SEED, opp: POT.slice(), rec: [0, [0, 0], [0, 0], [0, 0], [0, 0]], set: { sfx: 1, talk: 1, sp: 1 }, carry: 1, starter: 0, lv: 1, game: null };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.opp) { D = Object.assign(D, o); if (!o.v) D.opp = D.opp.map((x, i) => x + Math.max(0, POT[i] - SEED)); } } catch (e) { /* 처음이거나 저장이 막힌 폰 */ }
  D.v = 2; // 1: 점당 금액이 모두 100원이던 때의 저장
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장 못 해도 놀이는 된다 */ } };
  const won = n => n.toLocaleString('ko-KR') + '원';
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- 카드 만들기 ---------- */
  const NAMES = { G: '광', Y: '열끗', T: '띠', P: '피', D: '쌍피' };
  const cardEl = Cards.face.map((src, i) => {
    const b = document.createElement('button');
    b.className = 'card'; b.innerHTML = `<span class="in"><img alt="" src="${src}"><img class="bk" alt="" src="${Cards.back}"></span>`;
    b.onclick = () => tapCard(i);
    $('cards').append(b); return b;
  });
  const badge = Array.from({ length: 9 }, (_, i) => { const e = document.createElement('div'); e.className = 'cnt'; if (i === 8) e.id = 'deckN'; $('cards').append(e); return e; });

  /* ---------- 배치: 창 크기에서 모든 자리를 계산해 잘리는 것이 없게 한다 ---------- */
  let V = null, Z = null, S = null, gen = 0, lv = 1;
  function measure() {
    const r = $('board').getBoundingClientRect(), W = r.width, H = r.height, z = { W, H };
    const box = (id, x, y, w, h) => { const s = $(id).style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; return { x, y, w, h }; };
    if (W > H * 1.15) { // 가로: 왼쪽 판과 손패, 오른쪽에 먹은 패
      const rw = Math.max(230, W * .36), lw = W - rw, hh = H * .34, bh = Math.max(46, H * .15);
      z.felt = box('felt', 0, 0, lw, H - hh); z.hand = { x: 0, y: H - hh, w: lw, h: hh };
      z.opp = box('opp', lw, 0, rw, bh); const t = (H - bh * 2) / 2;
      z.capO = box('capO', lw, bh, rw, t - 2); z.capM = box('capM', lw, bh + t, rw, t); z.me = box('me', lw, H - bh, rw, bh);
    } else {
      const bo = Math.min(96, Math.max(56, H * .1)), bm = Math.max(46, H * .07), c = H * .095, hh = Math.min(H * .29, W * .66);
      z.opp = box('opp', 0, 0, W, bo); z.capO = box('capO', 0, bo, W, c);
      const f = H - bo - bm - c * 2 - hh;
      z.felt = box('felt', 0, bo + c, W, f); z.capM = box('capM', 0, bo + c + f, W, c); z.me = box('me', 0, bo + c * 2 + f, W, bm);
      z.hand = { x: 0, y: H - hh, w: W, h: hh };
    }
    const fit = (cols, rows, b, k) => { const cw = b.w / cols, ch = b.h / rows; return { cols, rows, cw, ch, w: Math.min(cw * k, (ch - 8) / 1.52) }; };
    const f5 = fit(5, 3, z.felt, .7), f7 = fit(7, 2, z.felt, .7); z.grid = f5.w >= f7.w ? f5 : f7;
    z.deck = z.grid.cols === 5 ? 7 : 3;
    z.order = z.grid.cols === 5 ? [6, 8, 2, 12, 1, 3, 11, 13, 0, 4, 10, 14, 5, 9] : [2, 4, 9, 11, 10, 1, 5, 8, 12, 0, 6, 7, 13];
    const h5 = fit(5, 2, z.hand, .93), h10 = fit(10, 1, z.hand, .93); z.hg = h5.w >= h10.w ? h5 : h10;
    const bs = $('bubble').style, bx = z.opp.x + z.opp.h + 12;
    bs.left = bx + 'px'; bs.top = z.opp.y + 4 + 'px'; bs.width = z.opp.x + z.opp.w - bx - 6 + 'px'; bs.minHeight = z.opp.h - 8 + 'px';
    const ts = $('turn').style; ts.left = z.me.x + 132 + 'px'; ts.width = Math.max(0, z.me.w - 132 - 66) + 'px'; ts.top = z.me.y + z.me.h / 2 - 12 + 'px';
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
    const g = Z.grid, d = cell(Z.deck), dx = d.x + (g.cw - g.w) / 2, dy = d.y + (g.ch - g.w * 1.52) / 2;
    V.deck.forEach((c, i) => put(c, dx - Math.min(4, i / 5), dy - Math.min(4, i / 5), g.w, false, 1 + i));
    const n = badge[8]; n.textContent = V.deck.length ? V.deck.length + '장' : ''; n.style.left = dx + g.w / 2 + 'px'; n.style.top = dy + g.w * .76 - 10 + 'px';
    const by = {}; V.floor.forEach(c => (by[E.mon(c)] = by[E.mon(c)] || []).push(c));
    for (const m in V.slot) if (!by[m]) delete V.slot[m];
    for (const m in by) {
      const a = by[m], q = cell(slotOf(m)), k = a.length, st = k > 1 ? Math.min(g.w * .42, (g.cw - g.w - 4) / (k - 1)) : 0, x0 = q.x + (g.cw - g.w - st * (k - 1)) / 2, y = q.y + (g.ch - g.w * 1.52) / 2;
      a.forEach((c, i) => put(c, x0 + st * i, y + (k > 1 ? (i - (k - 1) / 2) * 3 : 0), g.w, true, 60 + i));
    }
    if (V.lift !== undefined) put(V.lift, dx - g.w * .1, dy - g.w * .3, g.w * 1.2, true, 300);
    // 손패
    const h = V.hands[0], H = Z.hg, rows = H.rows === 2 && h.length > 5 ? 2 : 1, per = rows === 2 ? Math.ceil(h.length / 2) : Math.max(1, h.length);
    h.forEach((c, i) => {
      const r = Math.floor(i / per), inRow = r ? h.length - per : Math.min(per, h.length), cw = Z.hand.w / Math.max(H.cols, 1);
      put(c, Z.hand.x + (Z.hand.w - cw * inRow) / 2 + cw * (i - r * per) + (cw - H.w) / 2, Z.hand.y + (Z.hand.h - rows * H.ch) / 2 + r * H.ch + (H.ch - H.w * 1.52) / 2, H.w, true, 100 + i);
    });
    const ow = Math.min(Z.opp.h * .4, Z.opp.w * .07), os = Math.min(ow * .5, (Z.opp.w * .16) / 9);
    V.hands[1].forEach((c, i) => put(c, Z.opp.x + Z.opp.w - 8 - ow - os * (V.hands[1].length - 1 - i), Z.opp.y + (Z.opp.h - ow * 1.52) / 2, ow, false, 20 + i));
    // 먹은 패
    [0, 1].forEach(p => {
      const b = p ? Z.capO : Z.capM, gs = [[], [], [], []];
      V.caps[p].forEach(c => gs['GYTP'.indexOf(E.KIND[c] === 'D' ? 'P' : E.KIND[c])].push(c));
      const land = Z.capM.h > Z.capM.w * .46, lines = land ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]], lh = b.h / lines.length, w = Math.min((lh - 6) / 1.52, b.w * .15);
      gs.forEach((_, i) => { badge[p * 4 + i].hidden = !gs[i].length; });
      lines.forEach((ln, li) => {
        const act = ln.filter(i => gs[i].length), cnt = act.reduce((a, i) => a + gs[i].length - 1, 0);
        const st = Math.min(w * .55, (b.w - 10 - act.length * w - (act.length - 1) * 10) / Math.max(1, cnt));
        let x = b.x + 5; const y = b.y + li * lh + (lh - w * 1.52) / 2;
        act.forEach(i => {
          gs[i].forEach((c, k) => put(c, x + st * k, y, w, true, 200 + k));
          const e = badge[p * 4 + i], num = i === 3 ? gs[3].reduce((a, c) => a + (E.KIND[c] === 'D' ? 2 : 1), 0) : gs[i].length;
          e.textContent = ['광', '열', '띠', '피'][i] + ' ' + num; e.style.left = x + 'px'; e.style.top = y + w * 1.52 - 17 + 'px';
          x += w + st * (gs[i].length - 1) + 10;
        });
      });
    });
  }
  function viewOf(s) {
    const fl = s.floor.concat(s.pend ? s.pend.held.concat(s.pend.d) : []);
    return { hands: [s.hands[0].slice().sort((a, b) => a - b), s.hands[1].slice()], floor: fl, deck: s.deck.slice(), caps: [s.caps[0].slice(), s.caps[1].slice()], slot: {} };
  }
  function bars() {
    $('oppScore').textContent = E.score(V.caps[1]).total; $('myScore').textContent = E.score(V.caps[0]).total;
    $('oppGo').textContent = S.go[1] ? S.go[1] + '고' : ''; $('myGo').textContent = S.go[0] ? S.go[0] + '고' : '';
    $('oppMoney').textContent = won(D.opp[lv]); $('myMoney').textContent = won(D.me);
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
  const FEEL = { hello: 'calm', lead: 'smug', behind: 'sad', slow: 'calm', youBad: 'smug', meBad: 'sad', youGood: 'wow', meGood: 'smug', youGo: 'wow', meGo: 'smug', win: 'smug', lost: 'sad', nag: 'wow' };
  function say(k) {
    const f = FEEL[k]; mood(f);
    if (!D.set.talk) return;
    const t = rnd(LINES[lv][k]), b = $('bubble');
    b.hidden = true; void b.offsetWidth; b.textContent = t; b.hidden = false;
    clearTimeout(bubT); bubT = setTimeout(() => { b.hidden = true; }, 3000);
    if (k !== 'hello') Sound.laugh(f === 'smug' ? 'giggle' : f === 'sad' ? 'sob' : f === 'wow' ? 'gasp' : 'tap', lv);
    const g = gen; setTimeout(() => { if (g === gen) Sound.talk(t, lv); }, k === 'hello' ? 0 : f === 'calm' ? 100 : 650);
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
  const cardBtns = a => '<div class="picks">' + a.map(c => `<button data-v="${c}" aria-label="${E.mon(c) + 1}월 ${NAMES[E.KIND[c]]}"><img alt="" src="${Cards.face[c]}"></button>`).join('') + '</div>';

  /* ---------- 사건 재생 ---------- */
  const rm = (a, c) => { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); };
  const FX = {
    jjok: ['쪽!', 'jjok', 'Good'], ppuk: ['뻑!', 'ppuk', 'Bad'], ttadak: ['따닥!', 'ttadak', 'Good'], sweep: ['싹쓸이!', 'sweep', 'Good'],
    bomb: ['폭탄!', 'bomb', 'Good'], shake: ['흔들기!', 'shake', ''], eatppuk: ['왕창!', 'eat', 'Good'], selfppuk: ['자뻑!', 'eat', 'Good']
  };
  async function animate(ev, g) {
    let spoke = false;
    for (const e of ev) {
      chk(g);
      if (e.t === 'hand') {
        e.cards.forEach(c => { rm(V.hands[e.p], c); V.floor.push(c); cardEl[c].classList.add('slam'); });
        layout(); await wait(250); chk(g);
        Sound.play(e.hit || e.bomb ? 'slap' : 'drop'); if (e.hit || e.bomb) spark(E.mon(e.cards[0]));
        await wait(300); e.cards.forEach(c => cardEl[c].classList.remove('slam'));
      } else if (e.t === 'flip') {
        rm(V.deck, e.card); V.lift = e.card; layout(); await wait(330); chk(g);
        delete V.lift; V.floor.push(e.card); cardEl[e.card].classList.add('slam', 'new'); layout(); await wait(240); chk(g);
        Sound.play('flip'); if (e.hit) spark(E.mon(e.card));
        await wait(380); cardEl[e.card].classList.remove('slam');
      } else if (e.t === 'fx') {
        const f = FX[e.k]; boom(f[0], e.k === 'ppuk'); Sound.play(f[1]);
        if (e.k === 'shake' && e.p === 1) { const x = document.createElement('div'); x.className = 'showc'; x.innerHTML = e.cards.map(c => `<img alt="" src="${Cards.face[c]}">`).join(''); x.style.left = Z.felt.x + Z.felt.w / 2 + 'px'; x.style.top = Z.felt.y + Z.felt.h * .72 + 'px'; $('fx').append(x); setTimeout(() => x.remove(), 1750); await wait(800); }
        if (f[2] && !spoke) { spoke = true; const k = (e.p ? 'me' : 'you') + f[2]; setTimeout(() => { if (g === gen) say(k); }, 500); }
        await wait(800);
      } else if (e.t === 'take') {
        e.cards.forEach(c => { rm(V.floor, c); V.caps[e.p].push(c); cardEl[c].classList.remove('new'); });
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
  function tapCard(c) { if (tap && V.hands[0].includes(c)) tap(c); else if (tap && S.pass[0] && V.deck.includes(c)) tap('flip'); }
  $('passBtn').onclick = () => tap && tap('flip');
  function hints(on) {
    cardEl.forEach((e, c) => e.classList.toggle('can', !!on && V.hands[0].includes(c) && V.floor.some(f => E.mon(f) === E.mon(c))));
    $('passBtn').hidden = !(on && S.pass[0]); $('passBtn').textContent = '그냥 뒤집기 ' + S.pass[0];
    $('turn').textContent = on && !S.pass[0] ? '내 차례예요' : '';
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
      const pl = mine.filter(m => !m.bomb && !m.shake);
      if (pl.length > 1) {
        const a = await ask('<h2>어느 패를 먹을까요?</h2>' + cardBtns(pl.map(m => m.pick))); chk(g);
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
          else { $('turn').textContent = WHO[lv].name + ' 차례'; await wait(550); chk(g); mv = E.ai.move(S, lv, null, 350); $('turn').textContent = ''; }
          ev = E.play(S, mv);
        } else if (S.phase === 'pick') {
          let k;
          if (p === 0) { do { k = await ask('<h2>뒤집은 패로 무엇을 먹을까요?</h2>' + cardBtns(S.pend.op)); chk(g); } while (!k); k = +k; } else k = E.ai.pick(S, lv, null, 250);
          ev = E.pick(S, k);
        } else {
          let go;
          if (p === 0) {
            const r = E.settle(S, 0); let a;
            do { a = await ask(`<h2>${E.score(S.caps[0]).total}점 났어요!</h2><p>지금 멈추면 <b>${r.points}점, ${won(Math.min(r.points * UNIT[lv], D.opp[lv]))}</b>을 따요.<br>고를 했다가 상대가 먼저 나면 두 배로 잃어요.</p>` + btns([['g', '고!', 'red'], ['s', '스톱', 'blue']])); chk(g); } while (!a);
            go = a === 'g';
          } else { await wait(500); chk(g); go = E.ai.go(S, lv, null, 400); }
          E.goStop(S, go); if (S.phase !== 'over') D.game = S; save();
          boom(go ? S.go[p] + '고!' : '스톱!'); Sound.play(go ? 'go' : 'stop'); bars();
          if (go) setTimeout(() => { if (g === gen) say(p ? 'meGo' : 'youGo'); }, 500);
          await wait(1300); continue;
        }
        save();
        const spoke = await animate(ev, g), d = diff();
        if (!spoke && S.phase === 'play' && Math.abs(d) >= 2 && Math.random() < .3) say(d > 0 ? 'lead' : 'behind'); else if (!spoke) mood();
      }
      await wait(500); chk(g); await finish(g);
    } catch (e) { if (e !== STOP) throw e; }
  }
  async function finish(g) {
    const r = S.res, w = r.w; let money = 0, extra = '';
    if (w >= 0) {
      money = Math.min(r.points * UNIT[lv], w ? D.me : D.opp[lv]);
      D.me += w ? -money : money; D.opp[lv] += w ? money : -money; D.rec[lv][w]++; D.starter = w; D.carry = 1;
      if (D.me < 100) extra = '<p>주머니가 비었어요. 돈은 마음껏 다시 채울 수 있어요!</p>';
      if (D.opp[lv] < 100) { D.opp[lv] = POT[lv]; extra = `<p>${WHO[lv].name} 돈을 몽땅 땄어요! 대단해요!</p>`; }
    } else D.carry = Math.min(8, D.carry * 2);
    D.game = null; save(); bars();
    Sound.play(w === 0 ? 'win' : w === 1 ? 'lose' : 'stop'); if (w === 0) setTimeout(() => Sound.play('coin'), 1200);
    boom(w === 0 ? '이겼다!' : w === 1 ? '졌네요' : '나가리', w !== 0); setTimeout(() => { if (g === gen) say(w === 0 ? 'lost' : w === 1 ? 'win' : 'nag'); }, 1000);
    await wait(2300); chk(g);
    const rows = w < 0 ? '' : '<table>' + r.parts.map(x => `<tr><td>${x[0]}</td><td>${x[1]}점</td></tr>`).join('') + (r.goAdd ? `<tr><td>${r.goAdd}고</td><td>+${r.goAdd}점</td></tr>` : '') + r.mul.map(x => `<tr><td>${x[0]}</td><td>×${x[1]}</td></tr>`).join('') + '</table>';
    const a = await ask(`<div class="svg">${Cards.avatar(lv, w === 0 ? 'sad' : w === 1 ? 'smug' : 'wow')}</div><h2>${w === 0 ? '이겼어요!' : w === 1 ? WHO[lv].name + ' 승리' : '나가리! 다음 판은 ' + D.carry + '배'}</h2>${rows}${w < 0 ? '' : `<div class="total ${w ? 'lost' : ''}">${r.points}점, ${w ? '-' : '+'}${won(money)}</div>`}${extra}` + btns([['m', '처음으로', ''], ['a', '한 판 더!', 'red']]), true);
    chk(g); if (a === 'a') { if (D.me < 100) { await fill(); chk(g); } start(lv); } else menu();
  }

  /* 돈 채우기: 언제든, 몇 번이든. 빈털터리일 때는 채워야 칠 수 있으니 닫기 단추가 없다 */
  async function fill() {
    const empty = D.me < 100;
    const a = await ask(`<h2>얼마나 채울까요?</h2><p>지금 ${won(D.me)} 있어요. 마음껏 채우세요!</p><div class="col">${[[30000, '3만 원'], [100000, '10만 원'], [1000000, '100만 원']].map(x => `<button data-v="${x[0]}" class="gold">${x[1]}</button>`).join('')}${empty ? '' : '<button data-v="">닫기</button>'}</div>`, true);
    if (!a) return;
    D.me += +a; save(); Sound.play('coin'); $('wallet').textContent = '내 돈 ' + won(D.me);
  }
  $('fill').onclick = () => { Sound.init(); fill(); };

  /* ---------- 화면 전환 ---------- */
  function start(level, resume) {
    const g = ++gen; Sound.init(); Sound.hush(); tap = null; lv = D.lv = level; $('modal').hidden = true; $('bubble').hidden = true; $('fx').innerHTML = '';
    if (resume && D.game) S = D.game; else { S = E.fresh(D.starter, D.carry); D.game = S.phase === 'over' ? null : S; }
    save(); $('menu').hidden = true; $('game').hidden = false; document.documentElement.style.setProperty('--sp', D.set.sp);
    $('oppName').textContent = `${WHO[lv].name} (${WHO[lv].tag})`; measure();
    const full = viewOf(S);
    V = { hands: [[], []], floor: [], deck: [...Array(48).keys()], caps: [[], []], slot: {} };
    hints(false); layout(); bars(); mood(); awake();
    setTimeout(async () => {
      if (g !== gen) return;
      V = full; Sound.play('deal'); layout(); bars();
      await wait(900); if (g !== gen) return;
      if (S.res && S.res.chongtong) { boom('총통!'); Sound.play('bomb'); await wait(1300); } else if (!resume) { say('hello'); if (S.carry > 1) boom(S.carry + '배 판!'); }
      loop(g);
    }, 350);
  }
  function menu() {
    gen++; tap = null; clearTimeout(idle); Sound.hush(); $('modal').hidden = true; $('game').hidden = true; $('menu').hidden = false;
    $('wallet').textContent = '내 돈 ' + won(D.me); $('resume').hidden = !D.game;
    $('levels').innerHTML = [1, 2, 3, 4].map(i => `<button data-l="${i}">${Cards.avatar(i, 'calm')}<b>${WHO[i].tag}</b><span>${WHO[i].name}, ${D.rec[i][0] + D.rec[i][1] ? D.rec[i][0] + '승 ' + D.rec[i][1] + '패' : WHO[i].desc}</span><em>1점 ${won(UNIT[i])}</em></button>`).join('');
  }
  $('levels').onclick = e => { const b = e.target.closest('[data-l]'); if (b) enter(+b.dataset.l); };
  async function enter(l, resume) { Sound.init(); if (D.me < 100) await fill(); start(l, resume); }
  $('resume').onclick = () => enter(D.lv, true);
  $('quit').onclick = async () => { // 물음이 열려 있을 땐 창이 덮고 있어 눌리지 않는다
    const a = await ask('<h2>잠깐 쉴까요?</h2><p>하던 판은 그대로 남아 있어요.</p>' + btns([['m', '처음으로', ''], ['s', '소리·속도', ''], ['', '계속하기', 'red']]));
    if (a === 'm') menu(); else if (a === 's') settings();
  };
  async function settings() {
    for (;;) {
      const o = (t, k, a) => `<div class="opt"><span>${t}</span><div>${a.map(x => `<button data-v="${k}:${x[0]}" class="${+D.set[k] === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div></div>`;
      const a = await ask('<h2>소리·속도</h2>' + o('패 소리', 'sfx', [[1, '켜기'], [0, '끄기']]) + o('상대가 말하고 놀리기', 'talk', [[1, '켜기'], [0, '끄기']]) + o('속도', 'sp', [[1.5, '느리게'], [1, '보통'], [.6, '빠르게']]) + btns([['', '다 됐어요', 'gold']]), true);
      if (!a) return;
      const [k, v] = a.split(':'); D.set[k] = +v; apply(); save();
      if (k === 'sfx' && +v) { Sound.init(); Sound.play('slap'); }
      if (k === 'talk') { if (+v) { Sound.init(); Sound.laugh('giggle', lv); } else { Sound.hush(); $('bubble').hidden = true; } }
    }
  }
  function apply() { Sound.opt.sfx = !!D.set.sfx; Sound.opt.talk = !!D.set.talk; document.documentElement.style.setProperty('--sp', D.set.sp); }
  $('openSet').onclick = () => { Sound.init(); settings(); };
  $('openRules').onclick = () => ask(`<h2>규칙</h2><div class="rules">
    <p>같은 달 그림끼리 짝을 맞춰 가져옵니다. 왼쪽 위 숫자가 달이에요. 노란 테두리 패는 바닥에 짝이 있어요. <b>7점</b>이 되면 고나 스톱을 고릅니다.</p>
    <h3>점수</h3><p>광 3장 3점(비광이 끼면 2점), 4장 4점, 5장 15점<br>고도리(새 그림 3장) 5점<br>홍단·청단·초단 각각 3점<br>열끗 5장, 띠 5장부터 1점, 한 장 늘 때마다 1점<br>피 10장부터 1점, 한 장 늘 때마다 1점(쌍피는 2장)<br>9월 술잔은 열끗과 쌍피 중 유리한 쪽으로 저절로 셉니다</p>
    <h3>상대 피 가져오기</h3><p>쪽, 따닥, 싹쓸이, 폭탄, 뻑 가져가기는 한 장, 자기가 싼 뻑을 먹으면 두 장. 마지막 패에서는 쪽·따닥·싹쓸이로 피를 못 가져와요.</p>
    <h3>두 배씩</h3><p>피박(진 쪽 피 7장 이하), 광박(진 쪽 광 없음), 고박(고 했다가 짐), 멍따(열끗 7장), 흔들기, 폭탄, 나가리 다음 판<br>1고 +1점, 2고 +2점, 3고부터는 두 배씩 커져요</p>
    <h3>바로 이기기</h3><p>같은 달 넉 장을 받으면 총통 10점, 세 번 싸면 7점</p>
    <p>1점에 초보 100원, 중수 200원, 고수 500원, 초고수 1,000원입니다. 첫 화면의 돈 채우기로 언제든 채울 수 있어요.</p></div>` + btns([['', '알겠어요', 'gold']]), true);

  /* 게임 중 화면이 꺼지지 않게, 돌아오면 소리도 되살리기 */
  let lock = null;
  async function awake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; /* 지원 안 하는 폰 */ } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.hush(); else if (!$('game').hidden) awake(); });
  document.addEventListener('pointerdown', () => Sound.init(), true);
  new ResizeObserver(() => { if (!$('game').hidden) { const old = Z && Z.grid.cols; measure(); if (V && old !== Z.grid.cols) V.slot = {}; layout(); } }).observe($('board'));
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* 없어도 놀이는 된다 */ });
  apply(); menu();
  if (location.hostname === 'localhost') window.__t = { get S() { return S; }, get V() { return V; }, get Z() { return Z; }, D, cardEl, say, tap: c => tapCard(c), ready: () => !!tap };
})();
