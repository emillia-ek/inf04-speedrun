// Sprawdzanie odpowiedzi i kolorowanie kodu. Działa w przeglądarce i w Node (testy).
const Kod = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = /^(public|private|protected|static|final|class|extends|implements|new|return|if|else|while|for|try|catch|void|int|double|float|long|boolean|this|super|null|true|false|import|package|instanceof)$/;
  const KEYCS = /^(public|private|protected|static|readonly|const|class|partial|override|event|new|return|if|else|while|for|foreach|in|is|as|out|ref|try|catch|finally|throw|switch|case|default|break|continue|do|struct|interface|abstract|virtual|sealed|enum|where|void|int|double|float|long|decimal|char|byte|bool|string|object|var|this|base|null|true|false|using|namespace|get|set|value|nameof)$/;
  const KEYJS = /^(import|from|export|default|const|let|var|function|return|if|else|for|of|in|new|class|extends|constructor|private|implements|this|super|null|undefined|true|false|async|await|try|catch|throw|typeof)$/;
  const KEYSQL = /^(select|insert|into|values|update|set|delete|from|where|order|by|and|or|join|on|limit)$/i;
  const KEYCPP = /^(public|private|protected|virtual|friend|class|struct|enum|union|new|return|if|else|while|for|do|switch|case|default|break|try|catch|throw|void|int|double|float|long|short|char|bool|unsigned|string|vector|this|true|false|const|include|using|namespace)$/, KEYPY = /^(def|class|return|if|elif|else|for|while|in|try|except|finally|raise|import|from|True|False|None|and|or|not)$/;
  const col = (src, lang) => {
    if (lang === 'py') return src.replace(/(#.*)|("[^"\n]*"|'[^'\n]*')|(\b\d[\d.]*\b)|([A-Za-zÀ-ž_]\w*)|([^])/g, (m, c, s, n, w) => c ? `<i>${esc(c)}</i>` : s || n ? `<s>${esc(m)}</s>` : w && KEYPY.test(w) ? `<b>${w}</b>` : esc(m));
    if (lang === 'sh') return src.replace(/("[^"\n]*")|(^(?:git|npm|npx|node)\b)|([^])/gm, (m, s, w) => s ? `<s>${esc(s)}</s>` : w ? `<b>${w}</b>` : esc(m));
    if (/^(js|jsx|ts|json|sql|prisma)$/.test(lang)) return src.replace(/(\/\/.*|\/\*[^]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`]*`)|(@\w+)|(<\/?[A-Za-z][\w.]*|<\/?>|\/>)|(\b\d[\d.]*)|([A-Za-zÀ-ž_$][\wÀ-ž$]*)|([^])/g, (m, c, s, a, t, n, w) =>
      c ? `<i>${esc(c)}</i>` : s ? `<s>${esc(s)}</s>` : a ? `<u>${a}</u>` : t ? `<b>${esc(t)}</b>` : n ? `<s>${n}</s>` : w ? ((lang === 'sql' ? KEYSQL : lang === 'prisma' ? /^(generator|datasource|model)$/ : KEYJS).test(w) ? `<b>${w}</b>` : w) : esc(m));
    if (lang === 'java' || lang === 'cs' || lang === 'cpp') return src.replace(/(\/\/.*|\/\*[^]*?\*\/)|(\$"(?:\{(?:[^{}"]|"[^"]*")*\}|\\.|[^"\\{])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\\n])')|(@\w+)|(\b\d[\d.]*f?\b)|([A-Za-zÀ-ž_]\w*)|([^])/g, (m, c, s, a, n, w) =>
      c ? `<i>${esc(c)}</i>` : s ? `<s>${esc(s)}</s>` : a ? `<u>${a}</u>` : n ? `<s>${n}</s>` : w ? ((lang === 'cs' ? KEYCS : lang === 'cpp' ? KEYCPP : KEY).test(w) ? `<b>${w}</b>` : w) : esc(m));
    if (/^(xml|xaml|html)$/.test(lang)) return src.replace(/(<!--[^]*?-->)|("[^"]*")|(<\/?[\w.-]+|\/?>)|([*#()[\]\w:.-]+)(?==)|([^])/g, (m, c, s, t, a) =>
      c ? `<i>${esc(c)}</i>` : s ? `<s>${esc(s)}</s>` : t ? `<b>${esc(t)}</b>` : a ? `<u>${a}</u>` : esc(m));
    return esc(src);
  };
  const clean = s => s.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');

  /* ---------- Java ---------- */
  const tok = src => {
    const out = []; let line = 1;
    for (const m of clean(src).matchAll(/\/\*[^]*?\*\/|\/\/.*|\$"(?:\{(?:[^{}"]|"[^"]*")*\}|\\.|[^"\\{\n])*"|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\])'|\d[\d.]*[fFdL]?|[\wÀ-ž$]+|->|==|!=|<=|>=|\+=|-=|\+\+|--|&&|\|\||\n|\S/g)) {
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
  // $"a {x} b" → "a " + x + " b"
  const wstaw = ({ t, line }) => {
    const out = [], w = x => ({ t: x, line, src: t }), dod = (...x) => { if (out.length) out.push(w('+')); out.push(...x); };
    let tekst = '', s = t.slice(2, -1), byl = false;
    const zrzut = () => { if (tekst || byl) dod(w('"' + tekst + '"')); tekst = ''; byl = false; };
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== '{') { tekst += s[i]; continue; }
      let e = i + 1, q = false, d = 0, f = -1;
      for (; e < s.length && (q || s[e] !== '}'); e++) { const z = s[e]; if (z === '"') q = !q; else if (!q) { if ('(['.includes(z)) d++; if (')]'.includes(z)) d--; if (z === ':' && !d && f < 0) f = e; } }
      if (tekst || byl) zrzut();
      const x = tok(s.slice(i + 1, f < 0 ? e : f)).map(y => ({ ...y, line }));
      let g = 0; const oper = x.some(y => { if ('(['.includes(y.t)) g++; if (')]'.includes(y.t)) g--; return !g && /^([-+?]|&&|\|\||[=!<>]=?)$/.test(y.t); });
      const z = oper ? [w('('), ...x, w(')')] : x;
      dod(...z, ...(f < 0 ? [] : [w('.'), w('ToString'), w('('), w('"' + s.slice(f + 1, e) + '"'), w(')')]));
      byl = true; i = e;
    }
    if (tekst || !out.length) { byl = false; dod(w('"' + tekst + '"')); }
    return out;
  };
  const OTW = { '(': 1, '[': 1, '{': 1 }, ZAM = { ')': 1, ']': 1, '}': 1 };
  // indeks za końcem instrukcji C# zaczynającej się w s
  const instr = (a, s) => {
    if (a[s]?.t === '{') { const e = match(a, s); return e < 0 ? a.length : e + 1; }
    if (/^(if|while|for|foreach)$/.test(a[s]?.t) && a[s + 1]?.t === '(') {
      const p = match(a, s + 1); if (p < 0) return a.length;
      const e = instr(a, p + 1); return a[s].t === 'if' && a[e]?.t === 'else' ? instr(a, e + 1) : e;
    }
    let d = 0, k = s; for (; k < a.length; k++) { if (OTW[a[k].t]) d++; else if (ZAM[a[k].t] && --d < 0) return k; else if (!d && a[k].t === ';') return k + 1; } return k;
  };
  // if, else i pętle bez klamer → z klamrami
  const klamry = a => {
    for (let i = 0; i < a.length; i++) {
      let s = a[i].t === 'else' ? i + 1 : -1;
      if (/^(if|while|for|foreach)$/.test(a[i].t) && a[i + 1]?.t === '(') { const e = match(a, i + 1); if (e > 0) s = e + 1; }
      if (s < 0 || !a[s] || /^[{;]$/.test(a[s].t) || (a[i].t === 'else' && a[s].t === 'if')) continue;
      const e = instr(a, s); a.splice(e, 0, { t: '}', line: a[e - 1].line }); a.splice(s, 0, { t: '{', line: a[s].line });
    }
  };
  const canonCs = a => {
    for (let i = 0; i < a.length; i++) if (a[i].t.startsWith('$"')) a.splice(i, 1, ...wstaw(a[i]));
    for (let i = 0; i < a.length; i++) {
      if (a[i].t === 'private' && a[i + 1] && a[i + 1].t !== 'set') a.splice(i, 1); // brak słowa też oznacza private
      if (is(a, i, 'Convert', '.') && /^To(Int32|Double)$/.test(a[i + 2]?.t)) a.splice(i, 3, { ...a[i], t: a[i + 2].t === 'ToDouble' ? 'double' : 'int', src: 'Convert' }, a[i + 1], { ...a[i + 2], t: 'Parse', src: a[i + 2].t });
      if (/^string$/i.test(a[i]?.t) && is(a, i + 1, '.', 'Empty')) a.splice(i, 3, { ...a[i], t: '""' });
      if (a[i]?.t === 'string' && is(a, i + 1, '?') && /^[A-Za-z_]/.test(a[i + 2]?.t)) a.splice(i + 1, 1);
      if (a[i]?.t === ')' && is(a, i + 1, '!')) a.splice(i + 1, 1);
      if (a[i]?.t === 'var' && is(a, i + 2, '=')) {
        const x = a[i + 3]?.t || '', typ = /^(int|double)$/.test(x) && is(a, i + 4, '.', 'Parse') ? x : is(a, i + 3, 'Console', '.', 'ReadLine') || (x[0] === '"' && is(a, i + 4, ';')) ? 'string' : is(a, i + 4, ';') ? (/^\d+$/.test(x) ? 'int' : /^\d*\.\d+$/.test(x) ? 'double' : /^(true|false)$/.test(x) ? 'bool' : '') : '';
        if (typ) a[i] = { ...a[i], t: typ, src: 'var' };
      }
    }
    for (let i = 0; i < a.length; i++) {
      // this.x = x musi zostać, bo samo x = x nic nie robi
      if (is(a, i, 'this', '.') && a[i - 1]?.t !== '.' && !(a[i + 3]?.t === '=' && a[i + 4]?.t === a[i + 2]?.t && a[i + 5]?.t === ';')) a.splice(i, 2);
      if (a[i]?.t === 'String') a[i] = { ...a[i], t: 'string', src: 'String' };
      if (is(a, i, 'is', 'not', 'null')) a.splice(i, 2, { t: '!=', line: a[i].line, src: 'is not' });
      if (is(a, i, 'is', 'null')) a[i] = { ...a[i], t: '==', src: 'is' };
      if (is(a, i, 'return', '(')) { const e = match(a, i + 1); if (e > 0 && a[e + 1]?.t === ';') { a.splice(e, 1); a.splice(i + 1, 1); } }
    }
    klamry(a);
    skroty(a);
    for (let i = 0; i < a.length; i++) {
      if (!is(a, i + 1, '=', 'new')) continue;
      if (a[i + 3]?.t === '(') { // Typ x = new() → Typ x = new Typ()
        let s = i - 1; if (a[s]?.t === '>') { let d = 0; do { d += a[s].t === '>' ? 1 : a[s].t === '<' ? -1 : 0; s--; } while (s > 0 && d); }
        if (s >= 0) a.splice(i + 3, 0, ...a.slice(s, i));
      } else if (a[i - 1]?.t === 'var') { let e = i + 3; while (a[e] && a[e].t !== '(') e++; a.splice(i - 1, 1, ...a.slice(i + 3, e)); }
    }
  };
  // x = x + 2 → x += 2, x += 1 i ++x → x++
  const skroty = a => {
    const pocz = i => i < 0 || /^[;{})]$/.test(a[i].t);
    for (let i = 0; i < a.length; i++) {
      if (!pocz(i - 1)) continue;
      if (/^(\+\+|--)$/.test(a[i].t)) { let e = i + 1; while (a[e] && !/^[;)]$/.test(a[e].t)) e++; const [z] = a.splice(i, 1); a.splice(e - 1, 0, z); continue; }
      let e = i; while (a[e] && !/^[;{}=]$/.test(a[e].t)) e++;
      const n = e - i; if (!n || a[e]?.t !== '=' || !a.slice(i, e).every((x, k) => a[e + 1 + k]?.t === x.t)) continue;
      const op = a[e + 1 + n], r = a.slice(e + n + 2, instr(a, i));
      if (!op || !/^[-+*/]$/.test(op.t) || (op.t === '-' && r.some(x => /^[-+]$/.test(x.t))) || (/^[*/]$/.test(op.t) && r.some(x => /^[-+*/%]$/.test(x.t)))) continue;
      a.splice(e, n + 2, ...(/[-+]/.test(op.t) ? [{ ...op, t: op.t + '=' }] : [op, { ...op, t: '=' }]));
    }
    for (let i = 1; i < a.length; i++) if (/^[-+]=$/.test(a[i].t) && a[i + 1]?.t === '1' && /^[;)]$/.test(a[i + 2]?.t || ';')) a.splice(i, 2, { ...a[i], t: a[i].t[0].repeat(2) });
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
    if (!cs) { klamry(a); skroty(a); }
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
  /* ---------- JavaScript, JSX, TypeScript ---------- */
  const tokJs = src => {
    const out = []; let line = 1;
    for (const m of clean(src).matchAll(/\/\*[^]*?\*\/|\/\/.*|`[^`]*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\d[\d.]*|[A-Za-zÀ-ž_$][\wÀ-ž$]*|\.\.\.|===|!==|=>|==|!=|<=|>=|&&|\|\||\?\?|\?\.|\+\+|--|\+=|-=|\n|\S/g)) {
      let t = m[0]; const l = line; line += (t.match(/\n/g) || []).length;
      if (t === '\n' || /^\/[/*]/.test(t)) continue;
      const s = t;
      if (t[0] === "'" || (t[0] === '`' && !t.includes('${'))) t = '"' + t.slice(1, -1) + '"';
      else if (t[0] === '`') t = t.replace(/\$\{\s*(.*?)\s*\}/g, '${$1}');
      out.push({ t: { '==': '===', '!=': '!==', '=>': '->' }[t] || t, line: l, src: s });
    }
    return out;
  };
  const OT = { '(': 1, '[': 1, '{': 1 }, ZA = { ')': 1, ']': 1, '}': 1 }, ID = /^[A-Za-zÀ-ž_$§][\wÀ-ž$]*$/;
  // indeks nawiasu zamykającego
  const para = (a, i) => { let d = 0; for (let k = i; k < a.length; k++) { if (OT[a[k].t]) d++; else if (ZA[a[k].t] && !--d) return k; } return -1; };
  // koniec wyrażenia lub instrukcji zaczynającej się w i (indeks za ostatnim elementem)
  const koniec = (a, i, stop) => { let d = 0, k = i; for (; k < a.length; k++) { const t = a[k].t; if (!d && (ZA[t] || stop.includes(t) || (k > i && stop === ';' && a[k].line > a[k - 1].line && !/^[.?:&|+]/.test(t)))) break; if (OT[t]) d++; else if (ZA[t]) d--; } return k; };
  const canonJs = src => {
    const a = tokJs(src), w = (t, l) => ({ t, line: l });
    for (let i = 0; i < a.length; i++) {
      if (is(a, i, 'React', '.')) a.splice(i, 2);
      // function nazwa(x) { → const nazwa = (x) => {
      if (a[i].t === 'function') {
        const l = a[i].line, async = a[i - 1]?.t === 'async', nazwa = a[i + 1]?.t !== '(' && a[i + 1], p = i + (nazwa ? 2 : 1), e = a[p]?.t === '(' ? para(a, p) : -1;
        if (e < 0 || a[async ? i - 2 : i - 1]?.t === 'default') continue;
        a.splice(e + 1, 0, w('->', l));
        if (nazwa) { const s = async ? i - 1 : i; a.splice(s, i + 2 - s, w('const', l), nazwa, w('=', l), ...(async ? [w('async', l)] : [])); } else a.splice(i, 1);
      }
    }
    // if/else bez klamer
    for (let i = 0; i < a.length; i++) {
      let s = -1;
      if (a[i].t === 'if' && a[i + 1]?.t === '(') { const e = para(a, i + 1); if (e > 0) s = e + 1; }
      if (a[i].t === 'else') s = i + 1;
      if (s > 0 && a[s] && a[s].t !== '{' && a[s].t !== 'if') { let e = koniec(a, s, ';'); if (a[e]?.t === ';') e++; a.splice(e, 0, w('}', a[e - 1].line)); a.splice(s, 0, w('{', a[s].line)); }
    }
    // nawiasy wokół JSX
    for (let i = 0; i < a.length; i++) if (a[i].t === '(' && a[i + 1]?.t === '<' && /^(return|->|&&|\|\||\?|:|=)$/.test(a[i - 1]?.t)) { const e = para(a, i); if (e > 0) { a.splice(e, 1); a.splice(i, 1); } }
    // { a: a } → { a }, zanim parametry funkcji zmienią nazwy
    for (let i = a.length - 1; i > 1; i--) if (a[i].t === ':' && a[i - 1].t === a[i + 1]?.t && ID.test(a[i - 1].t) && /^[{,]$/.test(a[i - 2].t) && /^[},]$/.test(a[i + 2]?.t)) a.splice(i, 2);
    // funkcje strzałkowe
    let n = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i].t !== '->') continue;
      let s = i - 1, P = [];
      if (a[s]?.t === ')') { let d = 0; for (; s >= 0; s--) { if (ZA[a[s].t]) d++; else if (OT[a[s].t] && !--d) break; } P = a.slice(s + 1, i - 1); if (s < 0) continue; } else if (a[s]) P = [a[s]]; else continue;
      if (P.every((x, k) => k % 2 ? x.t === ',' : ID.test(x.t))) {
        const naz = P.filter((x, k) => !(k % 2)), l = a[i].line, kon = a[i + 1]?.t === '{' ? para(a, i + 1) : koniec(a, i + 1, ',');
        const ren = new Map(naz.map(x => [x.t, '§' + ++n]));
        for (let k = i + 1; k < (kon < 0 ? a.length : kon); k++) { const z = a[k], prz = a[k - 1].t, nas = a[k + 1]?.t;
          if (ren.has(z.t) && prz !== '.' && prz !== '?.' && !(nas === ':' && /^[{,]$/.test(prz)) && !(nas === '=' && /^["{]/.test(a[k + 2]?.t || ''))) a[k] = { ...z, t: ren.get(z.t), src: z.src }; }
        const nowe = naz.map(x => ({ t: ren.get(x.t), line: l, src: x.src })); a.splice(s, i - s, ...nowe); i = s + nowe.length;
      }
      // { return x; } → x, a w obsłudze zdarzeń także { f(); } → f()
      if (a[i + 1]?.t === '{') {
        const e = para(a, i + 1); if (e < 0) continue;
        const c = a.slice(i + 2, e); if (c.at(-1)?.t === ';') c.pop();
        if (!c.length || koniec(c, 0, c[0].t === 'return' ? ';;' : ';') !== c.length) continue; // po return podział na linie nie ma znaczenia
        if (c[0].t === 'return' && c.length > 1) a.splice(i + 1, e - i, ...(c[1].t === '{' ? [w('(', c[1].line), ...c.slice(1), w(')', c.at(-1).line)] : c.slice(1)));
        else if (/^(set[A-Z]\w*|\$|console)$/.test(c[0].t) || (a[s - 1]?.t === '{' && a[s - 2]?.t === '=' && /^on[A-Z]/.test(a[s - 3]?.t)) && !/^(if|const|let|return)$/.test(c[0].t)) a.splice(i + 1, e - i, ...c);
      }
    }
    if (a.at(-1)?.t === ',') a.pop();
    for (let i = a.length - 1; i >= 0; i--) {
      if (a[i].t === ';' || (a[i].t === ',' && ZA[a[i + 1]?.t])) a.splice(i, 1);
      else if (a[i].t === ':' && a[i - 1]?.t === a[i + 1]?.t && ID.test(a[i - 1]?.t) && /^[{,]$/.test(a[i - 2]?.t) && /^[},]$/.test(a[i + 2]?.t)) a.splice(i, 2);
    }
    // atrybuty JSX w stałej kolejności, <x></x> jako <x />
    for (let i = 0; i < a.length; i++) {
      if (a[i].t !== '<' || !ID.test(a[i + 1]?.t)) continue;
      let k = i + 2; const A = [];
      while (is(a, k, '.')) k += 2;
      const p = k;
      for (;;) {
        if (!a[k] || !ID.test(a[k].t)) break;
        const s = k++; while (is(a, k, '-')) k += 2;
        const kl = a.slice(s, k).map(x => x.t).join('');
        if (is(a, k, '=')) { k++; if (a[k]?.t === '{') { const e = para(a, k); if (e < 0) break; k = e + 1; } else if (a[k]?.t[0] === '"') k++; else break; }
        let x = a.slice(s, k);
        if (x.at(-1).t === '}' && x.length > 3 && x.at(-2).t[0] === '"' && x.at(-3).t === '{') x = [...x.slice(0, -3), x.at(-2)];
        if (kl === 'className' && x.at(-1).t[0] === '"') { const z = x.at(-1); x = [...x.slice(0, -1), { ...z, t: '"' + z.t.slice(1, -1).trim().split(/\s+/).sort().join(' ') + '"' }]; }
        A.push([kl, x]);
      }
      if (a[k] && !/^[/>]$/.test(a[k].t)) continue;
      const zam = a[k]?.t === '>' && is(a, k + 1, '<', '/', a[i + 1].t, '>');
      const nowe = A.sort((x, y) => x[0] < y[0] ? -1 : 1).flatMap(x => x[1]);
      a.splice(p, k - p, ...nowe); k = p + nowe.length;
      if (zam) a.splice(k, 5, w('/', a[k].line), w('>', a[k].line));
    }
    return a;
  };
  // let i var zamiast const jest w porządku, odwrotnie nie
  const canonJsU = (odp, w) => canonJs(odp).map(x => /^(let|var)$/.test(x.t) && !/\b(let|var)\b/.test(w) ? { ...x, t: 'const' } : x);
  const canonSql = s => tokJs(s).filter(x => x.t !== ';').map(x => x.t[0] === '"' ? x : { ...x, t: x.t.toLowerCase() });
  const canonSh = s => s.trim().split('\n').flatMap((l, i) => l.trim().replace(/^\$\s+/, '').replace(/^npm (i|add) /, 'npm install ').replace(/\s--save$/, '').split(/\s+/).map(t => ({ t, line: i + 1 })));

  const str = a => a.map(x => x.t).join(' ');
  const java = (odp, wzory, cs) => porownaj(canon(odp, cs), wzory.map(w => canon(w, cs)));
  const porownaj = (u, W) => {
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
  const val = v => /^#[0-9a-f]+$/i.test(v) ? v.toLowerCase() : v === 'fill_parent' ? 'match_parent' : /^\w+(\|\w+)+$/.test(v) ? v.split('|').sort().join('|') : v;
  let xaml = false, kolej = false; // ustawiane przy każdym sprawdzeniu; kolej: czy liczy się kolejność znaczników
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
  const ser = e => `<${e.n} ${Object.keys(e.a).sort().map(k => k + '=' + e.a[k]).join(' ')}>${e.t}${(kolej ? e.c.map(ser) : e.c.map(ser).sort()).join('')}</>`;
  const cmpA = (u, w) => {
    const brak = Object.keys(w).filter(k => !(k in u)), zle = Object.keys(w).filter(k => k in u && u[k] !== w[k]), nad = Object.keys(u).filter(k => !(k in w));
    if (nad.length) return `Tego atrybutu nie ma w rozwiązaniu: ${nad[0]}`;
    if (zle.length) return `Sprawdź wartość atrybutu ${zle[0]}`;
    if (brak.length) return brak.length === 1 ? 'Brakuje jeszcze jednego atrybutu.' : `Brakuje atrybutów: ${brak.length}.`;
    return '';
  };
  const xml = (odp, wzory, kind, lang) => {
    xaml = lang === 'xaml'; kolej = xaml || kind === 'l';
    odp = clean(odp);
    if (kind === 'a') {
      const { a, rest } = attrs(odp); let msg = '';
      for (const w of wzory) { const r = cmpA(a, attrs(w).a); if (!r && !rest) return { ok: true }; msg = msg || r; }
      return { msg: rest ? `Nie rozumiem tego fragmentu: ${rest.slice(0, 40)} Atrybut ma postać nazwa="wartość".` : msg };
    }
    const u = tree(odp); if (u.err) return { msg: u.err };
    const W = wzory.map(w => tree(w).root);
    if (W.some(w => ser(w) === ser(u.root))) return { ok: true };
    const flat = e => e.c.flatMap(c => [c, ...flat(c)]), fu = flat(u.root), fw = flat(W[0]);
    for (const w of fw) if (fw.filter(x => x.n === w.n).length > fu.filter(x => x.n === w.n).length) return { msg: 'Brakuje znacznika albo jego nazwa jest inna, niż powinna.' };
    if (fu.length > fw.length) return { msg: 'Jest o jeden znacznik za dużo.' };
    if (fw.length === 1) { const r = cmpA(fu[0].a, fw[0].a); if (r) return { msg: r }; }
    return { msg: `Znaczniki są dobre. Sprawdź nazwy atrybutów, wartości${kolej ? ' i kolejność elementów' : ' i tekst w środku'}.` };
  };
  // wszystkie poprawne zapisy: rozwiązanie i alt z każdą kombinacją zamienników z --lub
  const warianty = ex => {
    let W = [ex.sol, ...ex.alt];
    for (const [a, ...b] of ex.lub || []) W = [...new Set(W.flatMap(w => w.includes(a) ? [w, ...b.map(x => w.split(a).join(x))] : [w]))];
    return W;
  };
  const sprawdz = (odp, ex) => {
    if (!odp.trim()) return { msg: 'Najpierw wpisz kod.' };
    const W = warianty(ex), L = ex.lang;
    if (L === 'java' || L === 'cs') return java(odp, W, L === 'cs');
    if (L === 'jsx' && ex.kind === 'a') return sprawdz(`<x ${odp} />`, { ...ex, kind: 'm', sol: `<x ${ex.sol} />`, alt: W.slice(1).map(x => `<x ${x} />`), lub: [] });
    if (/^(js|jsx|ts)$/.test(L)) { let r; for (const w of W) { const x = porownaj(canonJsU(odp, w), [canonJs(w)]); if (x.ok) return x; r = r || x; } return W.length > 1 && !/^Prawie/.test(r.msg) ? porownaj(canonJsU(odp, ex.sol), W.map(canonJs)) : r; }
    if (L === 'sql') return porownaj(canonSql(odp), W.map(canonSql));
    if (L === 'prisma') return porownaj(tokJs(odp), W.map(tokJs));
    if (L === 'sh') return porownaj(canonSh(odp), W.map(canonSh));
    return xml(odp, W, ex.kind, L);
  };
  return { esc, col, sprawdz, warianty };
})();
if (typeof module !== 'undefined') module.exports = Kod;
