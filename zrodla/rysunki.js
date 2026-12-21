exports.box = `<figure class="fig box"><div class="mar"><span>margin</span><div class="pad"><span>padding</span><div class="tre">Przycisk</div></div></div><figcaption>Limonkowe pole to tło elementu: obejmuje padding, ale nie margin.</figcaption></figure>`;
const sel = (n, l, o) => `<fieldset><legend>${l}</legend>${o.map((x, i) => `<label><input type="radio" name="${n}" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}</fieldset>`;
exports.linear = `<figure class="fig lin"><div class="ust">${sel('orientation', 'orientation', ['vertical', 'horizontal'])}${sel('gravity', 'gravity', ['start', 'center', 'end'])}${sel('weight', 'wagi 1 : 1 : 2', ['brak', 'włączone'])}</div><div class="ekran"><div class="uklad"><b>A</b><b>B</b><b>C</b></div></div><pre tabindex="0"><code></code></pre></figure>`;
exports.grid = `<figure class="fig lin gri"><div class="ust">${sel('kol', 'columnCount', ['2', '3', '4'])}${sel('span', 'A: columnSpan', ['1', '2'])}${sel('cw', 'columnWeight', ['brak', '1'])}</div><div class="ekran"><div class="uklad">${[...'ABCDEF'].map(x => `<b>${x}<small></small></b>`).join('')}</div></div><pre tabindex="0"><code></code></pre></figure>`;
exports.adapter = `<figure class="fig kroki"><div><b>Dane</b><span>ArrayList</span></div><div class="l"><b>Adapter</b><span>zamienia dane na widoki</span></div><div class="c"><b>Lista</b><span>ListView, RecyclerView</span></div></figure>`;
exports.cykl = `<figure class="fig cykl"><ol>${[['onCreate', 'powstaje'], ['onStart', 'widoczny'], ['onResume', 'aktywny'], ['onPause', 'traci fokus'], ['onStop', 'niewidoczny'], ['onDestroy', 'zniszczony']].map(x => `<li${x[0] === 'onResume' ? ' class="l"' : ''}><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol><figcaption>Po onStop użytkownik może wrócić: wtedy działa onRestart, a po nim onStart.</figcaption></figure>`;

/* WPF */
exports.siatka = `<figure class="fig lin sia"><div class="ust">${sel('k1', 'kolumna 0', ['Auto', '*', '70'])}${sel('k2', 'kolumna 1', ['*', '2*'])}${sel('w1', 'wiersz 0', ['Auto', '*'])}</div><div class="okno"><u>Siatka</u><div class="uklad"><b>0,0</b><b>0,1</b><b>1,0</b><b>1,1</b></div></div><pre tabindex="0"><code></code></pre></figure>`;
exports.mvvm = `<figure class="fig kroki mvvm"><div><b>Model</b><span>dane i reguły, klasa Osoba</span></div><div class="l"><b>ViewModel</b><span>przygotowuje dane dla okna</span></div><div class="c"><b>View</b><span>okno w XAML, Binding</span></div></figure>`;

/* wiedza ogólna i ścieżki */
Object.assign(exports, require('./rysunki-ogolne'), require('./rysunki-sciezki'));
