{
const { esc, col, sprawdz } = Kod, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('#main'), POZ = ['', 'łatwe', 'średnie', 'trudne'];
// aktywna ścieżka nauki: mobilne, desktop, webowe albo konsola
let T = '', B = '', D, ALL, QUIZ, TEMATY, SCIAGA, st, WSZ;
// Cała baza pytań INF.04: pytania ścieżek i pozostałe (INNE). q.sk to ścieżka pytania ('' dla pozostałych).
for (const [k, s] of Object.entries(SCIEZKI)) for (const q of s.QUIZ) Object.assign(q, { sk: k });
for (const q of INNE) Object.assign(q, { sk: '' });
const BAZA = [...Object.values(SCIEZKI).flatMap(s => s.QUIZ), ...INNE];
const czytaj = t => { let x = { done: {}, kod: {}, zap: {}, bq: {}, bc: {} }; try { x = { ...x, ...JSON.parse(localStorage.getItem(SCIEZKI[t].klucz)) }; } catch {} return x; };
function ustaw(t) { T = t; B = '#/' + t; ({ D, QUIZ, TEMATY, SCIAGA } = SCIEZKI[t]); ALL = D.flatMap(s => s.ex); st = czytaj(t);
  const m = new Map(QUIZ.map(q => [q.nr, q])); for (const q of BAZA) if (!m.has(q.nr)) m.set(q.nr, q); WSZ = [...m.values()]; }
const save = () => { try { localStorage.setItem(SCIEZKI[T].klucz, JSON.stringify(st)); } catch {} };
// zmiana stanu dowolnej ścieżki (test ze wszystkich ścieżek zapisuje błędy w każdej z nich)
const zmien = (k, f) => { if (k === T) { f(st); save(); return; } const x = czytaj(k); f(x); try { localStorage.setItem(SCIEZKI[k].klucz, JSON.stringify(x)); } catch {} };
const blad = (k, nr, zle) => { zmien(k, x => zle ? x.bq[nr] = 1 : delete x.bq[nr]); liczB(); };
const ile = ex => ex.filter(e => st.done[e.id]).length;
// Zrobione arkusze egzaminacyjne są wspólne dla wszystkich ścieżek, bo jeden arkusz ma dwie części (np. konsolową i mobilną).
const KARK = 'inf04-arkusze', RE_ARK = /INF\.04-0\d-\d\d\.\d\d-SG/g;
const arkZ = () => { try { return JSON.parse(localStorage.getItem(KARK)) || {}; } catch { return {}; } };
const arkZapisz = x => { try { localStorage.setItem(KARK, JSON.stringify(x)); } catch {} };
const ARKUSZE = new Set(Object.values(SCIEZKI).flatMap(s => s.D.flatMap(d => d.topics.flatMap(t => t.html.match(RE_ARK) || []))));
// Działy A–H to „Wiedza ogólna”: osobna część strony (#/ogolne), poza ścieżkami i bez ćwiczeń. Ich tematy mają numery typu C-3.
const BO = '#/ogolne'; let OG = false; // OG: czy otwarta jest wiedza ogólna
const ogolny = id => OGOLNE.find(s => s.nr === String(id).split('-')[0]);
const dzial = id => ogolny(id) || D[id.split(/[.-]/)[0] - 1];
// dział z arkuszami egzaminacyjnymi (bez ćwiczeń) ma własną pozycję w menu
const ark = () => D.find(s => !s.ex.length), nauka = () => D.filter(s => s.ex.length);
// wspólna góra każdego ekranu: tytuł, jedno zdanie i ewentualnie przyciski
const gora = (h, p, x = '') => `<header class="gora"><h1 class="tyt">${h}</h1><p>${p}</p>${x}</header>`;
const burst = '<svg viewBox="-6 -6 112 112" aria-hidden="true"><use href="#mini"/></svg>';

const temat = (t, h = 'h3') => `<article class="temat" id="t${t.id}"><${h}>${esc(t.title)}</${h}>${t.html}</article>`;
const cw = (e, open, pow) => `<details class="cw${st.done[e.id] && !pow ? ' ok' : ''}" id="z${e.id.replace('.', '-')}" data-id="${e.id}"${pow ? ' data-pow="1"' : ''}${open ? ' open' : ''}><summary><b>${e.id}</b><strong>${esc(e.title)}</strong><small>${POZ[e.level]}</small>${burst}</summary><div class="ciało"></div></details>`;
// link do tematu: zwykły adres, ale kliknięcie otwiera temat w okienku, żeby nie przerywać quizu ani ćwiczenia
const tematy = id => dzial(id).topics.find(t => t.id === id);
const doTeorii = (id, kl, tekst) => `<a class="${kl}" href="${ogolny(id) ? BO : B}/teoria/t${id}" data-teo="${id}">${tekst}</a>`;
const teoQ = q => { if (!q.teo) return ''; if (q.sk === T || ogolny(q.teo)) return ' ' + doTeorii(q.teo, 'teo-l', 'Teoria: ' + esc(tematy(q.teo).title));
  const t = SCIEZKI[q.sk].D[q.teo.split('-')[0] - 1].topics.find(t => t.id === q.teo); return ` <a class="teo-l" href="#/${q.sk}/teoria/t${q.teo}">Teoria: ${esc(t.title)}</a>`; };
function okienko(id) {
  const t = tematy(id), s = dzial(id), o = $('#okienko');
  o.innerHTML = `<form method="dialog"><header><span>${s.nr}. ${esc(s.title)}</span><button class="btn" value="x">Zamknij</button></header><div class="temat"><h3 tabindex="-1" autofocus>${esc(t.title)}</h3>${t.html}</div></form>`;
  o.showModal(); o.scrollTop = 0; lin(); sia();
}
document.addEventListener('click', k => {
  const a = k.target.closest('[data-teo]');
  if (a && !k.ctrlKey && !k.metaKey && !k.shiftKey) { k.preventDefault(); okienko(a.dataset.teo); }
  if (k.target.id === 'okienko') k.target.close(); // kliknięcie w tło
});
function cialo(d) {
  const e = ALL.find(x => x.id === d.dataset.id), b = $('.ciało', d);
  if (b.innerHTML) return;
  const n = Math.min(6, Math.max(2, e.sol.split('\n').length + 1)); // pole rośnie razem z kodem
  b.innerHTML = `${e.text}<div class="edyt">${e.pre ? `<pre tabindex="0">${col(e.pre, e.lang)}</pre>` : ''}<textarea rows="${n}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Twój kod: ${esc(e.title)}" placeholder="Wpisz brakujący kod"></textarea>${e.post ? `<pre tabindex="0">${col(e.post, e.lang)}</pre>` : ''}</div>
<div class="akcje"><button class="btn gl" data-a="spr">Sprawdź</button><button class="btn" data-a="pod">Podpowiedź</button><button class="btn" data-a="roz"${st.done[e.id] && !d.dataset.pow ? '' : ' hidden'}>Rozwiązanie</button>${doTeorii(e.teo, 'btn', 'Teoria')}</div><div class="info" role="status"></div><div class="roz" hidden></div>`;
  const pow = !!d.dataset.pow, ta = $('textarea', b); ta.value = pow ? '' : st.kod[e.id] || '';
  const info = (t, ok) => { const i = $('.info', b); i.className = 'info' + (ok ? ' dobrze' : ok === 0 ? ' zle' : ''); i.innerHTML = t; };
  const zalicz = () => { st.done[e.id] = 1; save(); d.classList.add('ok'); licz(); };
  const check = () => { const r = sprawdz(ta.value, e); if (r.ok) { zalicz(); if (pow) { delete st.bc[e.id]; save(); liczB(); } info(pow ? 'Dobrze! Ćwiczenie znika z listy błędów.' : 'Dobrze! Ćwiczenie zaliczone.', 1); } else { st.bc[e.id] = 1; save(); info(esc(r.msg).replace(/([^.!?])$/, '$1.') + ' Popraw kod albo zobacz rozwiązanie.', 0); $('[data-a=roz]', b).hidden = false; } };
  let esc1 = false;
  const rosnij = () => { ta.rows = Math.max(n, Math.min(24, ta.value.split('\n').length + 1)); }; rosnij();
  ta.oninput = () => { rosnij(); if (!pow) { st.kod[e.id] = ta.value; save(); } };
  ta.onkeydown = k => {
    const put = s => { if (!document.execCommand('insertText', false, s)) { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } };
    if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); check(); }
    else if (k.key === 'Tab' && !k.shiftKey && !esc1) { k.preventDefault(); put('    '); }
    else if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); put('\n' + l.match(/^\s*/)[0] + (/\{\s*$/.test(l) ? '    ' : '')); }
    else if (k.key === '}' && ta.selectionStart === ta.selectionEnd && /(^|\n) *    $/.test(ta.value.slice(0, ta.selectionStart))) { k.preventDefault(); ta.selectionStart -= 4; put('}'); }
    esc1 = k.key === 'Escape';
  };
  b.onclick = k => {
    const a = k.target.dataset.a;
    if (a === 'spr') check();
    if (a === 'pod') info('Podpowiedź: ' + e.hint);
    if (a === 'zal') { zalicz(); info('Zaliczone.', 1); }
    if (a === 'roz') { const r = $('.roz', b); r.hidden = !r.hidden; if (!r.hidden && (pow || !st.done[e.id])) { st.bc[e.id] = 1; save(); } k.target.textContent = r.hidden ? 'Rozwiązanie' : 'Ukryj rozwiązanie'; k.target.setAttribute('aria-expanded', !r.hidden);
      if (!r.innerHTML) r.innerHTML = `<pre tabindex="0">${col(e.sol, e.lang)}</pre>${st.done[e.id] ? '' : '<p>Strona porównuje kod ze wzorem i nie rozpozna każdego poprawnego zapisu. Jeśli Twój kod działa tak samo, kliknij Zalicz.</p><button class="btn" data-a="zal">Zalicz</button>'}`; }
  };
}
main.addEventListener('toggle', k => { if (k.target.matches('.cw') && k.target.open) cialo(k.target); }, true);
const licz = () => $$('[data-licz]').forEach(x => { const ex = x.dataset.licz ? D[x.dataset.licz - 1].ex : ALL; x.textContent = `${ile(ex)} z ${ex.length}`; });

// Kolumna „Zrobiony” w tabeli arkuszy i licznik u góry działu z arkuszami
function arkWidok() {
  const wsz = new Set();
  $$('.temat table', main).forEach(tb => { tb.classList.add('arkt'); const g = $('thead tr', tb) || $('tr', tb); if (g && $('th', g)) g.insertAdjacentHTML('beforeend', '<th>Zrobiony</th>');
    $$('tr', tb).forEach(t => { if ($('th', t)) return; const k = (t.innerHTML.match(RE_ARK) || [])[0]; if (!k) return; t.dataset.arkw = k; wsz.add(k);
      t.insertAdjacentHTML('beforeend', `<td><button type="button" class="arkb" data-ark="${k}" aria-pressed="false" aria-label="Zrobiony arkusz ${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></td>`); }); });
  $('.gora', main).insertAdjacentHTML('beforeend', `<div class="arkl"><span>Zrobione arkusze: <b data-arkl></b></span><div class="bar" aria-hidden="true"><i></i></div></div>`);
  main.dataset.arkN = wsz.size; arkOdswiez();
}
function arkOdswiez() {
  const Z = arkZ(), n = +main.dataset.arkN || 0, zr = new Set();
  $$('[data-ark]', main).forEach(b => { const on = !!Z[b.dataset.ark]; b.setAttribute('aria-pressed', on); if (on) zr.add(b.dataset.ark); });
  $$('tr[data-arkw]', main).forEach(t => { const on = !!Z[t.dataset.arkw]; t.classList.toggle('arkok', on); if (on) zr.add(t.dataset.arkw); });
  const l = $('[data-arkl]', main); if (l) { l.textContent = `${zr.size} z ${n}`; $('.arkl .bar i', main).style.width = (n ? zr.size / n * 100 : 0) + '%'; }
}
main.addEventListener('click', k => { const b = k.target.closest('[data-ark]'); if (!b) return; const Z = arkZ(), a = b.dataset.ark;
  if (Z[a]) Z[a] = 0; else Z[a] = 1;
  arkZapisz(Object.fromEntries(Object.entries(Z).filter(x => x[1]))); arkOdswiez(); });

/* ---------- kod postępu ---------- */
// Każde ćwiczenie i pytanie to jeden bit, w stałej kolejności. Zmiana kolejności lub liczby psuje stare kody (pilnuje tego build.js).
// Zapis to cyfry i litery bez rozróżniania wielkości, żeby komunikatory niczego nie zmieniły.
// Ćwiczenia dopisane później (DODANE z pliku dodane.js) idą na koniec, więc kody sprzed ich dopisania dalej pasują.
const bity = () => { const nowe = DODANE.flatMap(([k, d, od, doN]) => Array.from({ length: doN - od + 1 }, (_, i) => [k, 'done', `${d}.${od + i}`])), jest = new Set(nowe.map(String));
  return [...Object.entries(SCIEZKI).flatMap(([k, s]) => [...s.D.flatMap(d => [...d.ex.map(e => e.id), ...(d.usun || [])].sort((a, b) => a.split('.')[1] - b.split('.')[1]).map(id => [k, 'done', id])), ...s.QUIZ.map(q => [k, 'zap', q.nr])]).filter(b => !jest.has(String(b))), ...nowe]; };
const suma = n => { let h = 7; for (const c of n.toString(36)) h = (h * 31 + c.charCodeAt(0)) % 46649; return BigInt(h); };
// Druga część kodu (po drugim myślniku) to listy numerów: zapisane pytania, błędne pytania i ćwiczenia do powtórki każdej ścieżki.
// Numery pytań są stałe w całej bazie, a ćwiczenie d.i zapisuje się jako d*100+i. Każda lista to liczba elementów i odstępy między numerami.
// Liczba to cyfry o podstawie 18: ostatnia cyfra ze znaków 0–H, wcześniejsze ze znaków I–Z. Na końcu są 3 znaki sumy kontrolnej.
// Po listach ścieżek może być jeszcze lista zrobionych arkuszy. Starsze kody nie mają drugiej części albo tej listy i dalej działają.
const ZN = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', LISTY = ['zap', 'bq', 'bc'];
const cyfry = v => { let t = ZN[v % 18]; for (v = Math.floor(v / 18); v; v = Math.floor(v / 18)) t = ZN[18 + v % 18] + t; return t; };
const suma2 = t => { let h = 11; for (const c of t) h = (h * 37 + c.charCodeAt(0)) % 46649; return h.toString(36).toUpperCase().padStart(3, '0'); };
const naNr = (co, id) => co === 'bc' ? (([d, i]) => d * 100 + +i)(id.split('.')) : +id;
// arkusz INF.04-0X-RR.MM-SG zapisuje się jako RR*1000 + MM*10 + X
const naArk = a => { const [, x, rr, mm] = a.match(/-0(\d)-(\d\d)\.(\d\d)-/); return rr * 1000 + mm * 10 + +x; };
const zArk = v => `INF.04-0${v % 10}-${String(Math.floor(v / 1000)).padStart(2, '0')}.${String(Math.floor(v / 10) % 100).padStart(2, '0')}-SG`;
const zNr = (co, v) => co === 'bc' ? `${Math.floor(v / 100)}.${v % 100}` : String(v);
function kodPostepu() {
  const P = Object.fromEntries(Object.keys(SCIEZKI).map(k => [k, czytaj(k)])); let n = 0n, e = '', cos = false;
  bity().forEach(([k, co, id], i) => { if (P[k][co][id]) n |= 1n << BigInt(i); });
  const lista = v => { v.sort((a, b) => a - b); if (v.length) cos = true; e += cyfry(v.length) + v.map((x, i) => cyfry(x - (i ? v[i - 1] : 0))).join(''); };
  for (const k in P) for (const co of LISTY) lista(Object.keys(P[k][co]).filter(id => P[k][co][id]).map(id => naNr(co, id)).filter(x => x > 0));
  const A = Object.keys(arkZ()).filter(a => ARKUSZE.has(a)).map(naArk); if (A.length) lista(A);
  if (!n && !cos) return '';
  return 'INF04-' + (n * 46649n + suma(n)).toString(36).toUpperCase() + (cos ? '-' + e + suma2(e) : '');
}
// Zwraca { n: bity ćwiczeń i pytań, L: listy z drugiej części } albo nic, gdy kod jest błędny.
function odczytaj(tekst) {
  for (const t of [tekst, tekst.replace(/\s/g, '')]) {
    const m = t.match(/INF04-([0-9A-Z]+)(?:-([0-9A-Z]+))?/i); if (!m) continue;
    let x = 0n; for (const c of m[1]) x = x * 36n + BigInt(parseInt(c, 36));
    const n = x / 46649n; if (x % 46649n !== suma(n) || n >= 1n << BigInt(bity().length)) continue;
    let L = null;
    if (m[2]) { const r = m[2].toUpperCase(), e = r.slice(0, -3); if (r.length < 4 || suma2(e) !== r.slice(-3)) continue;
      let p = 0; const liczba = () => { let v = 0; for (;;) { if (p >= e.length) throw 0; const d = ZN.indexOf(e[p++]); if (d < 18) return v * 18 + d; v = v * 18 + d - 18; } };
      try { L = {}; const czytajL = () => { const ile = liczba(); let v = 0; return Array.from({ length: ile }, () => v += liczba()); };
        for (const k of Object.keys(SCIEZKI)) for (const co of LISTY) L[k + co] = czytajL();
        L.ark = p < e.length ? czytajL() : []; if (p !== e.length) throw 0; } catch { continue; } }
    if (n || L) return { n, L };
  }
}
// Dokłada postęp z kodu do obecnego. Niczego nie usuwa.
function wczytajKod(tekst) {
  if (!tekst.trim()) return 'Najpierw wklej kod.';
  const w = odczytaj(tekst); if (!w) return 'Ten kod jest niepełny lub błędny. Skopiuj go jeszcze raz w całości.';
  const P = Object.fromEntries(Object.keys(SCIEZKI).map(k => [k, czytaj(k)])), ile = { done: 0, zap: 0, bq: 0, bc: 0, ark: 0 }, nry = new Set(BAZA.map(q => q.nr));
  const dodaj = (k, co, id) => { if (!P[k][co][id]) { P[k][co][id] = 1; ile[co]++; } };
  bity().forEach(([k, co, id], i) => { if (w.n >> BigInt(i) & 1n) dodaj(k, co, id); });
  if (w.L) for (const k in P) { const cw = new Set(SCIEZKI[k].D.flatMap(d => d.ex.map(e => e.id)));
    for (const co of LISTY) for (const v of w.L[k + co]) { const id = zNr(co, v); if (co === 'bc' ? cw.has(id) : nry.has(v)) dodaj(k, co, id); } }
  const Z = arkZ(); if (w.L) for (const v of w.L.ark) { const a = zArk(v); if (ARKUSZE.has(a) && !Z[a]) { Z[a] = 1; ile.ark++; } }
  try { for (const k in P) localStorage.setItem(SCIEZKI[k].klucz, JSON.stringify(P[k])); localStorage.setItem(KARK, JSON.stringify(Z)); } catch { return 'Przeglądarka nie pozwala zapisać postępu.'; }
  if (T) st = czytaj(T);
  return ile.done + ile.zap + ile.bq + ile.bc + ile.ark ? `Wczytano postęp. Nowe zaliczone ćwiczenia: ${ile.done}, zapisane pytania: ${ile.zap}, błędne pytania: ${ile.bq}, ćwiczenia do powtórki: ${ile.bc}, zrobione arkusze: ${ile.ark}.` : 'Cały postęp z tego kodu już tu jest.';
}

/* ---------- widoki ---------- */
const kosc = n => { const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]; return `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="1" y="1" width="58" height="58" rx="13" fill="${n === 5 || n === 2 ? '#dae122' : '#dcddde'}"/>${P.map(i => `<circle cx="${15 + i % 3 * 15}" cy="${15 + (i / 3 | 0) * 15}" r="5" fill="#1f1f20"/>`).join('')}</svg>`; };
const OBRAZ = {
  mobilne: () => `<div class="tel"><div><span>Gra w kości</span><div class="kosci">${[5, 1, 2, 2, 5, 6].map(kosc).join('')}</div><u>RZUĆ</u><span>Wynik: 14</span></div></div>`,
  desktop: () => `<div class="win"><div class="belka">Kolory<span><i></i><i></i><i></i></span></div><div class="wn"><div class="suw">${[['R', 86], ['G', 88], ['B', 13]].map(([l, p]) => `<p>${l}<i style="--p:${p}%"></i></p>`).join('')}</div><div class="prob">218, 225, 34</div><u>Pobierz</u></div></div>`,
  webowe: () => `<div class="win www"><div class="belka"><em>localhost:3000</em><span><i></i><i></i><i></i></span></div><div class="wn"><strong>Galeria</strong><div class="prz"><span class="on">Kwiaty</span><span>Auta</span></div><div class="foto">${[12, 35, 8].map((n, i) => `<div><svg viewBox="0 0 60 44" aria-hidden="true"><rect width="60" height="44" fill="${['#dae122', '#dcddde', '#1f1f20'][i]}"/>${[0, 72, 144, 216, 288].map(k => `<ellipse cx="30" cy="14" rx="5" ry="8" fill="${['#1f1f20', '#8052f0', '#dae122'][i]}" transform="rotate(${k} 30 22)"/>`).join('')}<circle cx="30" cy="22" r="4" fill="#fff"/></svg><b>Pobrań: ${n}</b></div>`).join('')}</div><u>Pobierz</u></div></div>`,
  konsola: () => `<div class="win kon"><div class="belka">Konsola<span><i></i><i></i><i></i></span></div><pre>Podaj numer programu: <b>7</b>
Program został ustawiony

Odkurzacz włączono
Odkurzacz wyładował się
Odkurzacz wyłączono
<i></i>

</pre></div>`
};
const V = {
  wybor() {
    const odm = (n, a, b, c) => `${n} ${n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
    main.innerHTML = `<section class="wyb"><div class="w"><div class="wita"><h1>Czego chcesz się uczyć?</h1><div class="znak" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#burst"/></svg><b>04</b></div></div><div class="tory">${Object.entries(SCIEZKI).map(([k, s]) => { const E = s.D.flatMap(x => x.ex), c = czytaj(k).done, n = E.filter(e => c[e.id]).length, [a, b] = s.nazwa.split(' ');
      return `<a class="${k}" href="#/${k}"><div class="tg"><h2><span>${a}</span> <span>${b}</span></h2><span class="strz" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div><p>${s.tech}</p><ul class="meta"><li>${odm(s.D.filter(x => x.ex.length).length, 'dział', 'działy', 'działów')}</li><li>${odm(s.QUIZ.length, 'pytanie', 'pytania', 'pytań')}</li></ul><div class="post"><span>Ćwiczenia: <b>${n} z ${E.length}</b></span><div class="bar" aria-hidden="true"><i style="width:${n / E.length * 100}%"></i></div></div><div class="ob" aria-hidden="true">${OBRAZ[k]()}</div></a>`; }).join('')}</div>
<a class="ogk" href="${BO}"><div><h2>Wiedza ogólna</h2><p>Git, testowanie, sieci, systemy liczbowe, prawo i BHP</p></div><ul class="meta"><li>${odm(OGOLNE.length, 'dział', 'działy', 'działów')}</li><li>${odm(OGOLNE.flatMap(s => s.topics).length, 'temat', 'tematy', 'tematów')}</li></ul><span class="strz" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a></div></section>`;
  },
  ogolne() {
    main.innerHTML = `<div class="w ogs">${gora('Wiedza ogólna', 'Teoria do pytań, które nie dotyczą jednej technologii.', `<div class="skroty"><a class="btn" href="${BO}/teoria">Cała teoria</a></div>`)}<div class="grid ogol">${OGOLNE.map(s => `<a class="cut" href="${BO}/dzial/${s.nr}"><div class="num">${s.nr}</div><h2>${esc(s.title)}</h2><span>${esc(s.desc)}</span><small>Tematy: ${s.topics.length}</small></a>`).join('')}</div></div>`;
  },
  start() {
    const n = ile(ALL), nast = ALL.find(e => !st.done[e.id]);
    main.innerHTML = `<section class="hero"><div class="w"><div class="cut"><div class="lewa"><h1>${SCIEZKI[T].naglowek}</h1><p>${SCIEZKI[T].opis}</p>
<div class="stick"><span>Zrobione ćwiczenia: <b data-licz="">${n} z ${ALL.length}</b></span><div class="bar"><i style="width:${n / ALL.length * 100}%"></i></div>${nast ? `<a class="btn gl duzy" href="${B}/dzial/${dzial(nast.id).nr}${n ? '/' + nast.id.replace('.', '-') : ''}">${n ? 'Kontynuuj: ' + esc(nast.title) : 'Zacznij od działu 1'}</a>` : `<a class="btn gl duzy" href="${B}/powtorka">Wszystko zrobione. Przejdź do quizu</a>`}</div></div>
<div class="prawa" aria-hidden="true">${OBRAZ[T]()}</div></div></div></section>
<div class="w"><h2 class="sek">Działy</h2><div class="skroty"><a class="btn" href="${B}/teoria">Cała teoria</a><a class="btn" href="${B}/teoria/sciaga">Ściąga</a><a class="btn" href="${B}/praktyka">Wszystkie ćwiczenia</a></div><div class="grid">${nauka().map(s => `<a class="cut" href="${B}/dzial/${s.nr}"><div class="num">${s.nr}</div><h2>${esc(s.title)}</h2><span>${esc(s.desc)}</span><small>Ćwiczenia: ${ile(s.ex)} z ${s.ex.length}</small><div class="bar" aria-hidden="true"><i style="width:${ile(s.ex) / s.ex.length * 100}%"></i></div></a>`).join('')}</div></div>`;
  },
  dzial(nr, cel) {
    const L = OG ? OGOLNE : D, B1 = OG ? BO : B, i = OG ? L.indexOf(ogolny(nr)) : nr - 1, s = L[i]; if (!s) return OG ? V.ogolne() : V.start();
    const p = L[i - 1], n = L[i + 1], pierwsze = s.ex.find(e => !st.done[e.id]);
    const arkusze = s === ark(), sama = !s.ex.length; // sama: tylko teoria, bez zakładek
    main.innerHTML = `<div class="w str dzial">${gora(arkusze ? esc(s.title) : `${s.nr}. ${esc(s.title)}`, esc(s.desc))}${sama ? '' : `<div class="zakl" role="group" aria-label="Części działu"><a href="${B}/dzial/${nr}/teoria" data-z="teoria">Teoria</a><a href="${B}/dzial/${nr}/zadania" data-z="zadania">Ćwiczenia <span data-licz="${nr}"></span></a></div>`}
${sama ? '' : '<h2 class="sek" id="teoria">Teoria</h2>'}${s.topics.map(t => temat(t)).join('')}
${s.ex.length ? '<h2 class="sek" id="zadania">Ćwiczenia</h2>' : ''}${s.ex.map(e => cw(e, cel ? cel === e.id.replace('.', '-') : e === pierwsze)).join('')}
<div class="dalej">${p ? `<a class="btn" href="${B1}/dzial/${p.nr}">← ${esc(p.title)}</a>` : '<span></span>'}${n ? `<a class="btn" href="${B1}/${n === ark() ? 'arkusze' : 'dzial/' + n.nr}">${esc(n.title)} →</a>` : OG ? '' : `<a class="btn" href="${B}/powtorka">Powtórka →</a>`}</div></div>`;
    if (arkusze) arkWidok();
    $$('.cw[open]').forEach(cialo); licz(); zakladka();
    return cel && (document.getElementById(cel) || document.getElementById('z' + cel));
  },
  teoria(cel) {
    const L = OG ? OGOLNE : nauka(), B1 = OG ? BO : B;
    main.innerHTML = `<div class="w str">${gora('Cała teoria', `Wszystkie tematy po kolei. Wpisz słowo w pole Szukaj, np. ${OG ? 'commit' : SCIEZKI[T].slowo}, żeby szybko coś znaleźć.`)}<div class="teo"><div class="spis"><input id="szukaj" type="search" placeholder="Szukaj" aria-label="${OG ? 'Szukaj w teorii' : 'Szukaj w teorii, ćwiczeniach i pytaniach'}"><div>${L.map(s => `<details data-s="${s.nr}"><summary>${s.nr}. ${esc(s.title)}</summary><div>${s.topics.map(t => `<a data-t="${t.id}" href="${B1}/teoria/t${t.id}">${esc(t.title)}</a>`).join('')}</div></details>`).join('')}${OG ? '' : `<a class="do-sc" href="${B}/teoria/sciaga">Ściąga</a>`}</div></div>
<div id="tresc">${L.map(s => `<section data-s="${s.nr}"><h2 class="sek">${s.nr}. ${esc(s.title)}</h2>${s.topics.map(t => temat(t)).join('')}</section>`).join('')}${OG ? '' : `<section id="sciaga"><h2 class="sek">Ściąga</h2><p>Kliknij linię, żeby ją skopiować.</p><div class="sciaga">${SCIAGA.map(([t, r]) => `<section><h3>${t}</h3>${r.map(x => `<button type="button" data-kop="${esc(x[1])}"><span>${esc(x[0])}</span><code>${esc(x[1])}</code></button>`).join('')}</section>`).join('')}</div></section>`}<div id="inne"></div><div class="info" id="brak" hidden>Nic nie znaleziono. Wpisz krótsze słowo.</div></div></div></div>`;
    const tem = $$('.temat').map(x => [x, x.textContent.toLowerCase()]);
    $('#szukaj').oninput = k => { const q = k.target.value.trim().toLowerCase(); let jest = 0;
      tem.forEach(([x, t]) => { const ok = t.includes(q); x.hidden = !ok; jest += ok; $(`[data-t="${x.id.slice(1)}"]`).hidden = !ok; });
      $$('[data-s]').forEach(s => { s.hidden = !$$(s.tagName === 'DETAILS' ? 'a' : '.temat', s).some(x => !x.hidden); if (s.tagName === 'DETAILS') s.open = !!q; }); if ($('#sciaga')) $('#sciaga').hidden = !!q; const i = OG ? '' : inne(q); $('#inne').innerHTML = i; $('#brak').hidden = !!(jest || i); };
    const x = cel && document.getElementById(cel); if (x && cel[0] === 't') $(`details[data-s="${dzial(cel.slice(1)).nr}"]`).open = true; else $('.spis details').open = true;
    return x;
  },
  praktyka() {
    main.innerHTML = `<div class="w str">${gora('Wszystkie ćwiczenia', 'Otwórz ćwiczenie, dopisz brakujący kod i kliknij Sprawdź. Zrobione: <strong data-licz=""></strong>.')}<div class="filtry"><div><select id="fd" aria-label="Dział"><option value="">Wszystkie działy</option>${nauka().map(s => `<option value="${s.nr}">${s.nr}. ${esc(s.title)}</option>`).join('')}</select><select id="fp" aria-label="Poziom"><option value="">Każdy poziom</option>${[1, 2, 3].map(i => `<option value="${i}">${POZ[i]}</option>`).join('')}</select><select id="fs" aria-label="Kolejność"><option value="d">Sortuj działami</option><option value="p">Sortuj poziomem</option></select><label><input type="checkbox" id="fn">Tylko niezrobione</label></div></div><div id="lista"></div></div>`;
    const rys = () => { const d = $('#fd').value, p = $('#fp').value, wg = $('#fs').value, L = ALL.filter(e => (!d || e.id[0] === d) && (!p || e.level == p) && (!$('#fn').checked || !st.done[e.id]));
      const G = wg === 'd' ? D.map(s => [`${s.nr}. ${s.title}`, L.filter(e => e.id[0] == s.nr)]) : [1, 2, 3].map(i => [POZ[i][0].toUpperCase() + POZ[i].slice(1), L.filter(e => e.level === i)]);
      $('#lista').innerHTML = G.filter(g => g[1].length).map(g => `<h2 class="sek">${esc(g[0])}</h2>${g[1].map(e => cw(e)).join('')}`).join('') || '<div class="info">Brak ćwiczeń dla tych filtrów. Zmień filtry wyżej.</div>'; };
    $('.filtry').onchange = rys; rys(); licz();
  },
  powtorka(k = 'quiz') {
    if (k === 'sciaga') return location.replace(B + '/teoria/sciaga');
    if (k === 'bledy' || k === 'zapisane') k = 'powtorz'; // stare adresy
    if (!['quiz', 'test', 'powtorz'].includes(k)) k = 'quiz';
    main.innerHTML = `<div class="w str">${gora('Powtórka', 'Sprawdź się w quizie albo w teście jak na egzaminie. Błędy wracają w zakładce Do powtórki.')}<div class="pigulki zakl2">${[['quiz', 'Quiz'], ['test', 'Test'], ['powtorz', `Do powtórki <span data-bl>${ileB()}</span>`]].map(([a, b]) => `<a href="${B}/powtorka/${a}"${a === k ? ' class="on" aria-current="page"' : ''}>${b}</a>`).join('')}</div><div id="pow"></div></div>`;
    const box = $('#pow');
    if (k === 'powtorz') doPowtorki(box);
    else if (k === 'test') test(box);
    else quiz(box);
  }
};
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kodowa = t => /[<;=\n]/.test(t) ? ' k' : '';
const zapB = q => `<button class="zap" type="button" data-zap="${q.nr}" aria-pressed="${!!st.zap[q.nr]}"><svg viewBox="0 0 16 20" aria-hidden="true"><path d="M2 2h12v16l-6-5-6 5z"/></svg><span>${st.zap[q.nr] ? 'Zapisane' : 'Zapisz'}</span></button>`;
const ilustr = q => q.kod ? `<pre class="kodq" tabindex="0">${col(q.kod, q.lang)}</pre>` : q.rys || '';
const zapisaneQ = () => WSZ.filter(q => st.zap[q.nr]);
const kartaQ = q => `<article class="zp"><div class="stan sam"><div><span class="nrk">Pytanie ${WSZ.indexOf(q) + 1} z ${WSZ.length}</span><h3>${esc(q.q)}</h3></div>${zapB(q)}</div>${ilustr(q)}<ul>${q.o.map((o, i) => `<li class="${i === q.ok ? 't' : ''}${kodowa(o)}">${esc(o)}</li>`).join('')}</ul><p class="wyj">${esc(q.w)}${teoQ(q)}</p><div class="akcje"><button class="btn" type="button" data-od>Pokaż odpowiedź</button></div></article>`;
main.addEventListener('click', k => { const b = k.target.closest('[data-od]'); if (b) b.textContent = b.closest('.zp').classList.toggle('od') ? 'Ukryj odpowiedź' : 'Pokaż odpowiedź'; });
// wyniki wyszukiwania spoza teorii: ćwiczenia, pytania i ściąga
function inne(q) {
  if (q.length < 2) return '';
  const ma = t => t.toLowerCase().includes(q), N = 8, reszta = a => a.length > N ? `<p class="wiecej">I jeszcze ${a.length - N}. Wpisz dłuższe słowo, żeby zawęzić wyniki.</p>` : '';
  const C = ALL.filter(e => ma(`${e.title} ${e.text.replace(/<[^>]+>/g, '')} ${e.sol}`)), Q = WSZ.filter(x => ma(`${x.q} ${x.o.join(' ')} ${x.w} ${x.kod || ''}`)),
    S = SCIAGA.map(([t, r]) => [t, r.filter(x => ma(x[0] + ' ' + x[1]))]).filter(x => x[1].length);
  return (C.length ? `<h2 class="sek">Ćwiczenia (${C.length})</h2><ul class="wyn">${C.slice(0, N).map(e => `<li><a href="${B}/dzial/${dzial(e.id).nr}/${e.id.replace('.', '-')}"><b>${e.id}</b><span>${esc(e.title)}</span><small>${POZ[e.level]}</small></a></li>`).join('')}</ul>${reszta(C)}` : '')
    + (Q.length ? `<h2 class="sek">Pytania z quizu (${Q.length})</h2>${Q.slice(0, N).map(kartaQ).join('')}${reszta(Q)}` : '')
    + (S.length ? `<h2 class="sek">Ściąga</h2><div class="sciaga">${S.map(([t, r]) => `<section><h3>${t}</h3>${r.map(x => `<button type="button" data-kop="${esc(x[1])}"><span>${esc(x[0])}</span><code>${esc(x[1])}</code></button>`).join('')}</section>`).join('')}</div>` : '');
}
main.addEventListener('click', k => {
  const b = k.target.closest('[data-zap]'); if (!b) return;
  const nr = b.dataset.zap; st.zap[nr] ? delete st.zap[nr] : st.zap[nr] = 1; save();
  b.outerHTML = zapB(WSZ.find(q => q.nr == nr)); $(`[data-zap="${nr}"]`).focus({ preventScroll: true });
  const r = $('#rz'); if (r) { const n = zapisaneQ().length; r.textContent = `Rozwiąż zapisane (${n})`; r.disabled = !n; }
  liczB();
});
function plynnie(e, bylo) {
  if (!e || !bylo || bylo === e.offsetHeight || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  e.animate([{ height: bylo + 'px' }, { height: e.offsetHeight + 'px' }], { duration: 280, easing: 'cubic-bezier(.3,.7,.2,1)' });
}
/* ---------- błędy do powtórki ---------- */
const bledneQ = () => WSZ.filter(q => st.bq[q.nr]);
const ileB = () => new Set([...bledneQ(), ...zapisaneQ()]).size + ALL.filter(e => st.bc[e.id]).length;
const liczB = () => $$('[data-bl]').forEach(x => x.textContent = ileB());
// Do powtórki: błędne pytania, ćwiczenia z błędami i zapisane pytania w jednym miejscu
function doPowtorki(box) {
  const Q = bledneQ(), C = ALL.filter(e => st.bc[e.id]), Z = zapisaneQ();
  const naQuiz = d => { history.pushState(null, '', B + '/powtorka/quiz'); idz(); quiz($('#pow'), d); };
  if (!Q.length && !C.length && !Z.length) { box.innerHTML = `<div class="info"><p>Na razie nie masz nic do powtórki. Trafią tu pytania ze złą odpowiedzią, pytania, które zapiszesz, i ćwiczenia, w których sprawdzenie znalazło błąd.</p><a class="btn gl" href="${B}/powtorka/quiz">Przejdź do quizu</a></div>`; return; }
  box.innerHTML = '<p class="opis">Pytanie znika z listy po dobrej odpowiedzi. Ćwiczenie znika, gdy napiszesz je tu od nowa i przejdzie sprawdzenie.</p>'
    + (Q.length ? `<h2 class="sek">Błędne pytania (${Q.length})</h2><div class="akcje"><button class="btn gl" id="bq" type="button">Powtórz błędne pytania</button></div>` : '')
    + (C.length ? `<h2 class="sek">Ćwiczenia z błędami (${C.length})</h2>${C.map(e => cw(e, false, true)).join('')}` : '')
    + (Z.length ? `<h2 class="sek">Zapisane pytania (${Z.length})</h2><div class="akcje"><button class="btn" id="rz" type="button">Rozwiąż zapisane (${Z.length})</button></div>${Z.map(kartaQ).join('')}` : '');
  if (Q.length) $('#bq').onclick = () => naQuiz('bl');
  if (Z.length) $('#rz').onclick = () => naQuiz('zap');
}

/* ---------- próbny test pisemny ---------- */
// Jak część pisemna INF.04: 40 pytań, 60 minut, zdaje się od 50%. Odpowiedź można zmieniać do końca testu.
let zegar, klawQ = null; // klawQ: obsługa skrótów bieżącego pytania quizu
function test(box) {
  clearInterval(zegar);
  box.innerHTML = `<div class="zp tst"><h2>Próbny test pisemny</h2><p>Jak na egzaminie: 40 losowych pytań z całej bazy i 60 minut. Zdajesz od 20 dobrych odpowiedzi. Odpowiedzi możesz zmieniać do końca testu.</p><button class="btn gl" id="tgo" type="button">Zacznij test: 40 pytań, 60 minut</button></div>`;
  $('#tgo').onclick = () => start(WSZ);
  function start(pula) {
    const P = mix(pula).slice(0, 40).map(q => ({ q, o: mix(q.o.map((t, j) => [t, j === q.ok])), wyb: -1 })), n = P.length, od = Date.now(), koniec = od + 3600e3;
    const dobrze = x => x.wyb >= 0 && x.o[x.wyb][1];
    box.innerHTML = `<ol class="tlis">${P.map((x, i) => `<li class="zp"><div class="stan"><span>Pytanie ${i + 1} z ${n}</span></div><h3 id="tq${i}">${esc(x.q.q)}</h3>${ilustr(x.q)}<div class="topc" role="radiogroup" aria-labelledby="tq${i}">${x.o.map((o, j) => `<label class="${kodowa(o[0])}"><input type="radio" name="tq${i}" value="${j}"><span>${esc(o[0])}</span></label>`).join('')}</div></li>`).join('')}</ol><div class="tbar"><b id="tczas" role="timer" aria-label="Pozostały czas">60:00</b><span><span class="dl">Odpowiedzi: </span><span id="tile">0 z ${n}</span></span><button class="btn gl" data-end type="button">Zakończ test</button><p id="tinfo" role="status"></p></div>`;
    box.onchange = k => { const m = k.target.name?.match(/^tq(\d+)$/); if (!m) return; P[m[1]].wyb = +k.target.value; $('#tile').textContent = `${P.filter(x => x.wyb >= 0).length} z ${n}`; };
    let pewne = false;
    $$('[data-end]', box).forEach(b => b.onclick = () => { const brak = P.filter(x => x.wyb < 0).length;
      if (brak && !pewne) { pewne = true; $$('[data-end]', box).forEach(b => b.textContent = 'Zakończ mimo to'); $('#tinfo').textContent = `Pytania bez odpowiedzi: ${brak}. Kliknij jeszcze raz, żeby zakończyć test.`; return; }
      wynik(false); });
    const tik = () => { const c = $('#tczas', box); if (!c || !box.isConnected) return clearInterval(zegar); const r = Math.max(0, koniec - Date.now()), m = Math.ceil(r / 1000);
      c.textContent = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; c.classList.toggle('malo', m <= 300); if (!r) wynik(true); };
    zegar = setInterval(tik, 1000);
    function wynik(czas) {
      clearInterval(zegar); box.onchange = null;
      const ok = P.filter(dobrze).length, pr = Math.round(ok / n * 100), min = Math.max(1, Math.round((Date.now() - od) / 60e3)), zle = P.filter(x => !dobrze(x));
      P.forEach(x => blad(T, x.q.nr, !dobrze(x)));
      box.innerHTML = `<div class="quiz"><div class="big">${pr}%</div><h2>${ok * 2 >= n ? 'Test zdany' : 'Test niezdany'}: ${ok} z ${n} dobrych odpowiedzi</h2><p class="tpod">${czas ? 'Skończył się czas.' : `Czas: ${min} min z 60.`}</p><div class="akcje"><button class="btn gl" id="tnowy" type="button">Nowy test</button>${zle.length ? `<a class="btn" href="${B}/powtorka/powtorz">Powtórz błędy</a>` : ''}</div></div>
<h2 class="sek">Twoje odpowiedzi</h2>${P.map((x, i) => `<article class="zp od${dobrze(x) ? '' : ' zle'}"><div class="stan"><span>${i + 1}. ${dobrze(x) ? 'Dobrze' : x.wyb < 0 ? 'Bez odpowiedzi' : 'Źle'} </span>${zapB(x.q)}</div><h3>${esc(x.q.q)}</h3>${ilustr(x.q)}<ul>${x.o.map((o, j) => `<li class="${o[1] ? 't' : j === x.wyb ? 'n' : ''}${kodowa(o[0])}">${esc(o[0])}</li>`).join('')}</ul><p class="wyj">${esc(x.q.w)}${teoQ(x.q)}</p></article>`).join('')}`;
      $('#tnowy').onclick = () => test(box); box.scrollIntoView();
    }
  }
}

// Quiz ze wszystkich pytań idzie w stałej kolejności i pamięta miejsce (st.qp), więc po powrocie zaczyna się tam, gdzie skończył się ostatni raz.
// Numer pytania można wpisać, a strzałkami przejść do poprzedniego albo następnego. Błędne i zapisane pytania idą w losowej kolejności.
function quiz(box, d = '', pula) {
  const glowny = !d && !pula;
  const P = glowny ? WSZ : mix(pula || (d === 'zap' ? zapisaneQ() : bledneQ()));
  const odp = {}, kol = {}; // wybrana odpowiedź i kolejność odpowiedzi każdego pytania w tej sesji
  let i = glowny ? Math.max(0, Math.min(+st.qp || 0, P.length - 1)) : 0;
  const wybor = d ? `<p class="qzest">${d === 'zap' ? 'Zapisane pytania' : 'Błędne pytania'}. <button class="lnk" type="button" id="qwsz">Wróć do wszystkich pytań (${WSZ.length})</button></p>` : '';
  const rama = h => { klawQ = null; const bylo = $('.quiz', box)?.offsetHeight; box.innerHTML = wybor + h; plynnie($('.quiz', box), bylo); if (d) $('#qwsz').onclick = () => quiz(box); };
  const zapamietaj = n => { if (glowny) { st.qp = n; save(); } };
  const idzDo = n => { i = Math.max(0, Math.min(P.length - 1, n)); zapamietaj(i); pyt(); };
  const wynik = () => {
    const nr = Object.keys(odp), zle = nr.filter(j => !kol[j][odp[j]][1]).map(j => P[j]), ok = nr.length - zle.length;
    rama(`<div class="quiz"><div class="big">${ok}/${nr.length}</div><h2>${!nr.length ? 'Nie odpowiedziano na żadne pytanie.' : zle.length ? `Błędne odpowiedzi: ${zle.length}` : 'Wszystko dobrze!'}</h2><div class="akcje">${zle.length ? '<button class="btn gl" id="popr" type="button">Powtórz błędne</button><button class="btn" id="zapb" type="button">Zapisz błędne</button>' : ''}<button class="btn" id="od" type="button">Od nowa</button></div></div>`);
    if (zle.length) { $('#popr').onclick = () => quiz(box, d, zle); $('#zapb').onclick = k => { zle.forEach(q => st.zap[q.nr] = 1); save(); k.target.textContent = 'Zapisano'; k.target.disabled = true; }; }
    $('#od').onclick = () => { zapamietaj(0); quiz(box, d); };
  };
  const pyt = () => {
    const q = P[i];
    if (!P.length) return rama(`<div class="info">${d === 'bl' ? 'Nie masz błędnych pytań. Trafiają tu pytania, na które padła zła odpowiedź.' : 'Nie masz jeszcze zapisanych pytań. Przy pytaniu kliknij „Zapisz”.'}</div>`);
    const o = kol[i] ??= mix(q.o.map((t, k) => [t, k === q.ok])), ost = i + 1 === P.length;
    rama(`<div class="quiz"><div class="stan"><label class="nrq">Pytanie <input id="qnr" type="number" min="1" max="${P.length}" value="${i + 1}" inputmode="numeric" aria-label="Numer pytania, od 1 do ${P.length}"> z ${P.length}</label>${zapB(q)}</div><div class="qg"><div><h2>${esc(q.q)}</h2>${ilustr(q)}</div><div class="odp${q.o.some(x => x.length > 22) ? ' dlugie' : ''}">${o.map((x, j) => `<button type="button" class="${kodowa(x[0])}" aria-keyshortcuts="${j + 1}">${esc(x[0])}</button>`).join('')}</div></div><div class="dol"><div class="nawq"><button class="btn" id="qpop" type="button" aria-keyshortcuts="ArrowLeft"${i ? '' : ' disabled'}><span aria-hidden="true">←</span> Poprzednie</button><button class="btn gl" id="qnast" type="button" aria-keyshortcuts="Enter ArrowRight">${ost && !glowny ? 'Pokaż wynik' : ost ? 'Zakończ' : 'Następne <span aria-hidden="true">→</span>'}</button></div><p role="status">Wybierz odpowiedź albo przejdź dalej.</p></div></div>`);
    const Bt = $$('.odp button', box);
    const pokaz = k => { Bt.forEach((x, j) => { x.disabled = true; if (o[j][1]) x.classList.add('t'); }); if (!o[k][1]) Bt[k].classList.add('n');
      const p = $('.dol p', box); p.innerHTML = `<strong>${o[k][1] ? 'Dobrze.' : 'Źle.'}</strong> ${esc(q.w)}${o[k][1] ? '' : teoQ(q)}`; p.className = 'jest'; };
    if (odp[i] != null) pokaz(odp[i]);
    Bt.forEach((b, k) => b.onclick = () => { const K = $('.quiz', box), bylo = K.offsetHeight; odp[i] = k; blad(T, q.nr, !o[k][1]); pokaz(k);
      if (!ost) zapamietaj(i + 1); plynnie(K, bylo); $('#qnast').focus({ preventScroll: true }); });
    $('#qpop').onclick = () => idzDo(i - 1);
    $('#qnast').onclick = () => ost ? wynik() : idzDo(i + 1);
    const nr = $('#qnr');
    nr.onchange = () => { const n = parseInt(nr.value, 10); if (n >= 1 && n <= P.length) { if (n - 1 !== i) idzDo(n - 1); } else nr.value = i + 1; };
    nr.onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); nr.onchange(); } };
    klawQ = k => { if (!box.isConnected) return false;
      const n = parseInt(k.key, 10), naPrz = k.target.closest?.('button,a,summary');
      if (n >= 1 && n <= Bt.length) { if (!Bt[n - 1].disabled) Bt[n - 1].click(); return true; }
      if (k.key === 'ArrowRight' || (k.key === 'Enter' && !naPrz)) { $('#qnast').click(); return true; }
      if (k.key === 'ArrowLeft') { if (i) $('#qpop').click(); return true; }
      if (k.key === 's' || k.key === 'S') { $('[data-zap]', box).click(); return true; }
      return false; };
  };
  pyt();
}

function zakladka() { const z = $('.zakl'); if (!z) return; const c = document.getElementById('zadania'), cw = c && c.getBoundingClientRect().top < innerHeight * .45;
  $$('a', z).forEach(a => a.classList.toggle('on', (a.dataset.z === 'zadania') === !!cw)); }
addEventListener('scroll', zakladka, { passive: true });
/* ---------- kopiowanie, rysunek LinearLayout, nawigacja ---------- */
document.addEventListener('click', async k => {
  const b = k.target.closest('.kopiuj,[data-kop]'); if (!b) return;
  const t = b.dataset.kop || $('pre', b.parentNode).textContent, e = $('span', b) || b, old = e.dataset.o ??= e.textContent;
  try { await navigator.clipboard.writeText(t); e.textContent = 'Skopiowano'; } catch { e.textContent = 'Zaznacz i skopiuj ręcznie'; }
  setTimeout(() => e.textContent = old, 1300);
});
function lin() { $$('.lin:not(.sia,.gri)').forEach(f => { const g = n => $(`[name=${n}]:checked`, f).value, v = g('orientation') === 'vertical', w = g('weight') !== 'brak', j = { start: 'flex-start', center: 'center', end: 'flex-end' }[g('gravity')], u = $('.uklad', f);
  u.style.flexDirection = v ? 'column' : 'row'; u.style.alignItems = v ? j : g('gravity') === 'center' ? 'center' : 'flex-start'; u.style.justifyContent = v ? (g('gravity') === 'center' ? 'center' : 'flex-start') : j;
  $$('b', u).forEach((b, i) => b.style.flex = w ? `${i === 2 ? 2 : 1} 1 0` : 'none');
  $('pre code', f).innerHTML = col(`<LinearLayout\n    android:orientation="${g('orientation')}"\n    android:gravity="${g('gravity')}">\n\n    <TextView\n        android:text="C"\n        android:layout_${v ? 'height' : 'width'}="${w ? '0dp' : 'wrap_content'}"${w ? '\n        android:layout_weight="2"' : ''} />`, 'xml'); }); }
function sia() { $$('.sia').forEach(f => { const g = n => $(`[name=${n}]:checked`, f).value, css = v => v === 'Auto' ? 'auto' : /\*/.test(v) ? `minmax(0,${parseInt(v) || 1}fr)` : v + 'px', u = $('.uklad', f);
  u.style.gridTemplateColumns = `${css(g('k1'))} ${css(g('k2'))}`; u.style.gridTemplateRows = `${css(g('w1'))} minmax(0,1fr)`;
  $('pre code', f).innerHTML = col(`<Grid.ColumnDefinitions>\n    <ColumnDefinition Width="${g('k1')}" />\n    <ColumnDefinition Width="${g('k2')}" />\n</Grid.ColumnDefinitions>\n<Grid.RowDefinitions>\n    <RowDefinition Height="${g('w1')}" />\n    <RowDefinition Height="*" />\n</Grid.RowDefinitions>`, 'xaml'); }); }
// Siatka z GridLayout: liczy miejsca tak jak Android, po kolei od lewej
function gri() { $$('.gri').forEach(f => { const g = n => $(`[name=${n}]:checked`, f).value, K = +g('kol'), S = +g('span'), w = g('cw') !== 'brak', u = $('.uklad', f); let r = 0, k = 0;
  u.style.gridTemplateColumns = `repeat(${K},${w ? 'minmax(0,1fr)' : '40px'})`;
  $$('b', u).forEach((b, i) => { const s = i ? 1 : S; if (k + s > K) { r++; k = 0; } b.style.gridColumn = 'span ' + s; $('small', b).textContent = `${r}, ${k}`; k += s; });
  const at = (t, a) => `    <Button${a.map(x => `\n        android:${x}`).join('')}\n        android:text="${t}" />`, waga = w ? ['layout_width="0dp"', 'layout_columnWeight="1"'] : [];
  $('pre code', f).innerHTML = col(`<GridLayout\n    android:columnCount="${K}">\n\n${at('A', S > 1 ? ['layout_columnSpan="2"', 'layout_gravity="fill_horizontal"'] : waga)}\n\n${at('B', waga)}\n\n    <!-- C, D, E, F tak samo jak B -->\n</GridLayout>`, 'xml'); }); }
document.addEventListener('change', k => k.target.closest('.lin') && (lin(), sia(), gri()));
let ost = '';
function idz() {
  const h = location.hash; if (h && !h.startsWith('#/')) return;
  if ($('#okienko').open) $('#okienko').close(); if ($('#ustaw').open && ost !== '#') $('#ustaw').close();
  let [, t = '', v = '', a, b] = h.split('/');
  if (/^(dzial|teoria|praktyka|powtorka|arkusze)$/.test(t)) return location.replace('#/mobilne/' + h.slice(2)); // stare adresy
  OG = t === 'ogolne';
  if (OG) { if (!T) ustaw('mobilne'); if (v !== 'dzial' && v !== 'teoria') v = ''; }
  else if (!SCIEZKI[t]) t = v = '';
  if (t && !OG && t !== T) ustaw(t);
  const klucz = t + '/' + v + (v === 'dzial' || v === 'powtorka' ? a : '');
  let cel;
  if (klucz === ost && v === 'dzial' && b) { cel = document.getElementById(b) || document.getElementById('z' + b); if (cel?.matches('.cw')) cel.open = true; }
  else if (klucz === ost && v === 'teoria' && a) cel = document.getElementById(a);
  else { cel = v === 'arkusze' ? V.dzial(ark().nr, a) : v === 'dzial' ? V.dzial(a, b) : v === 'teoria' ? V.teoria(a) : v === 'praktyka' ? V.praktyka() : v === 'powtorka' ? V.powtorka(a) : OG ? V.ogolne() : t ? V.start() : V.wybor(); lin(); sia(); gri(); if (ost !== '') main.focus({ preventScroll: true }); }
  ost = klucz;
  const akt = v === 'powtorka' || v === 'arkusze' ? v : v === 'dzial' && +a === ark()?.nr ? 'arkusze' : 'dzial', S = SCIEZKI[t];
  document.body.classList.toggle('bez', !t); document.body.classList.toggle('og', OG);
  $$('.tor a').forEach(x => x.dataset.t === t ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
  if (t) $('#torn').textContent = $(`.tor a[data-t=${t}] b`).textContent; $('.tor').open = false;
  $$('nav a').forEach(x => x.href = B + (x.dataset.v === 'dzial' ? '' : '/' + x.dataset.v));
  $$('nav a').forEach(x => x.dataset.v === akt ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  document.title = (v === 'arkusze' ? 'Arkusze · ' : v === 'dzial' && a && (OG ? ogolny(a) : D[a - 1]) ? dzial(a).title + ' · ' : '') + (OG ? 'INF.04 Wiedza ogólna' : S ? 'INF.04 ' + S.tytul : 'INF.04 Aplikacje');
  cel ? cel.scrollIntoView() : scrollTo(0, 0);
  if (doSzukania && $('#szukaj')) { doSzukania = false; $('#szukaj').focus({ preventScroll: true }); }
}
document.addEventListener('click', k => { const a = k.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) idz(); });
addEventListener('hashchange', idz);
let doSzukania = false;
const szukaj = () => { if (!T) return; if (location.hash.split('/')[2] === 'teoria' && $('#szukaj')) { $('#szukaj').focus(); $('#szukaj').scrollIntoView({ block: 'center' }); } else { doSzukania = true; location.hash = (OG ? BO : B) + '/teoria'; } };
$('#szukb').onclick = szukaj;
// lista ścieżek zamyka się po kliknięciu obok albo klawiszem Esc
document.addEventListener('click', k => { const d = $('.tor'); if (d.open && !d.contains(k.target)) d.open = false; });
document.addEventListener('keydown', k => { const d = $('.tor'); if (k.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } });
// Skróty w quizie: 1–4 wybierają odpowiedź, Enter albo → idzie dalej, ← wraca, S zapisuje pytanie. Nie działają podczas pisania w polu.
document.addEventListener('keydown', k => { if (!klawQ || k.ctrlKey || k.metaKey || k.altKey || k.target.closest?.('input,textarea,select,[contenteditable]') || $('#okienko')?.open) return;
  if (klawQ(k)) k.preventDefault(); });
document.addEventListener('keydown', k => { if (k.key === '/' && !k.ctrlKey && !k.metaKey && !k.altKey && !k.target.closest?.('input,textarea,select,[contenteditable]') && !$('#okienko').open) { k.preventDefault(); szukaj(); } });
// tryb ciemny: wybór zapisany w przeglądarce, a bez wyboru taki jak w systemie
const ciemny = matchMedia('(prefers-color-scheme: dark)'), motyw = () => { try { return localStorage.getItem('inf04-motyw'); } catch {} };
function pokazMotyw() { const m = motyw() || '', c = (m || (ciemny.matches ? 'ciemny' : 'jasny')) === 'ciemny';
  document.documentElement.dataset.motyw = c ? 'ciemny' : 'jasny'; $$('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m); }); }
// ustawienia: wygląd i kod postępu, żeby nie zajmowały miejsca na stronach
function ustawienia() {
  const o = $('#ustaw');
  const MOT = [['jasny', 'Jasny', 'Zawsze jasne tło'], ['ciemny', 'Ciemny', 'Zawsze ciemne tło'], ['', 'Systemowy', 'Tak jak w systemie']];
  o.innerHTML = `<form method="dialog"><header><span>Ustawienia</span><button class="btn" value="x">Zamknij</button></header><div class="usta">
<section><h3>Wygląd</h3><div class="mot" role="group" aria-label="Wygląd strony">${MOT.map(([m, t, p]) => `<button type="button" data-m="${m}" class="m-${m || 'auto'}"><span class="pod" aria-hidden="true"><i></i><i></i><i></i></span><b>${t}</b><small>${p}</small></button>`).join('')}</div></section>
<section><h3>Przenieś postęp</h3><p>Uczysz się na kilku urządzeniach? Kod zawiera zrobione ćwiczenia, zapisane i błędne pytania, ćwiczenia do powtórki i zrobione arkusze ze wszystkich ścieżek.</p>
<div class="kroki2"><div class="krok"><b aria-hidden="true">1</b><div><strong>Na tym urządzeniu skopiuj kod</strong><button class="btn gl" id="kz" type="button">Kopiuj kod</button></div></div>
<p id="kinfo" role="status"></p><div class="krok"><b aria-hidden="true">2</b><div><strong>Na drugim wklej go tutaj</strong><span class="wk"><input id="kp" placeholder="INF04-…" aria-label="Kod postępu" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" id="kw" type="button">Wczytaj</button></span></div></div><p id="kinfo2" role="status"></p></div></section></div></form>`;
  pokazMotyw(); o.showModal();
  $$('[data-m]', o).forEach(b => b.onclick = () => { try { b.dataset.m ? localStorage.setItem('inf04-motyw', b.dataset.m) : localStorage.removeItem('inf04-motyw'); } catch {} pokazMotyw(); });
  $('#kz').onclick = async () => { const k = kodPostepu(), i = $('#kinfo'); if (!k) { i.textContent = 'Nie masz jeszcze postępu do przeniesienia.'; return; }
    let t = 'Skopiowano kod'; try { await navigator.clipboard.writeText(k); } catch { t = 'Zaznacz i skopiuj ten kod'; } i.innerHTML = `${t}: <code>${k}</code>`; };
  const wczytaj = () => { const w = $('#kp').value, n = odczytaj(w); const i = $('#kinfo2'); i.textContent = wczytajKod(w); i.classList.toggle('zle', !n); if (n) { ost = '#'; idz(); } };
  $('#kw').onclick = wczytaj; $('#kp').onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); wczytaj(); } };
}
$('#ustb').onclick = ustawienia;
$('#ustaw').addEventListener('click', k => { if (k.target.id === 'ustaw') k.target.close(); });
ciemny.addEventListener('change', pokazMotyw); pokazMotyw();
// działanie bez internetu: sw.js zapamiętuje stronę, a PDF-y po pierwszym otwarciu
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
$('.skip').onclick = k => { k.preventDefault(); main.focus(); };
idz();
}
