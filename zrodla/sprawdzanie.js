// Sprawdzanie odpowiedzi i kolorowanie kodu. Działa w przeglądarce i w Node (testy).
const Kod = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = /^(public|private|protected|static|final|class|extends|implements|new|return|if|else|while|for|try|catch|void|int|double|float|long|boolean|this|super|null|true|false|import|package|instanceof)$/;
  const KEYCS = /^(public|private|protected|static|readonly|const|class|partial|override|event|new|return|if|else|while|for|foreach|in|is|as|out|ref|try|catch|finally|void|int|double|float|long|byte|bool|string|object|var|this|base|null|true|false|using|namespace|get|set|value|nameof)$/;
  const col = (src, lang) => {
    if (lang === 'java' || lang === 'cs') return src.replace(/(\/\/.*)|("(?:\\.|[^"\\])*")|(@\w+)|(\b\d[\d.]*f?\b)|([A-Za-zÀ-ž_]\w*)|([^])/g, (m, c, s, a, n, w) =>
      c ? `<i>${esc(c)}</i>` : s ? `<s>${esc(s)}</s>` : a ? `<u>${a}</u>` : n ? `<s>${n}</s>` : w ? ((lang === 'cs' ? KEYCS : KEY).test(w) ? `<b>${w}</b>` : w) : esc(m));
    if (lang === 'xml' || lang === 'xaml') return src.replace(/(<!--[^]*?-->)|("[^"]*")|(<\/?[\w.-]+|\/?>)|([\w:.]+)(?==)|([^])/g, (m, c, s, t, a) =>
      c ? `<i>${esc(c)}</i>` : s ? `<s>${esc(s)}</s>` : t ? `<b>${esc(t)}</b>` : a ? `<u>${a}</u>` : esc(m));
    return esc(src);
  };
  const clean = s => s.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');

  /* ---------- Java ---------- */
  const tok = src => {
    const out = []; let line = 1;
    for (const m of clean(src).matchAll(/\/\*[^]*?\*\/|\/\/.*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\])'|\d[\d.]*[fFdL]?|[\wÀ-ž$]+|->|==|!=|<=|>=|\+=|-=|\+\+|--|&&|\|\||\n|\S/g)) {
      const t = m[0];
      if (t === '\n') { line++; continue; }
      if (/^\/[/*]/.test(t)) { line += (t.match(/\n/g) || []).length; continue; }
      out.push({ t, line });
    }
    return out;
  };
  const PAR = { '(': ')', '{': '}', '<': '>' };
  const match = (a, i) => { let d = 0; for (let k = i; k < a.length; k++) { if (a[k].t === a[i].t) d++; else if (a[k].t === PAR[a[i].t] && !--d) return k; } return -1; };
  const is = (a, i, ...w) => w.every((x, k) => a[i + k] && a[i + k].t === x);
  // C#: różne zapisy tego samego sprowadzone do jednego
  const canonCs = a => {
    for (let i = 0; i < a.length; i++) {
      if (is(a, i, 'this', '.') && a[i - 1]?.t !== '.') a.splice(i, 2);
      if (a[i]?.t === 'String') a[i] = { ...a[i], t: 'string', src: 'String' };
      if (is(a, i, 'is', 'not', 'null')) a.splice(i, 2, { t: '!=', line: a[i].line, src: 'is not' });
    }
    for (let i = 0; i < a.length; i++) {
      if (!is(a, i + 1, '=', 'new')) continue;
      if (a[i + 3]?.t === '(') { // Typ x = new() → Typ x = new Typ()
        let s = i - 1; if (a[s]?.t === '>') { let d = 0; do { d += a[s].t === '>' ? 1 : a[s].t === '<' ? -1 : 0; s--; } while (s > 0 && d); }
        if (s >= 0) a.splice(i + 3, 0, ...a.slice(s, i));
      } else if (a[i - 1]?.t === 'var') { let e = i + 3; while (a[e] && a[e].t !== '(') e++; a.splice(i - 1, 1, ...a.slice(i + 3, e)); }
    }
  };
  const canon = (src, cs) => {
    let a = tok(src).filter(x => x.t !== 'final');
    if (cs) canonCs(a);
    for (let i = 0; i < a.length; i++) {
      if (a[i].t === '@' && /^(Override|NonNull|Nullable)$/.test(a[i + 1]?.t)) { a.splice(i, 2); i--; continue; }
      if (is(a, i + 1, '.', 'this') && /Activity$/.test(a[i].t)) a.splice(i, 2);
      if (a[i].t === '(' && is(a, i + 2, ')', 'findViewById')) a.splice(i, 3);
      if (/^\d/.test(a[i].t)) { const m = a[i].t.match(/^([\d.]+)(\D?)$/); if (m) a[i] = { ...a[i], t: +m[1] + m[2].toLowerCase() }; }
    }
    // new Klasa<Typ>( → new Klasa<>(
    if (!cs) for (let i = 0; i < a.length; i++) if (a[i].t === 'new' && a[i + 2]?.t === '<') { const e = match(a, i + 2); if (e > 0) a.splice(i + 3, e - i - 3); }
    // klasa anonimowa z jedną metodą → lambda
    for (let i = 0; i < a.length; i++) {
      if (a[i].t !== 'new') continue;
      let k = i + 1; while (a[k] && (/^\w+$/.test(a[k].t) || a[k].t === '.')) k++;
      if (!is(a, k, '(', ')', '{', 'public') || !/Listener$/.test(a[k - 1].t)) continue;
      const end = match(a, k + 2), p = k + 6;
      if (end < 0 || a[p]?.t !== '(') continue;
      const pe = match(a, p), be = pe > 0 && a[pe + 1]?.t === '{' ? match(a, pe + 1) : -1;
      if (be !== end - 1) continue;
      a.splice(i, end - i + 1, ...a.slice(p, pe + 1), { t: '->', line: a[i].line }, ...a.slice(pe + 1, be + 1));
    }
    // if/else/while bez klamer → z klamrami
    for (let i = 0; i < a.length; i++) {
      let s = -1;
      if (/^(if|while)$/.test(a[i].t) && a[i + 1]?.t === '(') { const e = match(a, i + 1); if (e > 0) s = e + 1; }
      if (a[i].t === 'else') s = i + 1;
      if (s > 0 && a[s] && a[s].t !== '{' && a[s].t !== 'if') { let e = s; while (a[e] && a[e].t !== ';') e++; if (a[e]) { a.splice(e + 1, 0, { t: '}', line: a[e].line }); a.splice(s, 0, { t: '{', line: a[s].line }); } }
    }
    // parametry lambdy: bez typów i nazw
    let n = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i].t !== '->') continue;
      let s = i - 1, names = [];
      if (a[s]?.t === ')') { while (s >= 0 && a[s].t !== '(') s--; for (let k = s + 1; k < i; k++) if (/^[,)]$/.test(a[k].t) && /^\w/.test(a[k - 1].t)) names.push(a[k - 1].t); }
      else if (a[s]) names = [a[s].t];
      if (s < 0) continue;
      const line = a[i].line, ren = names.map(x => [x, '§' + ++n]);
      a.splice(s, i - s, ...ren.map(r => ({ t: r[1], line, src: r[0] })));
      i = s + ren.length;
      for (let k = i + 1; k < a.length; k++) { const r = ren.find(r => r[0] === a[k].t); if (r && a[k - 1].t !== '.') a[k] = { ...a[k], t: r[1], src: r[0] }; }
      if (a[i + 1]?.t === '{') { const e = match(a, i + 1), body = e > 0 ? a.slice(i + 2, e) : []; if (body.length && body.filter(x => x.t === ';').length === 1 && body.at(-1).t === ';' && !body.some(x => x.t === '{')) a.splice(i + 1, e - i, ...body.slice(0, -1)); }
    }
    return a;
  };
  const str = a => a.map(x => x.t).join(' ');
  const java = (odp, wzory, cs) => {
    const u = canon(odp, cs);
    const W = wzory.map(w => canon(w, cs));
    if (W.some(w => str(w) === str(u))) return { ok: true };
    const low = a => str(a).toLowerCase(), bez = a => a.filter(x => x.t !== ';').map(x => x.t).join(' ');
    if (W.some(w => low(w) === low(u))) return { msg: 'Prawie. Sprawdź wielkość liter.' };
    if (W.some(w => bez(w) === bez(u))) return { msg: 'Prawie. Sprawdź średniki.' };
    let best = W[0], len = -1;
    for (const w of W) { let k = 0; while (k < w.length && k < u.length && w[k].t === u[k].t) k++; if (k > len) { len = k; best = w; } }
    const b = u[len], c = best[len];
    if (!b) return { msg: 'Początek jest dobry, ale brakuje dalszej części.' };
    if (!c) return { msg: `Linia ${b.line}: po poprawnym kodzie jest coś jeszcze: ${b.src || b.t}` };
    if (b.t[0] === '"' && c.t[0] === '"') return { msg: `Linia ${b.line}: sprawdź tekst w cudzysłowie ${b.t}` };
    return { msg: `Linia ${b.line}: coś się nie zgadza przy ${b.src || b.t}` };
  };

  /* ---------- XML ---------- */
  const val = v => /^#[0-9a-f]+$/i.test(v) ? v.toLowerCase() : v === 'fill_parent' ? 'match_parent' : v;
  let xaml = false; // ustawiane przy każdym sprawdzeniu
  const valX = v => { v = v.trim(); return /^#[0-9a-f]+$/i.test(v) || /^(true|false)$/i.test(v) ? v.toLowerCase() : v === '1*' ? '*' : v[0] === '{' ? v.replace(/\s*([{}=,])\s*/g, '$1').replace(/\s+/g, ' ') : v; };
  const NAPIS = { Button: 'Content', Label: 'Content', CheckBox: 'Content', RadioButton: 'Content', TextBlock: 'Text', TextBox: 'Text' };
  const attrs = s => {
    const a = {}; const rest = s.replace(/([\w:.]+)\s*=\s*("([^"]*)"|'([^']*)')/g, (m, n, q, x, y) => { if (!n.startsWith('xmlns')) a[xaml && n === 'Name' ? 'x:Name' : n] = (xaml ? valX : val)(x ?? y); return ' '; }).trim();
    return { a, rest };
  };
  const tree = s => {
    const root = { n: '', a: {}, c: [], t: '' }, st = [root]; let err = '';
    for (const m of clean(s).replace(/<!--[^]*?-->/g, '').matchAll(/<\/([\w.-]+)\s*>|<([\w.-]+)((?:[^"'>]|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)|</g)) {
      if (m[1]) { if (st.at(-1).n !== m[1]) err = `Znacznik </${m[1]}> nie pasuje do otwartego.`; else st.pop(); }
      else if (m[2]) { const { a, rest } = attrs(m[3]), e = { n: m[2], a, c: [], t: '' }; if (rest) err = `Sprawdź atrybuty przy: ${rest}`; st.at(-1).c.push(e); if (!m[4]) st.push(e); }
      else if (m[5]) st.at(-1).t += val(m[5].trim());
      else err = 'Sprawdź, czy każdy znacznik jest zamknięty przez > lub />.';
    }
    if (!err && st.length > 1) err = `Znacznik <${st.at(-1).n}> nie jest zamknięty.`;
    const napis = e => { const k = NAPIS[e.n]; if (xaml && k && e.t && !(k in e.a)) { e.a[k] = e.t; e.t = ''; } e.c.forEach(napis); }; napis(root);
    return { root, err };
  };
  const ser = e => `<${e.n} ${Object.keys(e.a).sort().map(k => k + '=' + e.a[k]).join(' ')}>${e.t}${(xaml ? e.c.map(ser) : e.c.map(ser).sort()).join('')}</>`;
  const cmpA = (u, w) => {
    const brak = Object.keys(w).filter(k => !(k in u)), zle = Object.keys(w).filter(k => k in u && u[k] !== w[k]), nad = Object.keys(u).filter(k => !(k in w));
    if (nad.length) return `Tego atrybutu nie ma w rozwiązaniu: ${nad[0]}`;
    if (zle.length) return `Sprawdź wartość atrybutu ${zle[0]}`;
    if (brak.length) return brak.length === 1 ? 'Brakuje jeszcze jednego atrybutu.' : `Brakuje atrybutów: ${brak.length}.`;
    return '';
  };
  const xml = (odp, wzory, kind, x) => {
    xaml = x;
    odp = clean(odp);
    if (kind === 'a') {
      const { a, rest } = attrs(odp); let msg = '';
      for (const w of wzory) { const r = cmpA(a, attrs(w).a); if (!r && !rest) return { ok: true }; msg = msg || r; }
      return { msg: rest ? `Nie rozumiem tego fragmentu: ${rest.slice(0, 40)}. Atrybut ma postać nazwa="wartość".` : msg };
    }
    const u = tree(odp); if (u.err) return { msg: u.err };
    const W = wzory.map(w => tree(w).root);
    if (W.some(w => ser(w) === ser(u.root))) return { ok: true };
    const flat = e => e.c.flatMap(c => [c, ...flat(c)]), fu = flat(u.root), fw = flat(W[0]);
    for (const w of fw) if (fw.filter(x => x.n === w.n).length > fu.filter(x => x.n === w.n).length) return { msg: 'Brakuje znacznika albo jego nazwa jest inna, niż powinna.' };
    if (fu.length > fw.length) return { msg: 'Jest o jeden znacznik za dużo.' };
    if (fw.length === 1) { const r = cmpA(fu[0].a, fw[0].a); if (r) return { msg: r }; }
    return { msg: `Znaczniki są dobre. Sprawdź nazwy atrybutów, wartości${xaml ? ' i kolejność elementów' : ' i tekst w środku'}.` };
  };
  const sprawdz = (odp, ex) => !odp.trim() ? { msg: 'Najpierw wpisz kod.' } : (/^(java|cs)$/.test(ex.lang) ? java(odp, [ex.sol, ...ex.alt], ex.lang === 'cs') : xml(odp, [ex.sol, ...ex.alt], ex.kind, ex.lang === 'xaml'));
  return { esc, col, sprawdz };
})();
if (typeof module !== 'undefined') module.exports = Kod;
