// Border Paper — musique de fond originale, générée en direct avec la Web Audio API.
// Marche lente en ré mineur : basse « oom-pah », accords façon accordéon, mélodie cuivrée, caisse claire.
// Intensité 0 (menus, journaux, soirées) : accords + basse. Intensité 1 (au guichet) : tout l'orchestre.
window.Music = (() => {
  const KEY = "bp.music";
  let on = true;
  try { on = localStorage.getItem(KEY) !== "0"; } catch (_) {}

  const CH = { Dm:[57,62,65], Gm:[55,58,62], A:[57,61,64], Bb:[58,62,65], F:[57,60,65], C:[55,60,64] };
  const RT = { Dm:38, Gm:43, A:45, Bb:46, F:41, C:36 };
  const _ = null; // silence
  // 16 mesures : partie A (le guichet) puis partie B (la nuit qui tombe)
  const SONG = [
    {c:["Dm"],m:[[74,1],[69,.5],[69,.5],[74,1],[76,1]]},
    {c:["Dm"],m:[[77,1.5],[76,.5],[74,1],[_,1]]},
    {c:["Gm"],m:[[79,1],[77,.5],[76,.5],[74,1],[70,1]]},
    {c:["A"], m:[[69,2],[73,1],[76,1]]},
    {c:["Dm"],m:[[74,1],[77,.5],[77,.5],[81,1],[79,.5],[77,.5]]},
    {c:["Bb"],m:[[77,1],[74,1],[70,2]]},
    {c:["Gm","A"],m:[[67,1],[70,1],[69,1],[73,1]]},
    {c:["Dm"],m:[[74,3],[_,1]]},
    {c:["Bb"],m:[[77,2],[74,1],[70,1]]},
    {c:["F"], m:[[72,2],[69,2]]},
    {c:["Gm"],m:[[70,1],[74,1],[79,1.5],[77,.5]]},
    {c:["Dm"],m:[[77,2],[_,2]]},
    {c:["Bb"],m:[[74,1],[77,1],[82,1.5],[81,.5]]},
    {c:["C"], m:[[79,2],[76,1],[72,1]]},
    {c:["A"], m:[[76,1],[73,1],[69,1],[76,1]]},
    {c:["A"], m:[[73,2],[69,2]]}
  ];
  const BEATS = SONG.length * 4;

  // Partition aplatie : {b: temps, k: instrument, n: note MIDI, d: durée en temps}
  const EV = [];
  SONG.forEach((bar, i) => {
    const b0 = i * 4, per = 4 / bar.c.length;
    bar.c.forEach((c, j) => EV.push({ b: b0 + j * per, k: "pad", n: CH[c], d: per }));
    for (let q = 0; q < 4; q++) {
      const c = bar.c[Math.floor(q / per)];
      EV.push({ b: b0 + q, k: "bass", n: RT[c] + (q % 2 ? 7 : 0), d: .8 });
      EV.push({ b: b0 + q, k: q % 2 ? "snare" : "kick", d: .2 });
    }
    let t = b0;
    bar.m.forEach(([n, d]) => { if (n !== null) EV.push({ b: t, k: "mel", n, d }); t += d; });
  });
  EV.sort((a, b) => a.b - b.b);

  let ctx = null, master, bus = {}, noise, timer = null, idx = 0, loopT = 0, bpm = 84, nextBpm = 84, level = 0;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const spb = () => 60 / bpm;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    for (const [k, v] of Object.entries({ pad: .5, bass: .6, mel: 0, drum: 0 })) {
      bus[k] = ctx.createGain(); bus[k].gain.value = v; bus[k].connect(master);
    }
    const len = ctx.sampleRate * .2; noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function env(g, t, a, peak, dur, rel) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur - rel));
    g.gain.linearRampToValueAtTime(0, t + dur);
  }

  function play(e, t) {
    const dur = e.d * spb();
    if (e.k === "pad") {
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      const g = ctx.createGain(); env(g, t, .25, .05, dur, .3); f.connect(g).connect(bus.pad);
      e.n.forEach(n => [-7, 7].forEach(dt => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(n); o.detune.value = dt;
        o.connect(f); o.start(t); o.stop(t + dur + .05);
      }));
    } else if (e.k === "bass") {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = mtof(e.n);
      env(g, t, .01, .5, dur, .12); o.connect(g).connect(bus.bass); o.start(t); o.stop(t + dur + .05);
    } else if (e.k === "mel") {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = "square"; o.frequency.value = mtof(e.n); f.type = "lowpass"; f.frequency.value = 1700;
      lfo.frequency.value = 5; lg.gain.value = 8; lfo.connect(lg).connect(o.detune);
      env(g, t, .03, .12, dur * .95, .1); o.connect(f).connect(g).connect(bus.mel);
      o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
    } else if (e.k === "kick") {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
      g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g).connect(bus.drum); o.start(t); o.stop(t + .2);
    } else if (e.k === "snare") {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = "highpass"; f.frequency.value = 1800;
      g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
      s.connect(f).connect(g).connect(bus.drum); s.start(t); s.stop(t + .15);
    }
  }

  function tick() {
    const ahead = ctx.currentTime + .25;
    while (true) {
      if (idx >= EV.length) { loopT += BEATS * spb(); idx = 0; bpm = nextBpm; }
      const t = loopT + EV[idx].b * spb();
      if (t > ahead) break;
      if (t >= ctx.currentTime - .05) play(EV[idx], t);
      idx++;
    }
  }

  function applyLevel() {
    if (!ctx) return;
    const t = ctx.currentTime;
    bus.mel.gain.setTargetAtTime(level ? .5 : 0, t, .8);
    bus.drum.gain.setTargetAtTime(level ? .45 : 0, t, .8);
  }

  function start() {
    if (!on) return;
    try {
      if (!ctx) setup();
      if (ctx.state === "suspended") ctx.resume();
      if (!timer) { idx = 0; loopT = ctx.currentTime + .1; timer = setInterval(tick, 50); }
      master.gain.setTargetAtTime(.32, ctx.currentTime, .5);
      applyLevel();
    } catch (e) { console.warn("Musique indisponible", e); }
  }

  function stop() {
    if (!ctx) return;
    master.gain.setTargetAtTime(0, ctx.currentTime, .2);
    setTimeout(() => { if (!on && timer) { clearInterval(timer); timer = null; ctx.suspend(); } }, 600);
  }

  function toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (_) {}
    if (on) { if (ctx && ctx.state === "suspended") ctx.resume(); start(); } else stop();
    return on;
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  return {
    start, toggle,
    isOn: () => on,
    setIntensity: l => { level = l; applyLevel(); },
    setTempo: b => { nextBpm = b; },
    _debug: () => ({ ctx: ctx && ctx.state, timer: !!timer, idx, bpm, level })
  };
})();
