// node build.js – składa jeden plik ../index.html
const fs = require('fs'), path = require('path'), Kod = require('./sprawdzanie'), esc = Kod.esc;
const r = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const inl = s => s.split(/(`[^`]+`)/).map(p => p[0] === '`' ? `<code>${esc(p.slice(1, -1))}</code>` : esc(p).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+|arkusze\/[\w.-]+\.pdf)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')).join('');
const pre = (code, lang) => `<div class="kod"><button class="kopiuj" type="button">Kopiuj</button><pre tabindex="0"><code>${Kod.col(code, lang)}</code></pre></div>`;
const FIG = require('./rysunki');
function md(src) {
  const out = [], L = src.split('\n');
  const grab = re => { const a = []; while (L.length && re.test(L[0])) a.push(L.shift()); return a; };
  while (L.length) {
    const l = L[0]; let m;
    if (!l.trim()) L.shift();
    else if (m = l.match(/^```(\w+)/)) { L.shift(); const c = []; while (!L[0].startsWith('```')) c.push(L.shift()); L.shift(); out.push(pre(c.filter(x => !x.startsWith('//!')).join('\n'), m[1])); }
    else if (m = l.match(/^\[\[(\w+)\]\]/)) { L.shift(); if (!FIG[m[1]]) throw Error('Brak rysunku: ' + m[1]); out.push(FIG[m[1]]); }
    else if (l[0] === '|') { const t = grab(/^\|/).map(x => x.slice(1, -1).split('|').map(c => inl(c.trim()))); out.push(`<div class="tab" tabindex="0"><table><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(2).map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
    else if (m = l.match(/^:: (\S+)(?: \| (.+))?$/)) { L.shift(); const k = []; while (L.length && (!L[0].trim() || L[0].startsWith('```'))) { if (!L[0].trim()) { L.shift(); continue; } const f = L.shift().match(/^```(\w+)/)[1], c = []; while (!L[0].startsWith('```')) c.push(L.shift()); L.shift(); k.push(pre(c.filter(x => !x.startsWith('//!')).join('\n'), f)); }
      if (!k.length) throw Error('Po :: musi być kod: ' + l); out.push(`<div class="ramka${m[1] === 'Składnia' ? ' skl' : ''}"><div class="ramka-g"><b>${esc(m[1])}</b>${m[2] ? `<p>${inl(m[2])}</p>` : ''}</div>${k.join('')}</div>`); }
    else if (l.startsWith('### ')) { L.shift(); const t = l.slice(4).trim(); out.push(`<h4>${inl(t)}</h4>`); }
    else if (l.startsWith('> ')) out.push(`<aside>${inl(grab(/^> /).map(x => x.slice(2)).join(' '))}</aside>`);
    else if (l.startsWith('- ')) out.push(`<ul>${grab(/^- /).map(x => `<li>${inl(x.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${grab(/^\d+\. /).map(x => `<li>${inl(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else out.push(`<p>${inl(grab(/^(?!```|\[\[|\||> |- |\d+\. |### |:: )\S/).join(' '))}</p>`);
  }
  return out.join('\n');
}
const dzialy = dir => require('./parse')(path.join(__dirname, dir)).map(s => ({ nr: s.nr, title: s.title, desc: s.desc, topics: s.topics.map(t => ({ id: t.id, title: t.title, html: md(t.md) })),
  ex: s.ex.map(({ env, ...e }) => ({ ...e, text: /^(- |\d+\. )/m.test(e.text) ? md(e.text) : `<p>${inl(e.text)}</p>`, hint: inl(e.hint) })), usun: s.usun.map(u => u.id) }));
const SCIEZKI = {
  mobilne: { klucz: 'inf04-android', nazwa: 'Aplikacje mobilne', tech: 'Android Studio i Java', tytul: 'Android Java', naglowek: 'Android Studio Java', slowo: 'Toast', opis: 'Teoria i krótkie ćwiczenia z pisania kodu do egzaminu INF.04.',
    D: dzialy('tresc'), ...require('./powtorka'), ...require('./pytania') },
  desktop: { klucz: 'inf04-wpf', nazwa: 'Aplikacje desktopowe', tech: 'WPF i C#', tytul: 'WPF C#', naglowek: 'Visual Studio WPF', slowo: 'Binding', opis: 'Teoria i krótkie ćwiczenia z C# i XAML do egzaminu INF.04.',
    D: dzialy('tresc-wpf'), ...require('./powtorka-wpf'), ...require('./pytania-wpf') },
  // nowe ścieżki zawsze na końcu, wtedy stare kody postępu dalej działają
  webowe: { klucz: 'inf04-web', nazwa: 'Aplikacje webowe', tech: 'React i Node.js', tytul: 'React Node.js', naglowek: 'React Node.js', slowo: 'fetch', opis: 'Teoria i krótkie ćwiczenia z front-endu, serwera i bazy do egzaminu INF.04.',
    D: dzialy('tresc-web'), ...require('./powtorka-web'), ...require('./pytania-web') },
  konsola: { klucz: 'inf04-konsola', nazwa: 'Aplikacje konsolowe', tech: 'C# w Visual Studio', tytul: 'Konsola C#', naglowek: 'Konsola C#', slowo: 'sortowanie', opis: 'Teoria i krótkie ćwiczenia z C#, algorytmów i klas do egzaminu INF.04.',
    D: dzialy('tresc-konsola'), ...require('./powtorka-konsola'), ...require('./pytania-konsola') }
};
// Wiedza ogólna: działy A–H, osobna część strony poza ścieżkami, bez ćwiczeń
const OGOLNE = dzialy('tresc-ogolna').map(s => { const l = 'ABCDEFGH'[s.nr - 1]; return { ...s, nr: l, topics: s.topics.map(t => ({ ...t, id: t.id.replace(/^\d+/, l) })) }; });
const PYTANIA = require('./pytania-inne'), { ogolne, ...POW } = require('./powiazania'), jestO = OGOLNE.flatMap(s => s.topics.map(t => t.id));
for (const [t, nry] of Object.entries(ogolne.pyt)) for (const nr of nry) { const q = PYTANIA.INNE.find(q => q.nr === nr); if (!q || q.teo || !jestO.includes(t)) throw Error(`ogólne: pytanie ${nr}, temat ${t}`); q.teo = t; }
{ const bez = PYTANIA.INNE.filter(q => !q.teo).map(q => q.nr); if (bez.length) throw Error('Pytania ogólne bez teorii: ' + bez.join(', ')); }
for (const [k, p] of Object.entries(POW)) {
  const { D, QUIZ } = SCIEZKI[k], jest = new Set([...D.flatMap(s => s.topics.map(t => t.id)), ...jestO]), teo = t => { if (!jest.has(t)) throw Error(`${k}: nie ma tematu ${t}`); return t; };
  for (const s of D) { if (p.cw[s.nr].length !== s.ex.length) throw Error(`${k}: dział ${s.nr}, zła liczba powiązań`); s.ex.forEach((e, i) => { const t = p.cw[s.nr][i]; e.teo = teo(typeof t === 'string' ? t : `${s.nr}-${t}`); }); }
  for (const [t, nry] of Object.entries(p.pyt)) for (const nr of nry) { const q = QUIZ.find(q => q.nr === nr); if (!q || q.teo) throw Error(`${k}: pytanie ${nr}`); q.teo = teo(t); }
}
// Kody postępu zależą od kolejności ćwiczeń i pytań. Po jej zmianie trzeba dodać w app.js obsługę starych kodów i poprawić ten odcisk.
const DODANE = require('./dodane'), dopisane = new Map(DODANE.flatMap(([k, d, od, doN]) => Array.from({ length: doN - od + 1 }, (_, i) => [`${k} ${d}.${od + i}`, SCIEZKI[k].D[d - 1].ex.find(e => e.id === `${d}.${od + i}`)?.title])));
const ZDJETE = Object.fromEntries(Object.entries({ mobilne: 'tresc', desktop: 'tresc-wpf', webowe: 'tresc-web', konsola: 'tresc-konsola' }).map(([k, d]) => [k, require('./parse')(path.join(__dirname, d)).map(s => s.usun)]));
const sha = x => require('crypto').createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 10), K = Object.keys(SCIEZKI);
const odciskZ = K => sha(K.map(k => [SCIEZKI[k].D.map(d => [...d.ex, ...ZDJETE[k][d.nr - 1]].sort((a, b) => a.id.split('.')[1] - b.id.split('.')[1]).filter(e => !dopisane.has(`${k} ${e.id}`)).map(e => e.id + e.title)).filter(x => x.length), SCIEZKI[k].QUIZ.map(q => q.nr)])), odcisk = [odciskZ(K.slice(0, 3)), odciskZ(K), sha([...dopisane])].join(' ');
if (odcisk !== 'a6597cca14 0cf6795d65 6980094eae') throw Error('Zmieniła się lista ćwiczeń lub pytań: stare kody postępu przestaną pasować. Nowe ćwiczenia dopisz w dodane.js. Nowy odcisk: ' + odcisk);
const json = JSON.stringify(SCIEZKI).replace(/</g, '\\u003c');
const burst = (n, R, q) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n, k = i % 2 ? q : R; return (50 + k * Math.sin(a)).toFixed(1) + ',' + (50 - k * Math.cos(a)).toFixed(1); }).join(' ');
const html = r('szablon.html').replace('/*CSS*/', () => r('style.css')).replace('{{BURST}}', burst(24, 50, 37)).replace('{{MINI}}', burst(11, 50, 36))
  .replace('/*JS*/', () => [r('sprawdzanie.js'), `const SCIEZKI = ${json}, DODANE = ${JSON.stringify(DODANE)}, OGOLNE = ${JSON.stringify(OGOLNE).replace(/</g, '\\u003c')}, { INNE, TEMATY_INNE } = ${JSON.stringify(PYTANIA).replace(/</g, '\\u003c')};`, r('app.js')].join('\n').replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(path.join(__dirname, '../index.html'), html);
// Działanie bez internetu. Nowa wersja strony zmienia nazwę pamięci podręcznej, więc przeglądarka pobierze ją od nowa.
const wersja = require('crypto').createHash('sha1').update(html).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(__dirname, '../sw.js'), `// Plik tworzy build.js. Strona działa bez internetu po pierwszej wizycie, a PDF-y po pierwszym otwarciu.
const STRONA = 'inf04-strona-${wersja}', PLIKI = 'inf04-pliki', START = ['./', 'index.html', 'favicon.ico', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(STRONA).then(c => c.addAll(START)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('inf04-strona-') && n !== STRONA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // sama strona: najpierw internet, żeby zawsze była najnowsza wersja, a bez internetu kopia
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(o => { const k = o.clone(); caches.open(STRONA).then(c => c.put('index.html', k)); return o; }).catch(() => caches.match('index.html', { cacheName: STRONA }))); return; }
  // PDF-y, ikony i czcionki: najpierw kopia, a gdy jej nie ma, internet
  if (u.origin === location.origin || /^fonts\\.(googleapis|gstatic)\\.com$/.test(u.hostname))
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(o => { if (o.ok || o.type === 'opaque') { const k = o.clone(); caches.open(u.pathname.endsWith('.pdf') || u.origin !== location.origin ? PLIKI : STRONA).then(c => c.put(r, k)); } return o; })));
});
`);
fs.writeFileSync(path.join(__dirname, '../manifest.webmanifest'), JSON.stringify({ name: 'INF.04 Aplikacje', short_name: 'INF.04', description: 'Nauka do egzaminu INF.04: teoria, ćwiczenia, quiz i arkusze', lang: 'pl', start_url: './', scope: './', display: 'standalone', background_color: '#1f1f20', theme_color: '#1f1f20',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2) + '\n');
console.log('index.html', Math.round(html.length / 1024) + ' KB', Object.values(SCIEZKI).map(x => x.D.map(s => s.topics.length + '/' + s.ex.length).join(' ') + ' quiz ' + x.QUIZ.length).join(' | '));
