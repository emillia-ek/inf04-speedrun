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
    else if (m = l.match(/^\[\[(\w+)\]\]/)) { L.shift(); out.push(FIG[m[1]]); }
    else if (l[0] === '|') { const t = grab(/^\|/).map(x => x.slice(1, -1).split('|').map(c => inl(c.trim()))); out.push(`<div class="tab" tabindex="0"><table><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(2).map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
    else if (l.startsWith('> ')) out.push(`<aside>${inl(grab(/^> /).map(x => x.slice(2)).join(' '))}</aside>`);
    else if (l.startsWith('- ')) out.push(`<ul>${grab(/^- /).map(x => `<li>${inl(x.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${grab(/^\d+\. /).map(x => `<li>${inl(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else out.push(`<p>${inl(grab(/^(?!```|\[\[|\||> |- |\d+\. )\S/).join(' '))}</p>`);
  }
  return out.join('\n');
}
const dzialy = dir => require('./parse')(path.join(__dirname, dir)).map(s => ({ nr: s.nr, title: s.title, desc: s.desc, topics: s.topics.map(t => ({ id: t.id, title: t.title, html: md(t.md) })),
  ex: s.ex.map(({ env, ...e }) => ({ ...e, text: inl(e.text), hint: inl(e.hint) })), usun: s.usun.map(u => u.id) }));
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
for (const [k, p] of Object.entries(require('./powiazania'))) {
  const { D, QUIZ } = SCIEZKI[k], jest = new Set(D.flatMap(s => s.topics.map(t => t.id))), teo = t => { if (!jest.has(t)) throw Error(`${k}: nie ma tematu ${t}`); return t; };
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
  .replace('/*JS*/', () => [r('sprawdzanie.js'), `const SCIEZKI = ${json}, DODANE = ${JSON.stringify(DODANE)};`, r('app.js')].join('\n').replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(path.join(__dirname, '../index.html'), html);
console.log('index.html', Math.round(html.length / 1024) + ' KB', Object.values(SCIEZKI).map(x => x.D.map(s => s.topics.length + '/' + s.ex.length).join(' ') + ' quiz ' + x.QUIZ.length).join(' | '));
