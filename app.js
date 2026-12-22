/* 대화 트레이닝 v1.2 (아이폰 홈 화면용). 트레이닝 내용은 lessons.json에만 있다. 새 상황은 그 파일만 바꾸면 된다.
   읽은 표시, 별표, 저장한 멘트는 이 휴대폰에만 남는다. */
{
const $ = (i) => document.getElementById(i), VER = '1.2';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('edu:' + k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem('edu:' + k, JSON.stringify(v)); } catch { toast('이 휴대폰에 저장할 수 없습니다.'); } };
let P = null, view = 'home', chip = 'all', q = '', cur = null, at = 0, today = null, offline = false, tT, scT;
let done = load('done', {}), star = load('star', []), lines = load('lines', []), fill = load('fill', {}), clock = null, seen = load('seen', null), fresh = [];
document.documentElement.style.setProperty('--z', load('zoom', 1));
function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tT); tT = setTimeout(() => { $('toast').hidden = true; }, 2200); }
const byId = (id) => P.lessons.find((x) => x.id === id);
const check = (p) => { if (!p || !p.cats || !Array.isArray(p.lessons) || !p.lessons.length || !p.lessons.every((l) => l.id && l.t && l.k && Array.isArray(l.s) && Array.isArray(l.d) && Array.isArray(l.b) && Array.isArray(l.a) && Array.isArray(l.q) && l.p)) throw new Error('bad'); return p; };
/* 받은 트레이닝은 따로 한 번 더 보관한다. 새 파일이 잘못돼도 마지막으로 잘 열린 트레이닝을 쓴다. */
async function getPack() {
  try { const r = await fetch('lessons.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); const p = check(await r.json()); offline = r.headers.get('x-saved') === '1'; if (!offline) put('pack', p); return p; }
  catch (e) { const o = load('pack', null); if (o && !P) return o; throw e; }
}
function apply(p) {
  P = p; const ids = p.lessons.map((x) => x.id); if (!seen) { seen = ids; put('seen', seen); }
  fresh = ids.filter((i) => !seen.includes(i));
}
const say = (t) => `<div class="say"><span>${esc(t)}</span><button data-line="${esc(t)}">${lines.some((x) => x.x === t) ? '저장됨' : '저장'}</button></div>`;
const card = (l) => `<button class="card" data-id="${esc(l.id)}"><span class="sm mute">${esc(P.cats[l.c] || '')}</span> ${fresh.includes(l.id) ? '<span class="sm tag">새 트레이닝</span>' : done[l.id] ? '<span class="sm tag">읽음</span>' : ''}<b>${esc(l.t)}</b><span class="mute">${esc(l.k)}</span></button>`;
const nextOf = (not) => { const a = P.lessons.filter((l) => l.id !== not), u = a.find((l) => fresh.includes(l.id)) || a.find((l) => !done[l.id]); if (u) return u; const d = new Date(); return a[(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % a.length] || P.lessons[0]; };
const top = (t) => `<div class="pad k" style="padding-top:calc(20px + env(safe-area-inset-top))"><h1>${t}</h1>`;

function show(v) {
  view = v; cur = null; stopClock(); for (const i of ['top', 'deck', 'foot']) $(i).hidden = true; $('main').hidden = $('tabs').hidden = false;
  document.querySelectorAll('#tabs button').forEach((b) => (b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  ({ home, list, speech, saved, set })[v](); $('main').scrollTop = 0;
}
function home() {
  const l = byId(today) || nextOf(); today = l.id; const n = P.lessons.filter((x) => done[x.id]).length, alone = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
  $('main').innerHTML = `<div class="hero"><div class="pad k"><p>오늘의 트레이닝 · ${esc(P.cats[l.c] || '')}</p><h1>${esc(l.t)}</h1><p>${esc(l.k)}</p><div aria-hidden="true"><div class="bub">${esc(l.p.line)}</div><div class="bub me">${esc(l.m || l.s[0][2])}</div></div><div class="row" style="margin-top:22px"><button class="sun" data-id="${esc(l.id)}">트레이닝 보기</button><button class="txt" style="color:#fff" id="other">다른 트레이닝</button></div></div></div>
  <div class="pad k">${alone ? '' : '<div class="card"><b>홈 화면에 추가하세요</b>Safari 아래의 공유 버튼을 누르고 "홈 화면에 추가"를 고르면 앱처럼 열립니다. 읽은 표시와 저장한 멘트는 추가한 뒤부터 쌓으세요.</div>'}${fresh.length ? `<h2>새 트레이닝 ${fresh.length}개</h2>${fresh.map((i) => card(byId(i))).join('')}` : ''}<p class="mute">${P.lessons.length}개 중 ${n}개 읽음</p></div>`;
  $('other').onclick = () => { const a = P.lessons.filter((x) => x.id !== today); today = a[Math.floor(Math.random() * a.length)].id; home(); };
}
function list() {
  $('main').innerHTML = top('트레이닝 목록') + `<input id="q" type="search" placeholder="상황이나 멘트 찾기" aria-label="찾기" value="${esc(q)}"><div class="chips">${[['all', '전체'], ...Object.entries(P.cats)].map(([k, t]) => `<button data-c="${esc(k)}" aria-pressed="${chip === k}">${esc(t)}</button>`).join('')}</div><div id="ls" class="k"></div></div>`;
  const dr = () => { const a = P.lessons.filter((l) => (chip === 'all' || l.c === chip) && (!q || JSON.stringify(l).includes(q))); $('ls').innerHTML = a.map(card).join('') || '<p class="mute">찾는 트레이닝이 없습니다.</p>'; }; dr(); $('q').oninput = () => { q = $('q').value.trim(); dr(); };
}
function saved() {
  const s = star.map(byId).filter(Boolean);
  $('main').innerHTML = top('저장') + `<h2>멘트</h2>${lines.length ? lines.map((x) => `<div class="say"><span>${esc(x.x)}</span><button data-del="${esc(x.x)}">삭제</button></div>`).join('') : '<p class="mute">트레이닝에서 멘트 옆의 저장을 누르면 여기에 모입니다.</p>'}<h2 style="margin-top:26px">별표한 트레이닝</h2>${s.length ? s.map(card).join('') : '<p class="mute">트레이닝 화면 위의 별표를 누르면 여기에 모입니다.</p>'}</div>`;
}
function set() {
  const z = load('zoom', 1);
  $('main').innerHTML = top('설정') + `<div><h3 style="margin-bottom:8px">글자 크기</h3><div class="row">${[[0.92, '작게'], [1, '보통'], [1.15, '크게'], [1.3, '아주 크게']].map(([v, t]) => `<button data-z="${v}" class="${z === v ? 'pri' : ''}">${t}</button>`).join('')}</div></div>
  <div class="card"><b>트레이닝 자료 ${esc(P.version)}</b><p class="mute">${esc(P.date || '')} · 트레이닝 ${P.lessons.length}개</p><p class="mute">앱 ${VER}</p></div><button class="pri" id="up">새 트레이닝 확인</button><p class="mute sm">인터넷이 되면 앱을 열 때마다 자동으로 확인합니다.</p><button class="txt" id="rs">읽은 표시 지우기</button></div>`;
  $('up').onclick = async () => { $('up').disabled = true; $('up').textContent = '확인하는 중입니다'; const v = P.version; try { if ('serviceWorker' in navigator) (await navigator.serviceWorker.getRegistration())?.update().catch(() => {}); const p = await getPack(); apply(p); toast(offline ? '인터넷 연결을 확인해 주세요.' : p.version === v ? '이미 최신입니다.' : `새 트레이닝 자료 ${p.version}을 받았습니다.`); } catch { toast('인터넷 연결을 확인해 주세요.'); } if (view === 'set' && !cur) set(); };
  let sure = false; $('rs').onclick = () => { if (!sure) { sure = true; $('rs').textContent = '한 번 더 누르면 지웁니다'; return; } done = {}; put('done', done); toast('지웠습니다.'); set(); };
}
/* 스피치: *강조*  // 쉬기  [빈칸]. 빈칸에 적은 말은 이 휴대폰에만 남는다 */
const blanks = (s) => [...new Set([...s.p.map((x) => x[1]), ...(s.q || []).flat(), s.z || ''].join(' ').match(/\[[^\]]+\]/g) || [])].map((x) => x.slice(1, -1));
const fmt = (x) => esc(x).replace(/\*([^*]+)\*/g, '<mark>$1</mark>').replace(/\s*\/\/\s*/g, ' <span class="ps">쉬고</span> ').replace(/\[([^\]]+)\]/g, '<span class="bl" data-b="$1">$1</span>');
const secs = (s) => s.p.reduce((a, [, x]) => a + x.replace(/[\s*/[\]]/g, '').length / 4.5 + (x.match(/\/\//g) || []).length * 1.5, 0), hm = (n) => (n < 55 ? `약 ${Math.round(n / 10) * 10}초` : `약 ${Math.round(n / 30) / 2}분`);
function speech() {
  $('main').innerHTML = top('스피치') + `<p class="mute">노란 빈칸을 채우고 한 장씩 넘기며 말하면 됩니다.</p>${(P.speeches || []).map((s) => `<button class="card" data-sp="${esc(s.id)}"><span class="sm mute">${esc(P.kinds?.[s.k] || '')} · ${hm(secs(s))}</span><b>${esc(s.t)}</b><span class="mute">${esc(s.who)}</span></button>`).join('') || '<p class="mute">아직 스피치가 없습니다.</p>'}</div>`;
}
function openS(id) {
  const s = P.speeches.find((x) => x.id === id), bs = blanks(s), v = fill[id] ||= {}; cur = { id, sp: true }; at = 0;
  const pg = [`<p class="mute">${esc(s.who)} · ${hm(secs(s))}</p><h1>${esc(s.t)}</h1>${bs.length ? `<p>빈칸을 채워주세요. 적은 내용은 이 휴대폰에만 남습니다.</p>${bs.map((b, i) => `<div><label for="b${i}" style="font-weight:600">${esc(b)}</label><input id="b${i}" data-f="${esc(b)}" value="${esc(v[b])}"></div>`).join('')}<button class="txt" id="clr">빈칸 비우기</button>` : ''}`,
    ...s.p.map((x, i) => `<p class="mute">${esc(x[0])} (${i + 1}/${s.p.length})</p><p class="spx">${fmt(x[1])}</p>`),
    ...(s.q?.length ? [`<h1>예상 질문</h1>${s.q.map((x) => `<h3>${esc(x[0])}</h3><div class="card">${fmt(x[1])}</div>`).join('')}`] : []), ...(s.z ? [`<h1>1분 요약</h1><p class="spx">${fmt(s.z)}</p>`] : [])];
  $('deck').innerHTML = pg.map((h) => `<section><div class="pad k">${h}</div></section>`).join('');
  const paint = () => $('deck').querySelectorAll('[data-b]').forEach((e) => { const t = v[e.dataset.b]; e.textContent = t || e.dataset.b; e.className = t ? 'fl' : 'bl'; }); paint();
  $('deck').querySelectorAll('[data-f]').forEach((e) => { e.oninput = () => { v[e.dataset.f] = e.value.trim(); put('fill', fill); paint(); }; });
  if ($('clr')) $('clr').onclick = () => { for (const k in v) delete v[k]; put('fill', fill); $('deck').querySelectorAll('[data-f]').forEach((e) => { e.value = ''; }); paint(); };
  for (const i of ['top', 'deck', 'foot']) $(i).hidden = false; $('main').hidden = $('tabs').hidden = true; $('star').textContent = ''; $('star').disabled = true; $('tt').textContent = s.t; $('deck').scrollLeft = 0; cur.all = hm(secs(s)); foot();
}
/* 첫 단락을 펼치면 시간을 재고 화면이 꺼지지 않게 한다 */
function startClock() {
  if (clock) return; const t0 = Date.now(), me = { wake: null }; clock = me; const dr = () => { const n = Math.floor((Date.now() - t0) / 1000); $('tt').textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')} / ${cur.all}`; }; dr(); me.t = setInterval(dr, 500);
  try { navigator.wakeLock?.request('screen').then((w) => { if (clock === me) me.wake = w; else w.release(); }).catch(() => {}); } catch { /* 지원하지 않음 */ }
}
function stopClock() { if (!clock) return; clearInterval(clock.t); clock.wake?.release().catch(() => {}); clock = null; }

/* 트레이닝 한 장씩 */
function openL(id) {
  const l = byId(id); if (!l) return; cur = l; at = 0; if (fresh.includes(id)) { fresh = fresh.filter((x) => x !== id); seen.push(id); put('seen', seen); }
  const ord = l.q.map((x) => x[1].map((_, i) => i).sort(() => Math.random() - 0.5));
  const pg = [`<p class="mute">${esc(P.cats[l.c] || '')}</p><h1>${esc(l.t)}</h1><h2 style="color:var(--main)">${esc(l.k)}</h2><p>${esc(l.w)}</p>`,
    ...l.s.map((s, i) => `<p class="mute">${i + 1}단계 · ${esc(s[1])}</p><h1>${esc(s[0])}</h1>${s.slice(2).filter(Boolean).map(say).join('')}`),
    `<h1>예시 대화</h1><div class="chat">${l.d.map((d) => `<div class="${d[0] === '나' ? 'me' : ''}"><div class="q">${esc(d[1])}</div>${d[2] ? `<small>${esc(d[2])}</small>` : ''}</div>`).join('')}</div>`,
    `<h1>막힐 때</h1>${l.b.map((b) => `<h3>${esc(b[0])}</h3>${say(b[1])}`).join('')}`,
    `<h1>이렇게 바꿔 말하세요</h1>${l.a.map((a) => `<div><p class="mute"><s>${esc(a[0])}</s></p>${say(a[1])}</div>`).join('')}`,
    ...l.q.map((x, i) => `<p class="mute">확인 문제</p><h2>${esc(x[0])}</h2><div data-quiz="${i}">${ord[i].map((o) => `<button class="opt" data-o="${o}">${esc(x[1][o])}</button>`).join('')}</div><p data-ex="${i}" role="status"></p>`),
    `<p class="mute">속으로 답해보세요</p><h2>${esc(l.p.who)}</h2><p>${esc(l.p.sit)}</p><div class="chat"><div><div class="q">${esc(l.p.line)}</div></div></div><p class="mute">목표: ${esc(l.p.goal)}</p>${l.m ? `<div id="ma"><button class="pri" id="mb">예시 답변 보기</button></div>` : ''}`];
  $('deck').innerHTML = pg.map((h) => `<section><div class="pad k">${h}</div></section>`).join('');
  for (const i of ['top', 'deck', 'foot']) $(i).hidden = false; $('main').hidden = $('tabs').hidden = true; $('tt').textContent = l.t; $('deck').scrollLeft = 0; if ($('mb')) $('mb').onclick = () => { $('ma').innerHTML = say(l.m); }; mark(); foot();
  $('deck').querySelectorAll('[data-quiz]').forEach((d) => { d.onclick = (e) => { const o = e.target.dataset.o; if (o === undefined) return; const x = l.q[+d.dataset.quiz]; d.querySelectorAll('button').forEach((b) => { b.disabled = true; if (+b.dataset.o === x[2]) { b.classList.add('ok'); b.append(' (정답)'); } else if (b === e.target) { b.classList.add('no'); b.append(' (내 선택)'); } }); $('deck').querySelector(`[data-ex="${d.dataset.quiz}"]`).textContent = x[3]; }; });
}
const mark = () => { const on = star.includes(cur.id); $('star').disabled = false; $('star').textContent = on ? '★' : '☆'; $('star').style.fontSize = '24px'; $('star').setAttribute('aria-label', on ? '별표 해제' : '별표'); };
function foot() { const n = $('deck').children.length; $('fi').style.width = ((at + 1) / n) * 100 + '%'; $('pv').disabled = at === 0; $('pv').style.opacity = at ? 1 : 0.35; if (cur.sp) { $('nx').textContent = at === n - 1 ? '끝내기' : at ? '다음' : '시작'; if (at) startClock(); else stopClock(); return; } $('nx').textContent = at === n - 1 ? '다음 트레이닝' : '다음'; if (at === n - 1 && !done[cur.id]) { done[cur.id] = Date.now(); put('done', done); } }
const move = (i) => { const d = $('deck'); d.scrollTo({ left: i * d.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
$('deck').addEventListener('scroll', () => { clearTimeout(scT); scT = setTimeout(() => { if (!cur) return; const i = Math.round($('deck').scrollLeft / $('deck').clientWidth); if (i !== at) { at = i; foot(); } }, 80); });
addEventListener('resize', () => { if (cur) $('deck').scrollLeft = at * $('deck').clientWidth; });
$('pv').onclick = () => { if (at) move(at - 1); }; $('nx').onclick = () => { if (at < $('deck').children.length - 1) move(at + 1); else if (cur.sp) show('speech'); else openL(nextOf(cur.id).id); };
$('back').onclick = () => { if (done[today]) today = null; show(view); };
$('star').onclick = () => { star = star.includes(cur.id) ? star.filter((x) => x !== cur.id) : [cur.id, ...star]; put('star', star); mark(); };
$('tabs').onclick = (e) => { const v = e.target.dataset.v; if (v) { if (done[today]) today = null; show(v); } };
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.id) openL(d.id); if (d.sp) openS(d.sp); if (d.c) { chip = d.c; list(); } if (d.z) { put('zoom', +d.z); document.documentElement.style.setProperty('--z', d.z); set(); }
  if (d.line) { const on = lines.some((x) => x.x === d.line); lines = on ? lines.filter((x) => x.x !== d.line) : [{ x: d.line, t: Date.now() }, ...lines]; put('lines', lines); b.textContent = on ? '저장' : '저장됨'; }
  if (d.del) { lines = lines.filter((x) => x.x !== d.del); put('lines', lines); saved(); }
});
async function start() {
  const old = load('pack', null); try { if (old) { apply(check(old)); show('home'); } } catch { P = null; }
  try { const p = await getPack(), nw = !P || p.version !== P.version || p.lessons.length !== P.lessons.length || (p.speeches || []).length !== (P.speeches || []).length; if (nw) { const first = !P; apply(p); if (!cur && (first || view === 'home')) show('home'); if (!first) toast('새 트레이닝 자료를 받았습니다.'); } }
  catch { if (!P) $('main').innerHTML = '<div class="pad k" style="padding-top:90px"><h1>트레이닝을 불러오지 못했습니다</h1><p>처음 한 번은 인터넷이 필요합니다.</p><button class="pri" onclick="location.reload()">다시 시도</button></div>'; }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
/* 앱을 오래 열어 두었다가 돌아와도 새 트레이닝을 확인 */
let last = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 3600000) { last = Date.now(); start(); } });
start();
}
