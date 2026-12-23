/* 표지 인트로 (4초, PC/휴대폰 같음 — 2026-12-17) — 반복 재생
   혼돈(BRAND / VISUAL / DESIGN) → 세 단어 Signal 색 → 합쳐져 SEEN → 앞에 WE MAKE IT → 마침표
   첫 재생 끝에 메뉴/아래 글이 나타나고, 끝 화면을 HOLD초 보여 준 뒤 다시 처음부터 돈다(메뉴/아래 글은 그대로).
   첫 재생 중 클릭/스크롤/키를 누르면 바로 끝 화면. 표지가 화면 밖이면 다음 재생을 미룬다. 기획: 인트로_기획.md v2 */
(async () => {
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const hero = $('#hero'), line = $('#hxLine');
  if (!hero || !line) return;
  const mobile = matchMedia('(max-width:720px)').matches;
  const HOLD = 1500;
  // 앱 안 브라우저에서 화면이 계산 높이보다 길게 보일 때 표지 바탕을 그만큼 늘린다(줄이지는 않음, 휴대폰만)
  if (mobile) {
    let vw = innerWidth, vh = 0;
    const grow = () => { if (innerWidth !== vw) { vw = innerWidth; vh = 0; } if (innerHeight > vh) { vh = innerHeight; hero.style.setProperty('--vh', vh + 'px'); } };
    grow(); addEventListener('resize', grow);
    // 글자 자리는 맨 위에 있을 때 실제로 보이는 높이에 맞춘다(스크롤 중에는 바꾸지 않아 흔들리지 않음)
    let vis = 0;
    const place = () => { if (scrollY > 2 || (window.visualViewport && visualViewport.scale > 1.01)) return; if (innerHeight !== vis) { vis = innerHeight; hero.style.setProperty('--vis', vis + 'px'); } };
    place(); addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
  }

  const cols = mobile ? 6 : 12;
  for (let i = 0; i < cols; i++) $('#hxGrid').appendChild(document.createElement('i'));

  function fit() {
    line.style.setProperty('--hs', '100px');
    const target = innerWidth * (mobile ? 0.8 : 0.75);
    const w = mobile ? line.querySelector('.hx-l1').scrollWidth : line.scrollWidth;
    line.style.setProperty('--hs', Math.min(100 * target / w, 260) + 'px');
  }
  try { await document.fonts.load('700 100px "Mona Sans"'); } catch (e) {}
  fit();
  addEventListener('resize', fit);

  if (!window.gsap) { root.classList.remove('hx-play'); return; }
  gsap.ticker.lagSmoothing(0);

  const chaos = $('#hxChaos'), barsBox = $('#hxBars'), counterEl = $('#hxCounter');
  const seen = $('#hxSeen'), dot = $('#hxDot'), head = $('.head'), sub = $('#hxKo'), corner = $('#hxCorner');
  const words = gsap.utils.toArray('.hx-w>b');
  const SIG = '#F42F1C';
  const stage = $('.hx-stage') || hero, hr = () => stage.getBoundingClientRect(); // 글자 자리는 100svh 기준(.hx-stage), 바탕(hero)은 더 길 수 있음
  const fs = Math.min(innerHeight * (mobile ? 0.085 : 0.1), innerWidth * (mobile ? 0.13 : 0.085));
  hero.style.setProperty('--fs', fs + 'px');

  const bars = Array.from({ length: mobile ? 3 : 5 }, () => {
    const b = document.createElement('div'); b.className = 'hx-bar'; barsBox.appendChild(b); return b;
  });

  let rows = [], picked = [], running = false, t0 = 0, lastFx = 0, tl = null;

  function buildRows() {
    chaos.innerHTML = '';
    rows = ['BRAND', 'VISUAL', 'DESIGN'].map((word, r) => {
      const row = document.createElement('div'); row.className = 'hx-row';
      const track = document.createElement('div'); track.className = 'hx-track';
      const spans = [];
      for (let k = 0; k < 16; k++) {
        const s = document.createElement('span'); s.textContent = word;
        if (k % 3 === 1) s.classList.add('dim');
        track.appendChild(s); spans.push(s);
      }
      row.appendChild(track); chaos.appendChild(row);
      return { row, track, spans, dir: r % 2 ? 1 : -1, speed: (r === 1 ? 1.25 : 0.9) * innerWidth * 0.55, x0: 0, x: 0 };
    });
    rows.forEach((o, r) => { const w = o.track.scrollWidth; o.x0 = o.dir > 0 ? -w * 0.55 : -w * 0.15 - r * 120; o.x = o.x0; o.track.style.transform = `translateX(${o.x0}px)`; });
  }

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
      const top = barsBox.getBoundingClientRect().top;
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

  function run(first) {
    // 2026-12-17: 혼돈 층을 먼저 보이게 한 뒤 줄을 만든다(숨긴 채로 만들면 폭이 0으로 재져 VISUAL 줄 왼쪽이 비었음)
    gsap.set([seen, dot, words], { clearProps: 'all' });
    hero.classList.remove('hx-stage-on');
    hero.classList.add('hx-run');
    chaos.style.display = '';
    buildRows();
    gsap.set(counterEl, { opacity: 1 });
    counterEl.textContent = '000';

    tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => finish(first) });
    // 2026-12-17: 혼돈 1초 더(C), 세 단어 모인 뒤 0.5초 더(H1), SEEN 뒤 0.5초 더(H2). 움직임 속도는 그대로
    const C = 0, H1 = 0, H2 = 0; // 2026-12-17 대표님: 루즈해서 기존 4초로 되돌림
    const counter = { v: 0 };
    if (first) tl.to('#hxGrid i', { scaleY: 1, duration: 0.5, stagger: 0.025, ease: 'power2.out' }, 0);
    tl.to(counter, { v: 100, duration: 2.3 + C + H1, ease: 'none',
      onUpdate: () => { counterEl.textContent = String(Math.round(counter.v)).padStart(3, '0'); } }, 0);
    tl.add(() => { t0 = performance.now(); running = true; requestAnimationFrame(loop); }, first ? 0.3 : 0.05);
    tl.fromTo(chaos, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none' }, first ? 0.3 : 0.05);
    tl.add(lock, 1.3 + C);
    tl.add(squeeze, 1.8 + C + H1);
    tl.add(() => {
      chaos.style.display = 'none';
      hero.classList.add('hx-stage-on');
      const d = placeSeen();
      gsap.set(seen, { x: d.x, y: d.y, scaleX: 0.04 });
    }, 2.12 + C + H1);
    tl.to(seen, { scaleX: 1, duration: 0.3 }, 2.13 + C + H1);
    tl.to(counterEl, { opacity: 0, duration: 0.3, ease: 'none' }, 2.2 + C + H1);
    tl.to(seen, { x: 0, y: 0, duration: 0.8, ease: 'expo.inOut' }, 2.3 + C + H1 + H2);
    tl.fromTo(words, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.6, stagger: 0.14, immediateRender: true }, 2.5 + C + H1 + H2);
    tl.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 3.1 + C + H1 + H2);
    if (first) tl.fromTo([head, corner], { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 3.4 + C + H1 + H2);

    const at = parseFloat(new URLSearchParams(location.search).get('at'));
    if (first && !isNaN(at)) tl.call(() => { tl.pause(); running = false; }, null, at);
  }

  function finish(first) {
    stopChaos();
    chaos.style.display = 'none';
    hero.classList.remove('hx-run');
    hero.classList.add('hx-stage-on');
    gsap.set([seen, dot, words, sub], { clearProps: 'all' });
    if (first) {
      gsap.set([head, corner, '#hxGrid i'], { clearProps: 'all' });
      root.classList.remove('hx-play');
      ['wheel', 'touchstart', 'keydown', 'click'].forEach(ev => removeEventListener(ev, skip));
    }
    schedule();
  }

  // 다음 재생: 끝 화면을 HOLD 동안 보여 준 뒤, 표지가 보일 때만
  let visible = true, timer = 0, waiting = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible && waiting) { waiting = false; schedule(); }
    }, { threshold: 0.4 }).observe(hero);
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (visible && !document.hidden) run(false); else waiting = true;
    }, HOLD);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && waiting && visible) { waiting = false; schedule(); } });

  function skip() { if (tl && tl.progress() < 1) { tl.progress(1); } }

  if (root.classList.contains('hx-play')) {
    run(true);
    ['wheel', 'touchstart', 'keydown', 'click'].forEach(ev => addEventListener(ev, skip, { passive: true }));
  } else {
    chaos.style.display = 'none';
    schedule();
  }
})();
