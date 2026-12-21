{
const { esc, col, sprawdz } = Kod, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('#main'), POZ = ['', 'łatwe', 'średnie', 'trudne'];
// aktywna ścieżka nauki: mobilne, desktop, webowe albo konsola
let T = '', B = '', D, ALL, QUIZ, TEMATY, SCIAGA, st;
const czytaj = t => { let x = { done: {}, kod: {}, zap: {} }; try { x = { ...x, ...JSON.parse(localStorage.getItem(SCIEZKI[t].klucz)) }; } catch {} return x; };
function ustaw(t) { T = t; B = '#/' + t; ({ D, QUIZ, TEMATY, SCIAGA } = SCIEZKI[t]); ALL = D.flatMap(s => s.ex); st = czytaj(t); }
const save = () => { try { localStorage.setItem(SCIEZKI[T].klucz, JSON.stringify(st)); } catch {} };
const ile = ex => ex.filter(e => st.done[e.id]).length;
const dzial = id => D[id.split(/[.-]/)[0] - 1];
const burst = '<svg viewBox="-6 -6 112 112" aria-hidden="true"><use href="#mini"/></svg>';

const temat = (t, h = 'h3') => `<article class="temat" id="t${t.id}"><${h}>${esc(t.title)}</${h}>${t.html}</article>`;
const cw = (e, open) => `<details class="cw${st.done[e.id] ? ' ok' : ''}" id="z${e.id.replace('.', '-')}" data-id="${e.id}"${open ? ' open' : ''}><summary><b>${e.id}</b><strong>${esc(e.title)}</strong><small>${POZ[e.level]}</small>${burst}</summary><div class="ciało"></div></details>`;
// link do tematu: zwykły adres, ale kliknięcie otwiera temat w okienku, żeby nie przerywać quizu ani ćwiczenia
const tematy = id => dzial(id).topics.find(t => t.id === id);
const doTeorii = (id, kl, tekst) => `<a class="${kl}" href="${B}/teoria/t${id}" data-teo="${id}">${tekst}</a>`;
const teoQ = q => q.teo ? ' ' + doTeorii(q.teo, 'teo-l', 'Teoria: ' + esc(tematy(q.teo).title)) : '';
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
  const n = Math.max(2, e.sol.split('\n').length + 1);
  b.innerHTML = `<p>${e.text}</p><div class="edyt">${e.pre ? `<pre tabindex="0">${col(e.pre, e.lang)}</pre>` : ''}<textarea rows="${n}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Twój kod: ${esc(e.title)}" placeholder="Wpisz brakujący kod"></textarea>${e.post ? `<pre tabindex="0">${col(e.post, e.lang)}</pre>` : ''}</div>
<div class="akcje"><button class="btn gl" data-a="spr">Sprawdź</button><button class="btn" data-a="pod">Podpowiedź</button><button class="btn" data-a="roz">Rozwiązanie</button>${doTeorii(e.teo, 'btn', 'Teoria')}</div><div class="info" role="status"></div><div class="roz" hidden></div>`;
  const ta = $('textarea', b); ta.value = st.kod[e.id] || '';
  const info = (t, ok) => { const i = $('.info', b); i.className = 'info' + (ok ? ' dobrze' : ''); i.innerHTML = t; };
  const zalicz = () => { st.done[e.id] = 1; save(); d.classList.add('ok'); licz(); };
  const check = () => { const r = sprawdz(ta.value, e); if (r.ok) { zalicz(); info('Dobrze! Ćwiczenie zaliczone.', 1); } else info(esc(r.msg)); };
  let esc1 = false;
  ta.oninput = () => { st.kod[e.id] = ta.value; save(); };
  ta.onkeydown = k => {
    const put = s => { if (!document.execCommand('insertText', false, s)) { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } };
    if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) { k.preventDefault(); check(); }
    else if (k.key === 'Tab' && !k.shiftKey && !esc1) { k.preventDefault(); put('    '); }
    else if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); put('\n' + l.match(/^\s*/)[0] + (/\{\s*$/.test(l) ? '    ' : '')); }
    esc1 = k.key === 'Escape';
  };
  b.onclick = k => {
    const a = k.target.dataset.a;
    if (a === 'spr') check();
    if (a === 'pod') info('Podpowiedź: ' + e.hint);
    if (a === 'zal') { zalicz(); info('Zaliczone.', 1); }
    if (a === 'roz') { const r = $('.roz', b); r.hidden = !r.hidden; k.target.textContent = r.hidden ? 'Rozwiązanie' : 'Ukryj rozwiązanie'; k.target.setAttribute('aria-expanded', !r.hidden);
      if (!r.innerHTML) r.innerHTML = `<pre tabindex="0">${col(e.sol, e.lang)}</pre><p style="margin-top:12px">Strona porównuje kod ze wzorem, więc nie rozpozna każdego poprawnego zapisu. Jeśli Twój działa tak samo, zalicz go samodzielnie.</p><button class="btn" data-a="zal">Zalicz</button>`; }
  };
}
main.addEventListener('toggle', k => { if (k.target.matches('.cw') && k.target.open) cialo(k.target); }, true);
const licz = () => $$('[data-licz]').forEach(x => { const ex = x.dataset.licz ? D[x.dataset.licz - 1].ex : ALL; x.textContent = `${ile(ex)} z ${ex.length}`; });

/* ---------- kod postępu ---------- */
// Każde ćwiczenie i pytanie to jeden bit, w stałej kolejności. Zmiana kolejności lub liczby psuje stare kody (pilnuje tego build.js).
// Zapis to cyfry i litery bez rozróżniania wielkości, żeby komunikatory niczego nie zmieniły.
// Ćwiczenia dopisane później (DODANE z pliku dodane.js) idą na koniec, więc kody sprzed ich dopisania dalej pasują.
const bity = () => { const nowe = DODANE.flatMap(([k, d, od, doN]) => Array.from({ length: doN - od + 1 }, (_, i) => [k, 'done', `${d}.${od + i}`])), jest = new Set(nowe.map(String));
  return [...Object.entries(SCIEZKI).flatMap(([k, s]) => [...s.D.flatMap(d => [...d.ex.map(e => e.id), ...(d.usun || [])].sort((a, b) => a.split('.')[1] - b.split('.')[1]).map(id => [k, 'done', id])), ...s.QUIZ.map(q => [k, 'zap', q.nr])]).filter(b => !jest.has(String(b))), ...nowe]; };
const suma = n => { let h = 7; for (const c of n.toString(36)) h = (h * 31 + c.charCodeAt(0)) % 46649; return BigInt(h); };
function kodPostepu() {
  const P = Object.fromEntries(Object.keys(SCIEZKI).map(k => [k, czytaj(k)])); let n = 0n;
  bity().forEach(([k, co, id], i) => { if (P[k][co][id]) n |= 1n << BigInt(i); });
  return n && 'INF04-' + (n * 46649n + suma(n)).toString(36).toUpperCase();
}
function odczytaj(tekst) {
  for (const t of [tekst, tekst.replace(/\s/g, '')]) {
    const m = t.match(/INF04-([0-9A-Z]+)/i); if (!m) continue;
    let x = 0n; for (const c of m[1]) x = x * 36n + BigInt(parseInt(c, 36));
    const n = x / 46649n; if (n && x % 46649n === suma(n) && n < 1n << BigInt(bity().length)) return n;
  }
}
// Dokłada postęp z kodu do obecnego. Niczego nie usuwa.
function wczytajKod(tekst) {
  if (!tekst.trim()) return 'Najpierw wklej kod.';
  const n = odczytaj(tekst); if (!n) return 'Ten kod jest niepełny lub błędny. Skopiuj go jeszcze raz w całości.';
  const P = Object.fromEntries(Object.keys(SCIEZKI).map(k => [k, czytaj(k)])), ile = { done: 0, zap: 0 };
  bity().forEach(([k, co, id], i) => { if (n >> BigInt(i) & 1n && !P[k][co][id]) { P[k][co][id] = 1; ile[co]++; } });
  try { for (const k in P) localStorage.setItem(SCIEZKI[k].klucz, JSON.stringify(P[k])); } catch { return 'Przeglądarka nie pozwala zapisać postępu.'; }
  if (T) st = czytaj(T);
  return ile.done + ile.zap ? `Wczytano postęp. Nowe zaliczone ćwiczenia: ${ile.done}, zapisane pytania: ${ile.zap}.` : 'Cały postęp z tego kodu już tu jest.';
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
  wybor(info = '') {
    const pyt = n => `${n} pyta${n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'nia' : 'ń'}`;
    main.innerHTML = `<section class="wyb"><div class="w"><div class="wita"><h1>Czego chcesz się uczyć?</h1><div class="znak" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#burst"/></svg><b>04</b></div></div><div class="tory">${Object.entries(SCIEZKI).map(([k, s]) => { const E = s.D.flatMap(x => x.ex), c = czytaj(k).done, n = E.filter(e => c[e.id]).length, [a, b] = s.nazwa.split(' ');
      return `<a class="${k}" href="#/${k}"><h2><span>${a}</span> <span>${b}</span></h2><p>${s.tech}</p><small>${n ? `Zrobione: ${n} z ${E.length}` : `${E.length} ćwiczeń, ${pyt(s.QUIZ.length)}`}</small>${n ? `<div class="bar" aria-hidden="true"><i style="width:${n / E.length * 100}%"></i></div>` : ''}<div class="ob" aria-hidden="true">${OBRAZ[k]()}</div></a>`; }).join('')}</div>
<div class="kopia"><p>Uczysz się też na innym urządzeniu? Skopiuj kod i wklej go tam.</p><button class="btn" id="kz" type="button">Kopiuj kod</button><form id="kf"><input id="kp" placeholder="Wklej kod" aria-label="Kod postępu" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">Wczytaj</button></form><p id="kinfo" role="status">${esc(info)}</p></div></div></section>`;
    $('#kz').onclick = async () => { const k = kodPostepu(), i = $('#kinfo'); if (!k) { i.textContent = 'Nie masz jeszcze postępu do przeniesienia.'; return; }
      let t = 'Skopiowano kod'; try { await navigator.clipboard.writeText(k); } catch { t = 'Zaznacz i skopiuj ten kod'; } i.innerHTML = `${t}: <code>${k}</code>`; };
    $('#kf').onsubmit = k => { k.preventDefault(); const w = $('#kp').value, n = odczytaj(w), t = wczytajKod(w); n ? V.wybor(t) : $('#kinfo').textContent = t; };
  },
  start() {
    const n = ile(ALL), nast = ALL.find(e => !st.done[e.id]);
    main.innerHTML = `<section class="hero"><div class="w"><div class="cut"><div class="lewa"><h1>${SCIEZKI[T].naglowek}</h1><p>${SCIEZKI[T].opis}</p>
<div class="stick">Zrobione ćwiczenia: <span data-licz="">${n} z ${ALL.length}</span><div class="bar"><i style="width:${n / ALL.length * 100}%"></i></div>${nast ? `<a href="${B}/dzial/${dzial(nast.id).nr}${n ? '/' + nast.id.replace('.', '-') : ''}">${n ? 'Kontynuuj: ' + esc(nast.title) : 'Zacznij od działu 1'}</a>` : `<a href="${B}/powtorka">Wszystko zrobione. Przejdź do quizu</a>`}</div></div>
<div class="prawa" aria-hidden="true">${OBRAZ[T]()}<svg class="gw" viewBox="0 0 100 100"><use href="#burst"/></svg><b>04</b></div></div></div></section>
<div class="w"><div class="grid">${D.map(s => `<a class="cut" href="${B}/dzial/${s.nr}"><div class="num">${s.nr}</div><h2>${esc(s.title)}</h2><span>${esc(s.desc)}</span>${s.ex.length ? `<small>Ćwiczenia: ${ile(s.ex)} z ${s.ex.length}</small><div class="bar" aria-hidden="true"><i style="width:${ile(s.ex) / s.ex.length * 100}%"></i></div>` : '<small>Arkusze i klucze odpowiedzi</small>'}</a>`).join('')}</div></div>`;
  },
  dzial(nr, cel) {
    const s = D[nr - 1]; if (!s) return V.start();
    const p = D[nr - 2], n = D[nr], pierwsze = s.ex.find(e => !st.done[e.id]);
    main.innerHTML = `<div class="w dzial"><div class="pion" aria-hidden="true" style="--n:${s.title.length}">${esc(s.title)}</div><div><header class="glowa cut lime"><h1>${s.nr}. ${esc(s.title)}</h1><p>${esc(s.desc)}</p><div class="pigulki"><a href="${B}/dzial/${nr}/teoria">Teoria</a>${s.ex.length ? `<a href="${B}/dzial/${nr}/zadania">Ćwiczenia: <span data-licz="${nr}" style="margin-left:.3em"></span></a>` : ''}</div></header>
<h2 class="sek" id="teoria">Teoria</h2>${s.topics.map(t => temat(t)).join('')}
${s.ex.length ? '<h2 class="sek" id="zadania">Ćwiczenia</h2>' : ''}${s.ex.map(e => cw(e, cel ? cel === e.id.replace('.', '-') : e === pierwsze)).join('')}
<div class="dalej">${p ? `<a class="btn" href="${B}/dzial/${nr - 1}">← ${esc(p.title)}</a>` : '<span></span>'}${n ? `<a class="btn on" href="${B}/dzial/${+nr + 1}">${esc(n.title)} →</a>` : `<a class="btn on" href="${B}/powtorka">Powtórka →</a>`}</div></div></div>`;
    $$('.cw[open]').forEach(cialo); licz();
    return cel && (document.getElementById(cel) || document.getElementById('z' + cel));
  },
  teoria(cel) {
    main.innerHTML = `<div class="w str"><h1 class="tyt">Cała teoria</h1><p>Wszystkie tematy w kolejności działów. Wpisz słowo, np. ${SCIEZKI[T].slowo}, żeby znaleźć właściwy fragment.</p><div class="teo"><div class="spis"><input id="szukaj" type="search" placeholder="Szukaj w teorii" aria-label="Szukaj w teorii"><div>${D.map(s => `<details data-s="${s.nr}"><summary>${s.nr}. ${esc(s.title)}</summary><div>${s.topics.map(t => `<a data-t="${t.id}" href="${B}/teoria/t${t.id}">${esc(t.title)}</a>`).join('')}</div></details>`).join('')}</div></div>
<div id="tresc">${D.map(s => `<section data-s="${s.nr}"><h2 class="sek">${s.nr}. ${esc(s.title)}</h2>${s.topics.map(t => temat(t)).join('')}</section>`).join('')}<p id="brak" hidden>Nic nie znaleziono. Spróbuj krótszego słowa.</p></div></div></div>`;
    const tem = $$('.temat').map(x => [x, x.textContent.toLowerCase()]);
    $('#szukaj').oninput = k => { const q = k.target.value.trim().toLowerCase(); let jest = 0;
      tem.forEach(([x, t]) => { const ok = t.includes(q); x.hidden = !ok; jest += ok; $(`[data-t="${x.id.slice(1)}"]`).hidden = !ok; });
      $$('[data-s]').forEach(s => { s.hidden = !$$(s.tagName === 'DETAILS' ? 'a' : '.temat', s).some(x => !x.hidden); if (s.tagName === 'DETAILS') s.open = !!q; }); $('#brak').hidden = !!jest; };
    const x = cel && document.getElementById(cel); if (x) $(`details[data-s="${dzial(cel.slice(1)).nr}"]`).open = true; else $('.spis details').open = true;
    return x;
  },
  praktyka() {
    main.innerHTML = `<div class="w str"><h1 class="tyt">Cała praktyka</h1><p>Dopisz brakujące linie i kliknij Sprawdź. Zrobione: <strong data-licz=""></strong>.</p><div class="filtry"><div><select id="fd" aria-label="Dział"><option value="">Wszystkie działy</option>${D.map(s => `<option value="${s.nr}">${s.nr}. ${esc(s.title)}</option>`).join('')}</select><select id="fp" aria-label="Poziom"><option value="">Każdy poziom</option>${[1, 2, 3].map(i => `<option value="${i}">${POZ[i]}</option>`).join('')}</select><select id="fs" aria-label="Kolejność"><option value="d">Sortuj działami</option><option value="p">Sortuj poziomem</option></select><label><input type="checkbox" id="fn">Tylko niezrobione</label></div></div><div id="lista"></div></div>`;
    const rys = () => { const d = $('#fd').value, p = $('#fp').value, wg = $('#fs').value, L = ALL.filter(e => (!d || e.id[0] === d) && (!p || e.level == p) && (!$('#fn').checked || !st.done[e.id]));
      const G = wg === 'd' ? D.map(s => [`${s.nr}. ${s.title}`, L.filter(e => e.id[0] == s.nr)]) : [1, 2, 3].map(i => [POZ[i][0].toUpperCase() + POZ[i].slice(1), L.filter(e => e.level === i)]);
      $('#lista').innerHTML = G.filter(g => g[1].length).map(g => `<h2 class="sek">${esc(g[0])}</h2>${g[1].map(e => cw(e)).join('')}`).join('') || '<p>Brak ćwiczeń dla tych filtrów.</p>'; };
    $('.filtry').onchange = rys; rys(); licz();
  },
  powtorka(k = 'quiz') {
    if (!['quiz', 'zapisane', 'sciaga'].includes(k)) k = 'quiz';
    main.innerHTML = `<div class="w str"><h1 class="tyt">Powtórka</h1><div class="pigulki" style="margin:20px 0 24px">${[['quiz', 'Quiz'], ['zapisane', 'Zapisane pytania'], ['sciaga', 'Ściąga']].map(([a, b]) => `<a href="${B}/powtorka/${a}"${a === k ? ' class="on" aria-current="page"' : ''}>${b}</a>`).join('')}</div><div id="pow"></div></div>`;
    const box = $('#pow');
    if (k === 'sciaga') { box.innerHTML = `<p>Kliknij linię, żeby ją skopiować.</p><div class="sciaga">${SCIAGA.map(([t, r]) => `<section><h3>${t}</h3>${r.map(x => `<button type="button" data-kop="${esc(x[1])}"><span>${esc(x[0])}</span><code>${esc(x[1])}</code></button>`).join('')}</section>`).join('')}</div>`; }
    else if (k === 'zapisane') zapisane(box);
    else quiz(box);
  }
};
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kodowa = t => /[<;=\n]/.test(t) ? ' k' : '';
const zapB = q => `<button class="zap" type="button" data-zap="${q.nr}" aria-pressed="${!!st.zap[q.nr]}"><svg viewBox="0 0 16 20" aria-hidden="true"><path d="M2 2h12v16l-6-5-6 5z"/></svg><span>${st.zap[q.nr] ? 'Zapisane' : 'Zapisz'}</span></button>`;
const ilustr = q => q.kod ? `<pre class="kodq" tabindex="0">${col(q.kod, q.lang)}</pre>` : q.rys || '';
const zapisaneQ = () => QUIZ.filter(q => st.zap[q.nr]);
function zapisane(box) {
  const Z = zapisaneQ();
  if (!Z.length) { box.innerHTML = `<p>Nie masz jeszcze zapisanych pytań. W quizie kliknij „Zapisz”, a pojawi się tutaj.</p><a class="btn on" href="${B}/powtorka/quiz">Przejdź do quizu</a>`; return; }
  box.innerHTML = `<div class="akcje"><button class="btn gl" id="rz" type="button">Rozwiąż zapisane (${Z.length})</button></div>${Z.map(q => `<article class="zp"><div class="stan"><span>${TEMATY[q.t]} · nr ${q.nr}</span>${zapB(q)}</div><h3>${esc(q.q)}</h3>${ilustr(q)}<ul>${q.o.map((o, i) => `<li class="${i === q.ok ? 't' : ''}${kodowa(o)}">${esc(o)}</li>`).join('')}</ul><p class="wyj">${esc(q.w)}${teoQ(q)}</p><div class="akcje"><button class="btn" type="button" data-od>Pokaż odpowiedź</button></div></article>`).join('')}`;
  $('#rz').onclick = () => { history.pushState(null, '', B + '/powtorka/quiz'); idz(); quiz($('#pow'), 'zap'); };
  $$('[data-od]', box).forEach(b => b.onclick = () => { b.textContent = b.closest('.zp').classList.toggle('od') ? 'Ukryj odpowiedź' : 'Pokaż odpowiedź'; });
}
main.addEventListener('click', k => {
  const b = k.target.closest('[data-zap]'); if (!b) return;
  const nr = b.dataset.zap; st.zap[nr] ? delete st.zap[nr] : st.zap[nr] = 1; save();
  b.outerHTML = zapB(QUIZ.find(q => q.nr == nr)); $(`[data-zap="${nr}"]`).focus({ preventScroll: true });
  const l = $('#zapn'); if (l) l.textContent = `Zapisane (${zapisaneQ().length})`;
  if ($('.zp')) { const n = zapisaneQ().length; $('#rz').textContent = `Rozwiąż zapisane (${n})`; $('#rz').disabled = !n; }
});
function plynnie(e, bylo) {
  if (!e || !bylo || bylo === e.offsetHeight || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  e.animate([{ height: bylo + 'px' }, { height: e.offsetHeight + 'px' }], { duration: 280, easing: 'cubic-bezier(.3,.7,.2,1)' });
}
function quiz(box, d = '', pula) {
  const P = mix(pula || (d === 'zap' ? zapisaneQ() : QUIZ.filter(q => !d || q.t === d))), zle = []; let i = 0;
  const wybor = `<div class="filtry"><div><select id="qd" aria-label="Zestaw pytań"><option value="">Wszystkie pytania (${QUIZ.length})</option><option value="zap" id="zapn">Zapisane (${zapisaneQ().length})</option>${Object.entries(TEMATY).map(([k, t]) => `<option value="${k}">${t} (${QUIZ.filter(q => q.t === k).length})</option>`).join('')}</select></div></div>`;
  const rama = h => { const bylo = $('.quiz', box)?.offsetHeight; box.innerHTML = wybor + h; plynnie($('.quiz', box), bylo); $('#zapn').textContent = `Zapisane (${zapisaneQ().length})`; $('#qd').value = d; $('#qd').onchange = k => quiz(box, k.target.value); };
  const pyt = () => {
    const q = P[i];
    if (!P.length) return rama('<p>Nie masz jeszcze zapisanych pytań. Przy pytaniu kliknij „Zapisz”.</p>');
    if (!q) { const ok = P.length - zle.length;
      rama(`<div class="quiz cut dark" style="margin-top:12px"><div class="big">${ok}/${P.length}</div><h2>${zle.length ? 'Do powtórki: ' + [...new Set(zle.map(q => TEMATY[q.t]))].join(', ') : 'Wszystko dobrze!'}</h2><div class="akcje">${zle.length ? '<button class="btn gl" id="popr" type="button">Powtórz błędne</button><button class="btn" id="zapb" type="button" style="border-color:#fff">Zapisz błędne</button>' : ''}<button class="btn" id="od" type="button" style="border-color:#fff">Od nowa</button></div></div>`);
      if (zle.length) { $('#popr').onclick = () => quiz(box, d, zle); $('#zapb').onclick = k => { zle.forEach(q => st.zap[q.nr] = 1); save(); k.target.textContent = 'Zapisano'; k.target.disabled = true; $('#zapn').textContent = `Zapisane (${zapisaneQ().length})`; }; }
      $('#od').onclick = () => quiz(box, d); return; }
    const o = mix(q.o.map((t, k) => [t, k === q.ok]));
    rama(`<div class="quiz cut dark" style="margin-top:12px"><div class="stan"><span>Pytanie ${i + 1} z ${P.length} · nr ${q.nr}</span>${zapB(q)}</div><div class="qg"><div><h2>${esc(q.q)}</h2>${ilustr(q)}</div><div class="odp${q.o.some(x => x.length > 22) ? ' dlugie' : ''}">${o.map(x => `<button type="button" class="${kodowa(x[0])}">${esc(x[0])}</button>`).join('')}</div></div><div class="dol"><button class="btn gl" type="button" disabled>${i + 1 < P.length ? 'Następne pytanie' : 'Pokaż wynik'}</button><p role="status">Wybierz odpowiedź.</p></div></div>`);
    const B = $$('.odp button', box);
    B.forEach((b, k) => b.onclick = () => { const K = $('.quiz', box), bylo = K.offsetHeight; B.forEach((x, j) => { x.disabled = true; if (o[j][1]) x.classList.add('t'); }); if (!o[k][1]) { b.classList.add('n'); zle.push(q); }
      const p = $('.dol p', box); p.innerHTML = `<strong>${o[k][1] ? 'Dobrze.' : 'Źle.'}</strong> ${esc(q.w)}${o[k][1] ? '' : teoQ(q)}`; p.className = 'jest'; const n = $('.dol button', box); n.disabled = false; plynnie(K, bylo); n.onclick = () => { i++; pyt(); }; n.focus({ preventScroll: true }); });
  };
  pyt();
}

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
  if ($('#okienko').open) $('#okienko').close();
  let [, t = '', v = '', a, b] = h.split('/');
  if (/^(dzial|teoria|praktyka|powtorka)$/.test(t)) return location.replace('#/mobilne/' + h.slice(2)); // stare adresy
  if (!SCIEZKI[t]) t = v = '';
  if (t && t !== T) ustaw(t);
  const klucz = t + '/' + v + (v === 'dzial' || v === 'powtorka' ? a : '');
  let cel;
  if (klucz === ost && v === 'dzial' && b) { cel = document.getElementById(b) || document.getElementById('z' + b); if (cel?.matches('.cw')) cel.open = true; }
  else if (klucz === ost && v === 'teoria' && a) cel = document.getElementById(a);
  else { cel = v === 'dzial' ? V.dzial(+a, b) : v === 'teoria' ? V.teoria(a) : v === 'praktyka' ? V.praktyka() : v === 'powtorka' ? V.powtorka(a) : t ? V.start() : V.wybor(); lin(); sia(); gri(); if (ost !== '') main.focus({ preventScroll: true }); }
  ost = klucz;
  const akt = V[v] ? v : 'dzial', S = SCIEZKI[t];
  document.body.classList.toggle('bez', !t);
  $$('.tor a').forEach(x => x.dataset.t === t ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
  $$('nav a').forEach(x => x.href = B + (x.dataset.v === 'dzial' ? '' : '/' + x.dataset.v));
  $$('nav a').forEach(x => x.dataset.v === akt ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  document.title = (v === 'dzial' && D[a - 1] ? D[a - 1].title + ' · ' : '') + (S ? 'INF.04 ' + S.tytul : 'INF.04 Aplikacje');
  cel ? cel.scrollIntoView() : scrollTo(0, 0);
}
document.addEventListener('click', k => { const a = k.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) idz(); });
addEventListener('hashchange', idz);
$('.skip').onclick = k => { k.preventDefault(); main.focus(); };
idz();
}
