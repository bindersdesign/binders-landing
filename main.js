/* 바인더스 랜딩페이지 스크립트 */

/* ───────── 문의 전달 설정 ─────────
   1) Web3Forms(권장): https://web3forms.com 에서 받는 메일을 입력하면 '액세스 키'가 메일로 옵니다.
      그 키를 WEB3FORMS_KEY 에 붙여 넣으면, 방문자가 '문의 보내기'를 누르는 즉시 INQUIRY_TO 메일함으로 도착합니다.
   2) 키가 비어 있으면(지금) 메일 앱이 열리고 내용이 채워진 새 메일이 뜹니다. */
const WEB3FORMS_KEY = '20261fad-a2fe-47b0-8350-4ebe3cb3c406';
const INQUIRY_TO    = 'jeong150702@gmail.com';

/* ───────── 작업물 데이터 ───────── */
const WORKS = [
  { id:'gyeoldeung', name:'결등', desc:'조명 제조 · 회사 소개서',
    pages:['표지','한눈에 보기','제품군','제조 역량','납품 실적','인증과 품질','진행 과정과 문의'] },
  { id:'hanol', name:'한올 스튜디오', view:'HANOL STUDIO · 촬영 스튜디오', desc:'촬영 스튜디오 · 회사 소개서',
    pages:['표지','한올은','무엇을 찍나요','공간과 장비','작업 사례','진행 방식','촬영 문의'] },
  { id:'mondic', name:'몬딕', view:'MONDIC · 향기 브랜드', desc:'향기 브랜드 · 제품 카탈로그',
    pages:['표지','브랜드','라인업','향 도감','제안 향','품질과 공간','입점 제안'] },
  { id:'dodam', name:'도담', view:'DODAM · 반려견 간식', desc:'반려견 간식 · 협찬 제안서',
    pages:['표지','도담 이야기','도담 세 친구','함께하고 싶은 분','보내 드리는 것','나누는 방식','천천히 함께해요'] },
  { id:'onsae', name:'온새', view:'ONSAE · 스킨케어', desc:'스킨케어 · 영문 회사 소개서',
    pages:['표지','브랜드 소개','대표 제품','성분과 제형','사용 결과','캠페인 이미지','파트너 제안'] }
];
WORKS.push({ id:'before-after', name:'비포 / 애프터', desc:'같은 내용, 다른 인상', note:'', pages:['3쌍 비교'], hidden:true });
const img = (id, i) => id === 'before-after' ? 'assets/work/before-after.jpg' : `assets/work/${id}-${i + 1}.jpg?v=2`;
const $ = (s, r = document) => r.querySelector(s);

/* 표지 아래 흐르는 띠: 브랜드별 표지 + 안쪽 장 */
(() => {
  const track = $('#reelTrack'); if (!track) return;
  const order = [[0,0],[1,0],[2,0],[3,0],[0,2],[1,4],[2,3],[3,2],[0,4],[1,2],[2,5],[3,4]];
  const mk = () => order.map(([w, p]) => {
    const W = WORKS[w];
    return `<button type="button" data-open="${W.id}" data-page="${p}" aria-label="${W.name} ${W.pages[p]} 크게 보기"><img src="${img(W.id, p)}" alt="" ${p === 0 ? '' : 'loading="lazy"'} draggable="false"></button>`;
  }).join('');
  track.innerHTML = mk() + mk();
})();

/* 표지 오른쪽 세 줄: 회사 소개서는 자르지 않고 가로 그대로, 상세페이지는 같은 폭으로 세로 */
(() => {
  const box = $('#heroCols'); if (!box) return;
  const slide = (w, p) => { const W = WORKS[w]; return `<button type="button" class="ct" tabindex="-1" data-open="${W.id}" data-page="${p}"><img src="${img(W.id, p)}" alt="" draggable="false"></button>`; };
  const tall = (f) => `<span class="ct tall"><img src="assets/work/detail-${f}.jpg" alt="" draggable="false"></span>`;
  // 한 장도 겹치지 않게: 소개서 5종 × 7쪽 = 35장 + 상세페이지 4종을 세 줄에 한 번씩만 나눠 담는다.
  // 각 줄의 길이가 화면 높이보다 길어서, 반복되는 같은 장이 한 화면에 동시에 보이지 않는다.
  const all = [], onsae = [];
  const decks = WORKS.filter(W => !W.hidden).length;
  const oi = WORKS.findIndex(W => W.id === 'onsae');
  for (let p = 0; p < 7; p++) for (let w = 0; w < decks; w++) (w === oi ? onsae : all).push(slide(w, p));
  const cols = [[], [], []];
  all.forEach((s, k) => cols[k % 3].push(s));
  // 온새 소개서는 가운데 줄(온새 상세페이지)과 붙지 않게 양쪽 줄에 띄엄띄엄
  onsae.forEach((s, k) => { const c = k % 2 ? 2 : 0; cols[c].splice(2 + Math.floor(k / 2) * 3, 0, s); });
  cols[0].splice(3, 0, tall('mulmaru'));
  cols[1].splice(1, 0, tall('onsae')); // 온새 첫 화면은 가운데 줄에
  cols[1].splice(7, 0, tall('orot'));
  cols[2].splice(4, 0, tall('dodam'));
  box.innerHTML = cols.map(c => `<div class="col"><div class="col-track">${c.join('')}${c.join('')}</div></div>`).join('');
})();

/* 작업물 카드 */
(() => {
  // 소개서 4종: 온새 / 한올 / 몬딕 / 도담 순서 (결등은 카드에서 뺌, 2026-12-24)
  $('#works').innerHTML = ['onsae', 'hanol', 'mondic', 'dodam'].map(id => WORKS.find(W => W.id === id)).map((W, i) => `
    <button type="button" class="work reveal" data-open="${W.id}" data-page="0">
      <span class="shot"><img src="${img(W.id, 0)}" alt="${W.name} ${W.desc} 디자인 표지" loading="lazy"></span>
      <span class="meta"><h3>${W.name}</h3><p>${W.desc.replace(' · ', ' / ')}</p></span>
    </button>`).join('');
})();

/* 연출컷 더 보기 / 접기 (휴대폰) */
(() => {
  const btn = $('#pvMore'), pv = $('#pv'); if (!btn || !pv) return;
  btn.addEventListener('click', () => {
    const open = pv.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'View Less' : 'View More';
    btn.setAttribute('aria-label', open ? '연출컷 접기' : '연출컷 더 보기');
    if (!open) { const top = pv.closest('.sw-cat') || pv; window.scrollTo({ top: top.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); }
  });
})();

/* ───────── 스크롤 등장 · 헤더 · 현재 위치 ───────── */
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
  els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(e); });
})();
(() => {
  const head = $('.head'), hero = $('#hero'), sw = $('.sw'); let y0 = scrollY;
  // 표지 위, 그리고 어두운 Selected Work 섹션 위에서는 머리말도 어둡게
  const onSw = () => { if (!sw) return false; const r = sw.getBoundingClientRect(); return r.top <= 72 && r.bottom > 72; };
  const dark = () => head.classList.toggle('on-dark', (!!hero && scrollY < hero.offsetHeight - 72) || onSw());
  dark();
  addEventListener('scroll', () => {
    const y = scrollY;
    dark();
    y0 = y;
  }, { passive: true });
  const links = [...document.querySelectorAll('.nav a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(en => {
    const a = map.get(en.target.id); if (!a) return;
    if (en.isIntersecting) { links.forEach(l => l.classList.remove('on')); a.classList.add('on'); }
  }), { rootMargin: '-40% 0px -55% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  // 표지(배너) 위에서는 메뉴 밑줄 없음
  const clearOnHero = () => { if (hero && hero.getBoundingClientRect().bottom > innerHeight * 0.45) links.forEach(l => l.classList.remove('on')); };
  clearOnHero(); addEventListener('scroll', clearOnHero, { passive: true });
  // 모바일 도크: 첫 화면(표지 버튼이 보일 때)과 문의 영역에서는 숨김
  const dock = $('#dock'), contact = $('#contact'), heroCta = $('.hero-cta') || $('.hx-stage');
  if (dock && 'IntersectionObserver' in window) {
    const seen = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => seen.set(e.target, e.isIntersecting));
      dock.classList.toggle('off', [...seen.values()].some(Boolean));
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });
    dock.classList.add('off');
    [contact, heroCta].forEach(el => el && io.observe(el));
  }
})();

/* ───────── 문의 폼 ───────── */
const form = $('#inquiry'), statusEl = $('#formStatus'), btn = $('#submitBtn');
const setStatus = (m, k) => { statusEl.textContent = m; statusEl.className = 'form-status ' + (k || ''); };
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = v => v.replace(/\D/g, '').length >= 9 && /^[\d\s\-+().]+$/.test(v);

function collect(){
  const f = new FormData(form);
  const contact = (f.get('contact') || '').trim();
  return {
    name: (f.get('name') || '').trim(),
    contact,
    email: isEmail(contact) ? contact : '',
    docs: f.getAll('docs').join(', '),
    message: (f.get('message') || '').trim(),
    trap: f.get('website') || ''
  };
}
function validate(d){
  form.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));
  const bad = [];
  if (!d.name) bad.push('f-name');
  if (!(isEmail(d.contact) || isPhone(d.contact))) bad.push('f-contact');
  if (!d.message) bad.push('f-msg');
  bad.forEach(id => document.getElementById(id).classList.add('invalid'));
  if (bad.length) { document.getElementById(bad[0]).focus(); return bad.includes('f-contact') && d.contact ? '이메일 또는 전화번호 형식을 확인해 주세요.' : '회사명 / 성함, 연락처, 문의 내용을 입력해 주세요.'; }
  if (!$('#f-agree').checked) return '개인정보 수집과 이용에 동의해 주세요.';
  return '';
}
const bodyText = d => [`회사명 / 성함: ${d.name}`, `연락처: ${d.contact}`, `필요한 자료: ${d.docs || '-'}`, '', '[문의 내용]', d.message].join('\n');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = collect();
  if (d.trap) { setStatus('문의가 전달되었습니다.', 'ok'); form.reset(); return; }
  const err = validate(d);
  if (err) { setStatus(err, 'err'); return; }
  const subject = `[바인더스 문의] ${d.name}`;

  if (!WEB3FORMS_KEY) {
    location.href = `mailto:${INQUIRY_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText(d))}`;
    setStatus('메일 앱이 열립니다. 열린 메일에서 보내기를 눌러 주세요. 열리지 않으면 ' + INQUIRY_TO + ' 로 보내 주세요.', 'ok');
    return;
  }
  btn.disabled = true; setStatus('보내는 중입니다…');
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY, subject, from_name: '바인더스 홈페이지',
        name: d.name, email: d.email || undefined, contact: d.contact, docs: d.docs || '-', message: d.message, botcheck: ''
      })
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.success === false) throw new Error(j.message || res.status);
    setStatus('문의가 전달되었습니다. 확인 후 메일이나 전화로 답변드리겠습니다.', 'ok');
    form.reset();
  } catch (x) {
    setStatus('전송에 실패했습니다. 잠시 후 다시 시도하시거나 ' + INQUIRY_TO + ' 로 보내 주세요.', 'err');
  } finally { btn.disabled = false; }
});

// 2026-12-17: 모바일/태블릿 세 줄 메뉴
(() => {
  const btn = document.getElementById('burger'), nav = document.getElementById('mnav');
  if (!btn || !nav) return;
  const set = open => {
    nav.hidden = !open;
    document.documentElement.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  btn.addEventListener('click', () => set(nav.hidden));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) set(false); });
  matchMedia('(min-width:1101px)').addEventListener('change', e => { if (e.matches) set(false); });
})();

/* 상세페이지 / 소개서 전체 보기 (같은 창) */
(function(){
  const v=document.getElementById('dpv'); if(!v) return;
  const pg=document.getElementById('dpvPg'), nm=document.getElementById('dpvName'), box=document.getElementById('dpvIn');
  let last=null, io=null;
  /* data-hs(조각 높이)가 있으면 detail-이름-01.jpg부터 이어 붙여 끝까지 보여 준다. 없으면 이미지 한 장 */
  function clear(){ if(io) io.disconnect(); io=null; pg.replaceChildren(); pg.classList.remove('deck'); }
  function fill(b){
    clear();
    const hs=(b.dataset.hs||'').split(',').filter(Boolean), alt=b.getAttribute('aria-label');
    if(!hs.length){ const im=new Image(); im.alt=alt; im.src=b.dataset.dp; pg.append(im); return; }
    io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.src=e.target.dataset.src; io.unobserve(e.target); } }),{root:box,rootMargin:'2500px 0px'});
    hs.forEach((h,i)=>{
      const im=new Image(860,+h); im.style.aspectRatio='860/'+h; im.alt=i?'':alt; im.decoding='async';
      im.dataset.src=b.dataset.dp.replace('.jpg','-'+String(i+1).padStart(2,'0')+'.jpg'+(b.dataset.v?'?v='+b.dataset.v:''));
      pg.append(im); if(i<2) im.src=im.dataset.src; else io.observe(im);
    });
  }
  /* 소개서: 가로 7쪽을 위에서 아래로 */
  function fillDeck(W){
    clear(); pg.classList.add('deck');
    W.pages.forEach((p,i)=>{ const im=new Image(1600,900); im.alt=W.name+' '+(i+1)+'쪽 '+p; im.decoding='async'; im.src=img(W.id,i); pg.append(im); });
  }
  function open(b,name,label,draw){
    last=b; nm.textContent=name; v.setAttribute('aria-label',label);
    v.hidden=false; draw(); box.scrollTop=0; document.documentElement.style.overflow='hidden'; document.getElementById('dpvClose').focus();
  }
  document.querySelectorAll('.dp-open').forEach(b=>b.addEventListener('click',()=>open(b,b.dataset.name,'상세페이지 보기',()=>fill(b))));
  document.querySelectorAll('#works [data-open]').forEach(b=>{ const W=WORKS.find(w=>w.id===b.dataset.open); b.addEventListener('click',()=>open(b,W.view,'소개서 보기',()=>fillDeck(W))); });
  function close(){ v.hidden=true; clear(); document.documentElement.style.overflow=''; if(last) last.focus(); }
  document.getElementById('dpvClose').addEventListener('click',close);
  v.addEventListener('click',e=>{ if(e.target===v||e.target===box) close(); });
  document.addEventListener('keydown',e=>{ if(!v.hidden&&e.key==='Escape') close(); });
})();

/* 영상 카드: 누르면 그 자리에서 재생, 다시 누르면 정지, 끝나면 다시 재생 가능, 아래 바로 위치 이동 */
(() => {
  document.querySelectorAll('.sw-vid').forEach(v => {
    const box = v.closest('.sw-box'), btn = box.querySelector('.sw-play'), bar = box.querySelector('.sw-bar'), fill = bar && bar.querySelector('i');
    let raf = 0;
    const set = on => { box.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? '영상 정지' : '영상 재생'); };
    const draw = () => { if (!fill || !v.duration) return; const p = v.currentTime / v.duration * 100; fill.style.width = p + '%'; bar.setAttribute('aria-valuenow', Math.round(p)); };
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    box.addEventListener('click', e => {
      if (bar && bar.contains(e.target)) return;
      if (v.paused) {
        document.querySelectorAll('.sw-vid').forEach(o => { if (o !== v && !o.paused) o.pause(); });
        if (v.ended) v.currentTime = 0;
        v.preload = 'auto'; v.play().catch(() => {});
      } else v.pause();
    });
    v.addEventListener('play', () => { set(true); box.classList.add('started'); cancelAnimationFrame(raf); loop(); });
    v.addEventListener('pause', () => { set(false); cancelAnimationFrame(raf); draw(); });
    v.addEventListener('ended', () => { set(false); cancelAnimationFrame(raf); box.classList.remove('started'); if (fill) fill.style.width = '0'; v.currentTime = 0; v.load(); });
    if (bar) {
      const seek = e => { const r = bar.getBoundingClientRect(); const x = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1); if (v.duration) { v.currentTime = x * v.duration; draw(); } };
      bar.addEventListener('pointerdown', e => { e.stopPropagation(); bar.setPointerCapture(e.pointerId); bar.classList.add('drag'); seek(e); });
      bar.addEventListener('pointermove', e => { if (bar.classList.contains('drag')) seek(e); });
      const end = e => { bar.classList.remove('drag'); if (bar.hasPointerCapture && bar.hasPointerCapture(e.pointerId)) bar.releasePointerCapture(e.pointerId); };
      bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
      bar.addEventListener('click', e => e.stopPropagation());
    }
  });
})();