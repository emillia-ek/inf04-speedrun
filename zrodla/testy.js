// node testy.js – sprawdza mechanizm oceniania odpowiedzi
const Kod = require('./sprawdzanie'), P = require('./parse'), all = [P(), P(__dirname + '/tresc-wpf')].flat().flatMap(s => s.ex);
let bad = 0, n = 0; const t = (nazwa, odp, ex, ok) => { n++; const r = Kod.sprawdz(odp, ex); if (!!r.ok !== ok) { bad++; console.log('ŹLE', ex.id, nazwa, JSON.stringify(r)); } };
for (const e of all) {
  for (const s of [e.sol, ...e.alt]) { t('wzór', s, e, true); t('ściśnięte', s.replace(/\n\s*/g, ' '), e, true); }
  t('bez końcówki', e.sol.slice(0, -1), e, false); t('wielkie litery', e.sol.toUpperCase(), e, false); t('puste', ' ', e, false); t('sam pre', e.hint, e, false);
}
const by = s => all.find(e => e.title === s), A = [
 ['Obsłuż kliknięcie', 'btnPowitaj.setOnClickListener(new View.OnClickListener() {\n @Override\n public void onClick(View view) {\n tvWynik.setText("Kliknięto");\n }\n});', true],
 ['Obsłuż kliknięcie', 'btnPowitaj.setOnClickListener((View x) -> tvWynik.setText("Kliknięto"));', true],
 ['Obsłuż kliknięcie', 'btnPowitaj.setOnClickListener(v -> tvWynik.setText("Kliknieto"));', false],
 ['Pokaż Toast', 'Toast.makeText(MainActivity.this, "Zapisano", Toast.LENGTH_SHORT).show(); // ok', true],
 ['Pokaż Toast', 'Toast.makeText(this, "Zapisano", Toast.LENGTH_SHORT);', false],
 ['Znajdź kontrolkę', 'btnZapisz = (Button) findViewById(R.id.btnZapisz);', true],
 ['Sprawdź CheckBox', 'if (cbSer.isChecked()) cena += 5;', true],
 ['Okno z pytaniem', '.setTitle("Usuwanie").setMessage("Na pewno?").setPositiveButton("Tak", new DialogInterface.OnClickListener() { @Override public void onClick(DialogInterface d, int i) { usun(); } }).show();', true],
 ['Usuń po kliknięciu', 'lvZadania.setOnItemClickListener(new AdapterView.OnItemClickListener() { @Override public void onItemClick(AdapterView<?> parent, View view, int position, long id) { zadania.remove(position); adapter.notifyDataSetChanged(); } });', true],
 ['Pobierz tekst z pola', 'String imie = etImie.getText();', false],
 ['Rozmiar i odstęp', "android:layout_marginTop='16dp' android:textSize=\"24sp\"", true],
 ['Rozmiar i odstęp', 'android:layout_marginTop="16dp" android:textSize="24dp"', false],
 ['Ekran startowy', '<category android:name="android.intent.category.LAUNCHER"></category><action android:name="android.intent.action.MAIN"/>', true],
 ['Zarejestruj drugi ekran', '<activity android:name=".DrugaActivity">', false],
 ['Dodaj kolor', '<color name="limonka">#dae122</color>', true],
 ['Cały napis od zera', '<TextView android:layout_width="wrap_content" android:text="Gra w kości" android:layout_height="wrap_content" android:textSize="24sp"></TextView>', true]];
A.push(
 ['Utwórz kolekcję', 'var zadania = new ObservableCollection<string>();', true],
 ['Utwórz kolekcję', 'ObservableCollection<string> zadania = new();', true],
 ['Utwórz kolekcję', 'ObservableCollection<string> zadania = new ObservableCollection<>();', false],
 ['Utwórz kolekcję', 'List<string> zadania = new List<string>();', false],
 ['Czy zaznaczono?', 'if (chkSer.IsChecked == true) cena += 5;', true],
 ['Czy zaznaczono?', 'if (chkSer.IsChecked) cena += 5;', false],
 ['Zamknij okno', 'this.Close();', true],
 ['Usuń zaznaczony', 'if (lstZadania.SelectedItem is not null) { lstZadania.Items.Remove(lstZadania.SelectedItem); }', true],
 ['Otwórz okno modalnie', 'var okno = new DrugieOkno(); okno.ShowDialog();', true],
 ['Otwórz okno modalnie', 'DrugieOkno okno = new DrugieOkno(); okno.Show();', false],
 ['Pobierz tekst', 'String imie = this.txtImie.Text;', true],
 ['Pobierz tekst', 'string imie = txtImie.Content;', false],
 ['Dwa wiersze', '<RowDefinition Height="*" /><RowDefinition Height="Auto" />', false],
 ['Dwa wiersze', '<RowDefinition Height="Auto"></RowDefinition><RowDefinition Height="1*"/>', true],
 ['Nazwij pole', 'MaxLength="30" Name="txtImie"', true],
 ['Użyj zasobu', 'Background="{ StaticResource  Akcent }"', true],
 ['Użyj zasobu', 'Background="Akcent"', false],
 ['Wstaw do komórki', 'Grid.Column="0" Grid.Row="1"', true],
 ['Wstaw do komórki', 'Grid.Column="1" Grid.Row="2"', false],
 ['Przycisk z napisem', '<Button x:Name="btnZapisz">Zapisz</Button>', true],
 ['Przycisk z napisem', '<Button x:Name="btnZapisz" Text="Zapisz" />', false],
 ['Suwak koloru', 'Value="255" Maximum="255" Minimum="0"', true]);
for (const [k, o, ok] of A) t(o.slice(0, 50), o, by(k), ok);
console.log(`testy: ${n}, błędy: ${bad}`); process.exitCode = bad ? 1 : 0;
