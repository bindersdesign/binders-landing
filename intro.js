/* 표지 인트로 (4초, 휴대폰 3초)
   혼돈(BRAND / VISUAL / DESIGN) → 세 단어 Signal 색 → 합쳐져 SEEN → 앞에 WE MAKE IT → 마침표 → 메뉴/아래 글 등장
   클릭/스크롤/키를 누르면 바로 끝 화면. 기획: 인트로_기획.md v2 */
(async () => {
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const hero = $('#hero'), line = $('#hxLine');
  if (!hero || !line) return;
  const mobile = matchMedia('(max-width:720px)').matches;
  const play = root.classList.contains('hx-play') && window.gsap;

  // 격자선
  const cols = mobile ? 6 : 12;
  for (let i = 0; i < cols; i++) $('#hxGrid').appendChild(document.createElement('i'));

  // 문장 크기: 화면 폭에 맞춤
  function fit() {
    line.style.setProperty('--hs', '100px');
    const target = innerWidth * (mobile ? 0.66 : 0.58);
    const w = mobile ? line.querySelector('.hx-l1').scrollWidth : line.scrollWidth;
    line.style.setProperty('--hs', Math.min(100 * target / w, 260) + 'px');
  }
  try { await document.fonts.load('700 100px "Mona Sans"'); } catch (e) {}
  fit();
  addEventListener('resize', fit);

  const done = () => {
    root.classList.remove('hx-play');
    $('#hxChaos').style.display = 'none';
    $('#hxBars').style.display = 'none';
  };
  if (!play) { done(); return; }

  // 혼돈 줄
  const hr = () => hero.getBoundingClientRect();
  const fs = Math.min(innerHeight * (mobile ? 0.085 : 0.1), innerWidth * (mobile ? 0.13 : 0.085));
  hero.style.setProperty('--fs', fs + 'px');
  const rows = ['BRAND', 'VISUAL', 'DESIGN'].map((word, r) => {
    const row = document.createElement('div'); row.className = 'hx-row';
    const track = document.createElement('div'); track.className = 'hx-track';
    const spans = [];
    for (let k = 0; k < 16; k++) {
      const s = document.createElement('span'); s.textContent = word;
      if (k % 3 === 1) s.classList.add('dim');
      track.appendChild(s); spans.push(s);
    }
    row.appendChild(track); $('#hxChaos').appendChild(row);
    return { row, track, spans, dir: r % 2 ? 1 : -1, speed: (r === 1 ? 1.25 : 0.9) * innerWidth * 0.55, x0: 0, x: 0 };
  });
  rows.forEach((o, r) => { const w = o.track.scrollWidth; o.x0 = o.dir > 0 ? -w * 0.55 : -w * 0.15 - r * 120; });

  const bars = Array.from({ length: mobile ? 3 : 5 }, () => {
    const b = document.createElement('div'); b.className = 'hx-bar'; $('#hxBars').appendChild(b); return b;
  });

  let running = false, t0 = 0, lastFx = 0;
  function loop(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    rows.forEach((o, r) => {
      o.x = o.x0 + o.dir * o.speed * t;
      o.track.style.transform = `translateX(${o.x}px)`;
      o.spans.forEach((s, i) => {
        const wd = 75 + 50 * (0.5 + 0.5 * Math.sin(t * 7 + i * 0.9 + r * 1.7));
        s.style.fontVariationSettings = `"wdth" ${wd.toFixed(1)}`;
      });
    });
    if (now - lastFx > 75) {
      lastFx = now;
      const top = hr().top;
      bars.forEach(b => {
        if (Math.random() < 0.45) {
          const r = rows[(Math.random() * rows.length) | 0].row.getBoundingClientRect();
          b.style.display = 'block';
          b.style.top = (r.top - top + fs * 0.14) + 'px';
          b.style.height = (fs * 0.72) + 'px';
          b.style.width = (innerWidth * (0.08 + Math.random() * 0.4)) + 'px';
          b.style.transform = `translateX(${Math.random() * innerWidth * 0.85}px)`;
        } else b.style.display = 'none';
      });
    }
    requestAnimationFrame(loop);
  }
  function stopChaos() {
    running = false;
    bars.forEach(b => b.style.display = 'none');
    rows.forEach(o => o.spans.forEach(s => { s.style.fontVariationSettings = '"wdth" 100'; }));
  }

  const seen = $('#hxSeen'), dot = $('#hxDot');
  const words = gsap.utils.toArray('.hx-w>b');
  const SIG = '#F42F1C';
  let picked = [];

  function lock() {
    stopChaos();
    const cx = innerWidth / 2;
    picked = rows.map(o => {
      let best = null, bd = Infinity;
      o.spans.forEach(s => {
        const r = s.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - cx);
        if (d < bd) { bd = d; best = s; }
      });
      const r = best.getBoundingClientRect();
      o.track.style.transform = '';
      gsap.set(o.track, { x: o.x });
      gsap.to(o.track, { x: o.x + (cx - (r.left + r.width / 2)), duration: 0.38, ease: 'expo.out' });
      o.spans.forEach(s => { if (s !== best) gsap.to(s, { opacity: 0, duration: 0.2 }); });
      best.classList.remove('dim');
      gsap.to(best, { opacity: 1, color: SIG, duration: 0.12 });
      return best;
    });
  }
  function squeeze() {
    const h = hr(), midY = h.top + h.height / 2;
    picked.forEach(s => {
      const r = s.getBoundingClientRect();
      gsap.to(s, { scaleX: 0.04, y: midY - (r.top + r.height / 2), duration: 0.32, ease: 'power3.in' });
    });
  }
  function placeSeen() {
    gsap.set(seen, { x: 0, y: 0 });
    const r = seen.getBoundingClientRect(), h = hr();
    return { x: innerWidth / 2 - (r.left + r.width / 2), y: h.top + h.height / 2 - (r.top + r.height / 2) };
  }

  const head = $('.head'), foot = $('.hx-foot');
  gsap.ticker.lagSmoothing(0);
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: finish });
  if (mobile) tl.timeScale(4 / 3);
  const counter = { v: 0 };

  tl.to('#hxGrid i', { scaleY: 1, duration: 0.5, stagger: 0.025, ease: 'power2.out' }, 0);
  tl.to(counter, { v: 100, duration: 2.3, ease: 'none',
    onUpdate: () => { $('#hxCounter').textContent = String(Math.round(counter.v)).padStart(3, '0'); } }, 0);
  tl.add(() => { t0 = performance.now(); running = true; requestAnimationFrame(loop); }, 0.3);
  tl.from('#hxChaos', { opacity: 0, duration: 0.15, ease: 'none' }, 0.3);
  tl.add(lock, 1.3);
  tl.add(squeeze, 1.8);
  tl.add(() => {
    $('#hxChaos').style.display = 'none';
    hero.classList.add('hx-stage-on');
    const d = placeSeen();
    gsap.set(seen, { x: d.x, y: d.y, scaleX: 0.04 });
  }, 2.12);
  tl.to(seen, { scaleX: 1, duration: 0.3 }, 2.13);
  tl.to('#hxCounter', { opacity: 0, duration: 0.3, ease: 'none' }, 2.2);
  tl.to(seen, { x: 0, y: 0, duration: 0.8, ease: 'expo.inOut' }, 2.3);
  tl.fromTo(words, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.6, stagger: 0.14, immediateRender: true }, 2.5);
  tl.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 3.1);
  tl.fromTo(head, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 3.4);
  tl.fromTo(foot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 }, 3.5);

  function finish() {
    stopChaos();
    gsap.set([head, foot, seen, dot, words, '#hxGrid i'], { clearProps: 'all' });
    done();
    ['wheel', 'touchstart', 'keydown', 'click'].forEach(ev => removeEventListener(ev, skip));
  }
  function skip() { if (tl.progress() < 1) { tl.progress(1); tl.kill(); finish(); } }
  ['wheel', 'touchstart', 'keydown', 'click'].forEach(ev => addEventListener(ev, skip, { passive: true }));

  // 확인용: 주소 끝에 ?at=초 를 붙이면 그 순간에서 멈춤
  const at = parseFloat(new URLSearchParams(location.search).get('at'));
  if (!isNaN(at)) tl.call(() => { tl.pause(); running = false; }, null, at);
})();
