/* 효과음은 전부 그 자리에서 합성(음원 파일 없음). 말소리는 폰에 든 한국어 음성, 없으면 옹알이로 대신한다 */
(function (g) {
  'use strict';
  let ac = null, out = null, noiseBuf = null, voice = null;
  const opt = { sfx: true, talk: true };

  function init() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ac = new A();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
      out = ac.createGain(); out.gain.value = .9; out.connect(comp); 
      const soft = ac.createWaveShaper(), cv = new Float32Array(1025); // 겹쳐도 찢어지지 않게 부드럽게 눌러 준다
      for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 1.5) * .98;
      soft.curve = cv; comp.connect(soft); soft.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // 아이폰은 첫 터치 때 한 번 말하게 해 둬야 나중에 말이 나온다
      if (g.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
    }
    if (ac.state !== 'running') ac.resume();
  }
  const ready = () => opt.sfx && ac && ac.state === 'running';

  /* 재료: 음 하나 / 잡음 하나 */
  function tone(t, f0, f1, len, vol, type, o) {
    o = o || {};
    const s = ac.createOscillator(), v = ac.createGain(), T = ac.currentTime + t + .012;
    s.type = type || 'sine'; s.frequency.setValueAtTime(f0, T); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + len);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = o.depth || 20; l.connect(lg); lg.connect(s.frequency); l.start(T); l.stop(T + len); }
    v.gain.setValueAtTime(0.0001, T); v.gain.exponentialRampToValueAtTime(vol, T + (o.att || .004)); v.gain.exponentialRampToValueAtTime(0.0001, T + len);
    let n = s;
    if (o.bp) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = o.bp; b.Q.value = o.q || 2; s.connect(b); n = b; }
    n.connect(v); v.connect(out); s.start(T); s.stop(T + len + .02);
  }
  function noise(t, len, vol, type, f0, f1, q) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), T = ac.currentTime + t + .012;
    s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q || .8;
    b.frequency.setValueAtTime(f0, T); b.frequency.exponentialRampToValueAtTime(f1 || f0, T + len);
    v.gain.setValueAtTime(vol, T); v.gain.exponentialRampToValueAtTime(0.0001, T + len);
    s.connect(b); b.connect(v); v.connect(out); s.start(T, Math.random() * .5); s.stop(T + len + .02);
  }
  /* 담요 위에 패를 내리치는 소리: 날카로운 '짝' + 플라스틱 '딱' + 묵직한 '퍽' */
  function slap(t, k) {
    k = k || 1;
    noise(t, .04, 1.6 * k, 'highpass', 2600);
    noise(t + .001, .1, 2 * k, 'bandpass', 1700, 800, 1);
    noise(t + .034, .09, .45 * k, 'bandpass', 1500, 900, 1);          // 방 안에 울리는 짧은 메아리
    tone(t, 1250, 700, .05, .8 * k, 'square', { bp: 1500, q: 1.5 });
    tone(t, 520, 240, .09, .7 * k, 'triangle');                       // 폰 스피커로도 들리는 몸통 소리
    tone(t, 210, 62, .17, 1 * k, 'sine');
  }
  const ha = (t, f, v) => { tone(t, f, f * .82, .1, v, 'sawtooth', { bp: 950, q: 2.2, att: .012 }); tone(t, f, f * .82, .1, v * .5, 'sawtooth', { bp: 2500, q: 4, att: .012 }); noise(t, .05, v * .12, 'highpass', 3000); };
  const PITCH = [0, 1.45, 1, 1.2, .55];

  const S = {
    slap: () => slap(0, 1.15),
    drop: () => { slap(0, .55); },
    flip: () => { noise(0, .05, .35, 'highpass', 3500); slap(.03, .75); },
    take: () => { for (let i = 0; i < 3; i++) noise(i * .05, .06, .3, 'bandpass', 2200 + i * 500, 3400, 1.5); },
    deal: () => { for (let i = 0; i < 10; i++) noise(i * .075, .045, .4, 'highpass', 2400 + (i % 3) * 400); },
    tap: () => tone(0, 700, 900, .06, .2, 'triangle'),
    jjok: () => { noise(0, .03, .4, 'highpass', 4000); tone(0, 500, 2300, .11, .7, 'sine'); tone(.13, 900, 2600, .09, .5, 'sine'); },
    ppuk: () => { tone(0, 150, 62, .55, .9, 'sawtooth', { vib: 24, depth: 38, bp: 420, q: .8 }); noise(0, .4, .35, 'lowpass', 700, 200); },
    ttadak: () => { slap(0, 1); slap(.12, 1.25); tone(.2, 900, 1800, .15, .3, 'triangle'); },
    sweep: () => { noise(0, .45, .9, 'bandpass', 500, 5000, 1.4); slap(.42, 1.1); [988, 1319, 1760].forEach((f, i) => tone(.5 + i * .07, f, f, .2, .3, 'triangle')); },
    bomb: () => { tone(0, 1500, 300, .3, .25, 'sine'); slap(.3, 1.3); noise(.3, .9, 1.3, 'lowpass', 1800, 80); tone(.3, 130, 28, .8, 1.3, 'sine'); },
    shake: () => { for (let i = 0; i < 7; i++) { noise(i * .08, .05, .55, 'bandpass', 2600 + (i % 2) * 900, 0, 3); tone(i * .08, 1500, 1200, .03, .2, 'square', { bp: 1700 }); } },
    eat: () => { slap(0, 1.1); [660, 880, 1100, 1320].forEach((f, i) => tone(.08 + i * .06, f, f * 1.02, .16, .32, 'triangle')); },
    steal: () => { tone(0, 700, 1500, .1, .35, 'square', { bp: 1500 }); tone(.1, 1000, 2100, .12, .35, 'square', { bp: 1900 }); },
    go: () => { [392, 523, 659, 784].forEach((f, i) => { tone(i * .09, f, f, .3, .32, 'sawtooth', { bp: 1400, q: .7 }); noise(i * .09, .04, .4, 'highpass', 3000); }); tone(.36, 98, 60, .4, .9, 'sine'); },
    stop: () => { tone(0, 784, 784, .14, .4, 'triangle'); tone(.14, 523, 523, .4, .45, 'triangle'); tone(.14, 90, 50, .3, .8, 'sine'); },
    win: () => { // 꽹과리 장단 + 오음계
      [523, 587, 659, 784, 880, 1047, 880, 1047, 1319].forEach((f, i) => tone(i * .12, f, f, .28, .34, 'triangle'));
      [0, 3, 4, 6, 7, 8].forEach(i => { noise(i * .12, .12, .3, 'bandpass', 3800, 3500, 9); tone(i * .12, 120, 60, .12, .7, 'sine'); });
    },
    lose: () => { [392, 370, 349].forEach((f, i) => tone(i * .28, f, f * .98, .26, .4, 'sawtooth', { bp: 800, q: 1 })); tone(.84, 330, 200, .9, .45, 'sawtooth', { bp: 750, q: 1, vib: 7, depth: 14 }); },
    coin: () => { for (let i = 0; i < 6; i++) tone(i * .07, 1500 + i * 130, 1550 + i * 130, .1, .22, 'square', { bp: 3000 }); },
    giggle: lv => { const p = 420 * (PITCH[lv] || 1), n = lv === 4 ? 4 : 6; for (let i = 0; i < n; i++) ha(i * (lv === 4 ? .19 : .125), p * (1.12 - i * .035 + (i % 2) * .05), .75); },
    sob: lv => { const p = 640 * (PITCH[lv] || 1); tone(0, p * 1.25, p * .8, .5, .4, 'triangle', { vib: 9, depth: 45, att: .05 }); tone(.58, p, p * 1.3, .1, .28, 'triangle', { att: .02 }); tone(.74, p * 1.15, p * .6, .6, .4, 'triangle', { vib: 8, depth: 40, att: .05 }); },
    gasp: lv => { const p = 520 * (PITCH[lv] || 1); tone(0, p, p * 2, .2, .4, 'triangle', { att: .03 }); noise(0, .16, .2, 'bandpass', 1500, 3200, 1); }
  };
  const TONE = [0, { pitch: 1.95, rate: 1.12 }, { pitch: 1.35, rate: 1.05 }, { pitch: 1.6, rate: 1.18 }, { pitch: .55, rate: .95 }];
  function findVoice() {
    if (!g.speechSynthesis) return;
    const v = speechSynthesis.getVoices().filter(x => /^ko/i.test(x.lang));
    voice = v.find(x => x.localService) || v[0] || null;
  }
  if (g.speechSynthesis) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice); }
  function talk(text, lv) {
    if (!opt.talk || !ac) return;
    const plain = text.replace(/[~♪…]/g, ' ').replace(/\s+/g, ' ').trim();
    if (voice) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plain);
      u.voice = voice; u.lang = 'ko-KR'; u.pitch = TONE[lv].pitch; u.rate = TONE[lv].rate; u.volume = 1;
      speechSynthesis.speak(u);
    } else if (ready()) {
      let t = 0; const p = 330 * PITCH[lv];
      for (const ch of plain.slice(0, 22)) {
        if (/[가-힣]/.test(ch)) { const f = p * (1 + (ch.charCodeAt(0) % 7) * .06); tone(t, f, f * 1.08, .085, .4, 'sawtooth', { bp: 700 + (ch.charCodeAt(0) % 5) * 330, q: 3, att: .01 }); t += .095; } else t += .09;
      }
    }
  }
  g.Sound = {
    opt, init, talk,
    play(k, lv) { if (ready() && S[k]) S[k](lv); },
    laugh(k, lv) { if (opt.talk && ready()) S[k](lv); }, // 놀리기를 끄면 같이 꺼지는 소리
    hush() { if (g.speechSynthesis) speechSynthesis.cancel(); },
    names: Object.keys(S), hasVoice: () => !!voice
  };
})(window);
