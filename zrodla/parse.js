// Czyta tresc/*.md i zwraca działy: teorię (bloki) i ćwiczenia.
const fs = require('fs'), path = require('path');
const trimNl = s => s.replace(/^\n+|\s+$/g, '');
function parse(dir = path.join(__dirname, 'tresc')) {
  return fs.readdirSync(dir).filter(f => /^\d\.md$/.test(f)).sort().map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const [theory, tasks = ''] = raw.split(/^%%$/m); // dział bez ćwiczeń nie ma %%
    const nr = +f[0];
    const [title, desc] = theory.match(/^# (.+)$/m)[1].split(' | ');
    const topics = theory.split(/^## /m).slice(1).map((t, i) => {
      const nl = t.indexOf('\n');
      return { id: `${nr}-${i + 1}`, title: t.slice(0, nl).trim(), md: t.slice(nl + 1).trim() };
    });
    const usun = [];
    const ex = tasks.split(/^@@ /m).slice(1).map((t, i) => {
      const [head, ...rest] = t.split('\n');
      if (head.startsWith('- ')) { usun.push({ id: `${nr}.${i + 1}`, title: head.slice(2).trim() }); return null; }
      const [name, level, type] = head.split(' | ');
      const parts = rest.join('\n').split(/^--(\w+)$/m);
      const o = { id: `${nr}.${i + 1}`, title: name, level: +level, lang: type.split(' ')[0], kind: type.split(' ')[1],
        text: parts[0].trim(), env: '', pre: '', sol: '', post: '', hint: '', alt: [] };
      for (let k = 1; k < parts.length; k += 2) {
        const v = trimNl(parts[k + 1]);
        if (parts[k] === 'alt') o.alt.push(v); else if (parts[k] in o) o[parts[k]] = v; else throw Error(f + ' ' + name + ' --' + parts[k]);
      }
      if (!o.sol || !o.hint || !o.text) throw Error('brak danych: ' + name);
      return o;
    }).filter(Boolean);
    return { nr, title, desc, topics, ex, usun };
  });
}
module.exports = parse;
