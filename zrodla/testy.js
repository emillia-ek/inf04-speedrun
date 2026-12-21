// node testy.js – sprawdza mechanizm oceniania odpowiedzi
let KON;
const Kod = require('./sprawdzanie'), P = require('./parse'), all = [P(), P(__dirname + '/tresc-wpf'), P(__dirname + '/tresc-web'), KON = P(__dirname + '/tresc-konsola')].flat().flatMap(s => s.ex);
let bad = 0, n = 0; const t = (nazwa, odp, ex, ok) => { n++; const r = Kod.sprawdz(odp, ex); if (!!r.ok !== ok) { bad++; console.log('ŹLE', ex.id, nazwa, JSON.stringify(r)); } };
for (const e of all) {
  for (const s of Kod.warianty(e)) { t('wzór', s, e, true); t('ściśnięte', s.replace(/\n\s*/g, ' '), e, true); }
  t('bez końcówki', e.sol.replace(/;$/, x => /^(js|jsx|ts|sql)$/.test(e.lang) ? '' : x).slice(0, -1), e, false); if (e.lang !== 'sql' && /[a-z]/i.test(e.sol)) t('wielkie litery', e.sol.toUpperCase(), e, false); t('puste', ' ', e, false); t('sam pre', e.hint, e, false);
}
const by = s => all.find(e => e.title === s), KN = KON.flatMap(s => s.ex), WEB = P(__dirname + '/tresc-web').flatMap(s => s.ex);
// [ćwiczenie, odpowiedź, wynik] albo [ćwiczenie, fragment wzoru, na co go zamienić, wynik]
const probki = (lista, znajdz) => { for (const [k, a, b, c] of lista) {
  const e = znajdz(k); if (!e) throw Error('nie ma ćwiczenia ' + k);
  if (typeof b === 'boolean') { t(a.slice(0, 50), a, e, b); continue; }
  if (!e.sol.includes(a)) throw Error(`${k}: wzór nie zawiera ${a}`);
  t(`${a} => ${b}`.slice(0, 70), e.sol.replace(a, () => b), e, c);
} };
const A = [
 ['Obsłuż kliknięcie', 'btnPowitaj.setOnClickListener(new View.OnClickListener() {\n @Override\n public void onClick(View view) {\n tvWynik.setText("Kliknięto");\n btnPowitaj.setEnabled(false);\n }\n});', true],
 ['Obsłuż kliknięcie', 'v ->', '(View x) ->', true], ['Obsłuż kliknięcie', 'btnPowitaj.setEnabled', 'v.setEnabled', true], ['Obsłuż kliknięcie', 'Kliknięto', 'Kliknieto', false],
 ['Pokaż Toast', 'makeText(this', 'makeText(MainActivity.this', true], ['Pokaż Toast', 'btnZapisz.setOnClickListener(v -> Toast.makeText(this, "Zapisano", Toast.LENGTH_SHORT).show()); // ok', true], ['Pokaż Toast', '.show()', '', false],
 ['Znajdź kontrolkę', 'btnZapisz = findViewById', 'btnZapisz = (Button) findViewById', true],
 ['Sprawdź CheckBox', '{\n    cena += 5;\n}', 'cena = cena + 5;', true], ['Sprawdź CheckBox', '}\nif (cbSzynka', '} else if (cbSzynka', false],
 ['Okno z pytaniem', '(dialog, which) -> usun()', 'new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int i) { usun(); } }', true],
 ['Usuń po kliknięciu', '(parent, view, position, id) -> {', '(a, b, i, d) -> {', false],
 ['Usuń po kliknięciu', 'lvZadania.setOnItemClickListener(new AdapterView.OnItemClickListener() { @Override public void onItemClick(AdapterView<?> parent, View view, int position, long id) { zadania.remove(position); adapter.notifyDataSetChanged(); tvIle.setText("Zostało: " + zadania.size()); } });', true],
 ['Pobierz tekst z pola', 'etImie.getText().toString()', 'etImie.getText()', false],
 ['Licznik polubień', 'licznik++', 'licznik = licznik + 1', true], ['Licznik polubień', 'licznik++', 'licznik += 1', true], ['Licznik polubień', 'licznik++', 'licznik--', false],
 ['Tablica z zasobów', '{\n    Log.d("MIASTA", miasto);\n}', '\n  Log.d("MIASTA", miasto);', true],
 ['Tekst na liczbę', '(wiek + 1)', 'wiek + 1', false],
 ['Rozmiar i odstęp', "android:layout_marginTop='16dp' android:textStyle=\"bold\" android:textSize=\"24sp\"", true], ['Rozmiar i odstęp', '24sp', '24dp', false],
 ['Podpis na zdjęciu', 'bottom|center_horizontal', 'center_horizontal|bottom', true], ['Podpis na zdjęciu', 'bottom|center_horizontal', 'bottom', false], ['Podpis na zdjęciu', 'layout_gravity', 'gravity', false],
 ['Wskaż komórkę', 'layout_row="1"', 'layout_row="2"', false], ['Równe kolumny', 'layout_columnWeight', 'layout_weight', false],
 ['Siatka od zera', '<Button android:text="Tak" />\n    <Button android:text="Nie" />', '<Button android:text="Nie" />\n    <Button android:text="Tak" />', false],
 ['Siatka od zera', '<GridLayout', '<GridLayout xmlns:android="http://schemas.android.com/apk/res/android"', true], ['Siatka od zera', '<Button android:text="Tak" />', '<Button android:text="Tak"></Button>', true],
 ['Przejście po kliknięciu', 'new Intent(this', 'new Intent(MainActivity.this', true], ['Przejście po kliknięciu', 'startActivity(intent);', '', false],
 ['Wyślij imię i wiek', 'Intent intent = new Intent(this, DrugaActivity.class); intent.putExtra("imie", wiek); intent.putExtra("wiek", imie); startActivity(intent);', false],
 ['Pokaż odebrane imię', 'getStringExtra("imie")', 'getStringExtra("Imie")', false],
 ['Ekran startowy', '<action android:name="android.intent.action.MAIN" />', '<action android:name="android.intent.action.MAIN"></action>', true], ['Ekran startowy', 'category.LAUNCHER', 'category.DEFAULT', false],
 ['Zarejestruj drugi ekran', '".DrugaActivity"', '"DrugaActivity"', false],
 ['Dodaj kolor', '#DAE122', '#dae122', true],
 ['Cały napis od zera', 'android:layout_width="wrap_content"\n        android:layout_height="wrap_content"\n        android:text="Gra w kości"', 'android:text="Gra w kości" android:layout_height="wrap_content" android:layout_width="wrap_content"', true],
 ['Utwórz kolekcję', 'ObservableCollection<string> zadania', 'var zadania', true], ['Utwórz kolekcję', 'new ObservableCollection<string>()', 'new()', true], ['Utwórz kolekcję', 'new ObservableCollection<string>()', 'new ObservableCollection<>()', false], ['Utwórz kolekcję', 'ObservableCollection<string> zadania = new ObservableCollection<string>()', 'List<string> zadania = new List<string>()', false],
 ['Czy zaznaczono?', '{\n    cena += 5;\n}', 'cena = cena + 5;', true], ['Czy zaznaczono?', 'chkSer.IsChecked == true', 'chkSer.IsChecked', false], ['Czy zaznaczono?', '"Cena: " + cena', '$"Cena: {cena}"', true],
 ['Zamknij okno', 'Close();', 'this.Close();', true], ['Usuń zaznaczony', '!= null', 'is not null', true],
 ['Otwórz okno modalnie', 'DrugieOkno okno', 'var okno', true], ['Otwórz okno modalnie', 'ShowDialog', 'Show', false],
 ['Pobierz tekst', 'string imie = txtImie.Text', 'String imie = this.txtImie.Text', true], ['Pobierz tekst', 'txtImie.Text', 'txtImie.Content', false],
 ['Dwa wiersze', '<RowDefinition Height="Auto" />\n        <RowDefinition Height="*" />', '<RowDefinition Height="*" /><RowDefinition Height="Auto" />', false], ['Dwa wiersze', 'Height="*"', 'Height="1*"', true],
 ['Nazwij pole', 'x:Name', 'Name', true], ['Użyj zasobu', '{StaticResource Akcent}', '{ StaticResource  Akcent }', true], ['Użyj zasobu', '{StaticResource Akcent}', 'Akcent', false],
 ['Wstaw do komórki', 'Grid.Row="1" Grid.Column="1"', 'Grid.Column="1" Grid.Row="1"', true], ['Wstaw do komórki', 'Grid.Row="1" Grid.Column="1"', 'Grid.Row="2" Grid.Column="2"', false],
 ['Przycisk z napisem', '<Button x:Name="btnZapisz" Content="Zapisz" Margin="5" />', '<Button x:Name="btnZapisz" Margin="5">Zapisz</Button>', true], ['Przycisk z napisem', 'Content="Zapisz"', 'Text="Zapisz"', false],
 ['Suwak koloru', 'Minimum="0" Maximum="255" Value="255"', 'Value="255" Maximum="255" Minimum="0"', true]];
const W = [
 ['Dodaj Bootstrap', 'npm install', 'npm i', true], ['Dodaj Bootstrap', 'npm install bootstrap', 'npm install --save bootstrap', false], ['Dodaj Bootstrap', 'install bootstrap', 'install bootstrap --save', true],
 ['Funkcja strzałkowa', 'netto => netto * 1.23;', '(n) => { return n * 1.23 }', true], ['Funkcja strzałkowa', 'const brutto = netto => netto * 1.23;', 'function brutto(netto) {\n  return netto * 1.23;\n}', true], ['Funkcja strzałkowa', 'netto => netto * 1.23', 'netto => { netto * 1.23 }', false],
 ['Tylko kwiaty', 'const kwiaty = galeria.filter(z => z.category === 1);', 'let kwiaty = galeria.filter((zdjecie) => zdjecie.category == 1)', true], ['Tylko kwiaty', '===', '=', false], ['Tylko kwiaty', 'filter', 'map', false],
 ['Suma koszyka', '(s, p) => s + p.cena * p.ilosc', '(a, b) => a + b.cena * b.ilosc', true], ['Suma koszyka', ' * p.ilosc', '', false],
 ['Popraw na JSX', 'className="form-label" htmlFor="imie"', 'htmlFor="imie" className="form-label"', true], ['Popraw na JSX', 'className="form-label" htmlFor="imie"', 'class="form-label" for="imie"', false],
 ['Utwórz stan', 'useState(0)', 'React.useState(0)', true], ['Przycisk z licznikiem', '() => setIle(ile + 1)', '() => { setIle(ile + 1); }', true], ['Przycisk z licznikiem', '() => setIle(ile + 1)', 'setIle(ile + 1)', false],
 ['Odbierz props', 'function Film({ tytul, rok }) { return <div><h4>{tytul}</h4><p>{rok}</p></div>; }', true], ['Odbierz props', 'const Film = ({ tytul, rok }) => (\n<div>\n<h4>{tytul}</h4>\n<p>{rok}</p>\n</div>\n);', true], ['Odbierz props', '{ tytul, rok }', 'tytul, rok', false],
 ['Przełącz widoczność', 'function przelacz() {', 'const przelacz = () => {', true], ['Dodaj do listy', 'setLista([...lista, nowy])', 'lista.push(nowy)', false],
 ['Lista numerowana', '(kurs, i) => (\n            <li key={i}>{kurs}</li>\n        )', '(k, nr) => {\n return <li key={nr}>{k}</li>;\n}', true], ['Lista numerowana', '(kurs, i) => (\n            <li key={i}>{kurs}</li>\n        )', '(k, nr) => { <li key={nr}>{k}</li> }', false],
 ['Obsłuż przełącznik', 'e => setKwiaty', '(e) => setKwiaty', true], ['Obsłuż przełącznik', 'target.checked', 'target.value', false],
 ['Filtr kategorii', '<Zdjecie key={z.id} dane={z} />', '<Zdjecie dane={z} key={z.id}></Zdjecie>', true],
 ['Licznik pobrań', 'function pobierz(id) {', 'const pobierz = id => {', true], ['Licznik pobrań', 'z.downloads + 1', 'downloads + 1', false],
 ['Zatrzymaj przeładowanie', 'e.preventDefault();', '', false], ['Podłącz formularz', '{handleSubmit}', '{handleSubmit()}', false], ['Podłącz formularz', '<button>', '<button type="submit">', true],
 ['Puste pole', 'imie.trim() === ""', "imie.trim() == ''", true], ['Puste pole', 'return;', '', false], ['Pokaż błąd', 'blad && ', 'blad || ', false],
 ['Zielony przycisk', '"btn btn-success"', "'btn-success btn'", true], ['Zielony przycisk', 'className="btn btn-success"', 'class="btn btn-success"', false], ['Zaokrąglony obraz', 'className="rounded"', "className={'rounded'}", true],
 ['Pobierz dane', 'dane => setProdukty(dane)', 'd => { setProdukty(d); }', true], ['Pobierz dane', ', []', '', false], ['Wyślij JSON', '"POST"', "'POST'", true], ['Sprawdź odpowiedź', '!res.ok', 'res.ok', false],
 ['Trasa GET', '(req, res) => {', 'function (req, res) {', true], ['Trasa GET', 'app.get', 'app.post', false],
 ['Dodaj wiersz', 'INSERT INTO filmy (tytul, rodzaj) VALUES (?, ?)', 'insert into filmy(tytul, rodzaj) values(?, ?)', true], ['Dodaj wiersz', ' (tytul, rodzaj)', '', false],
 ['Dodaj przez Prismę', '{ tytul, rok }', '{ tytul: tytul, rok: rok }', true], ['Dodaj przez Prismę', 'await ', '', false], ['Usuń przez Prismę', '{ id }', '{ id: id }', true], ['Model Produkt', 'nazwa String', 'nazwa   String', true], ['Model Produkt', 'nazwa String', 'nazwa string', false],
 ['Porównaj tablice', 'deepEqual', 'equal', false], ['Funkcja do testu', 'const czyPelnoletni = w => w >= 18;', true], ['Funkcja do testu', 'const czyPelnoletni = w => w > 18;', false], ['Zmień cenę', ' WHERE id = 3', '', false],
 ['Tylko dla zalogowanych', 'if (!req.session.osoba) return res.sendStatus(401);\nnext();', true], ['Tylko dla zalogowanych', 'next();', false],
 ['Test pustego koszyka', "test('pusty koszyk', function () {\n assert.equal(policzSume([]), 0)\n})", true], ['Sprawdź wynik', '(4), 8', '(4), 4', false]];
const K = [
 ['Zmienna w tekście', '$"Suma: {suma}"', '"Suma: " + suma', true], ['Zmienna w tekście', '$"Suma: {suma}"', '"Suma: {suma}"', false], ['Zmienna w tekście', 'Suma: {', 'Suma:{', false],
 ['Wczytaj liczbę', 'int.Parse', 'Convert.ToInt32', true], ['Wczytaj liczbę', 'int ile = int.Parse(Console.ReadLine())', 'var ile = int.Parse(Console.ReadLine()!)', true], ['Wczytaj liczbę', 'int.Parse(Console.ReadLine())', 'Console.ReadLine()', false],
 ['Wczytaj imię', 'string imie', 'string? imie', true], ['Wczytaj imię', '"Cześć " + imie', '$"Cześć {imie}"', true], ['Dwa miejsca po przecinku', '$"Razem: {razem:F2}"', '"Razem: " + razem.ToString("F2")', true], ['Średnia z ułamkiem', '(double)', '', false],
 ['Dzielenie przez zero', '{\n    Console.WriteLine("Nie dziel przez 0");\n}', 'Console.WriteLine("Nie dziel przez 0");', true], ['Dzielenie przez zero', '==', '=', false],
 ['Od 1 do 10', 'i++', '++i', true], ['Od 1 do 10', 'suma += i', 'suma = suma + i', true], ['Od 1 do 10', 'i = 1', 'i = 0', false],
 ['Suma cyfr', 'suma += liczba % 10;\n    liczba /= 10;', 'suma = suma + liczba % 10;\nliczba = liczba / 10;', true], ['Suma cyfr', 'suma += liczba % 10;\n    liczba /= 10;', 'liczba /= 10;\nsuma += liczba % 10;', false],
 ['Indeks i wartość', '$"{i}: {tab[i]}"', 'i + ": " + tab[i]', true], ['Suma tablicy', 'suma += x', 'suma = x', false], ['Suma tablicy', 'suma += x', 'suma = suma + x', true],
 ['Zlicz słowa', 'if (ile.ContainsKey(slowo)) ile[slowo] = ile[slowo] + 1; else ile[slowo] = 1;', true], ['Zlicz słowa', 'if (ile.ContainsKey(slowo)) ile[slowo] += 1; else ile[slowo] = 1;', true],
 ['Metoda bez wyniku', '"Cześć " + imie', '$"Cześć {imie}"', true], ['Metoda z wynikiem', 'public static int Suma(int a, int b) { return (a + b); }', true], ['Metoda z wynikiem', 'public static void Suma(int a, int b) { return a + b; }', false],
 ['Konstruktor z parametrami', 'this.id', 'id', false], ['Konstruktor z parametrami', 'public Osoba', 'public void Osoba', false],
 ['Konstruktor kopiujący', 'public Osoba(Osoba wzor)\n{\nthis.id = wzor.id;\nthis.imie = wzor.imie;\n}', true], ['Prywatne pola', 'private int id', 'int id', true], ['Prywatne pola', 'private int id', 'public int id', false], ['Setter', 'tytul = nowy', 'this.tytul = nowy', true],
 ['Euklides z odejmowaniem', 'while (a != b)\nif (a > b) a -= b; else b -= a;\nreturn a;', true], ['Szukaj po kolei', '{\n            return i;\n        }', 'return i;', true], ['Szukaj po kolei', 'return i;', 'return tab[i];', false],
 ['Odrzuć połowę', 'if (tab[srodek] < szukana)', 'else if (tab[srodek] < szukana)', true], ['Odrzuć połowę', 'srodek + 1', 'srodek', false],
 ['Zamień sąsiadów', 'tab[j + 1] = pom', 'tab[j + 1] = tab[j]', false], ['Pętle sortowania', 'tab[j] > tab[j + 1]', 'tab[j] < tab[j + 1]', false], ['Szablon klasy', 'private T zawartosc', 'private int zawartosc', false], ['Nadpisz metodę', 'override', 'virtual', false],
 ['Zgłoś wyjątek', '{\n        throw new ArgumentException("Zły wiek");\n    }', 'throw new ArgumentException("Zły wiek");', true], ['Utwórz obiekt', 'new Osoba(1, "Ola")', 'new(1, "Ola")', true], ['Utwórz obiekt', 'Osoba ola', 'var ola', true], ['Test klasy', '"Po: " + film.GetWypozyczenia()', '$"Po: {film.GetWypozyczenia()}"', true]];
probki(K, k => KN.find(e => e.title === k));
probki(W, k => WEB.findLast(e => e.title === k));
probki(A, by);
console.log(`testy: ${n}, błędy: ${bad}`); process.exitCode = bad ? 1 : 0;
