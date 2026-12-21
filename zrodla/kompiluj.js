// Sprawdza cały kod ze strony prawdziwym kompilatorem Androida.
// Użycie: node kompiluj.js <folder roboczy> <projekt wzorcowy Android Studio>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const D = require('./parse')(), { warianty } = require('./sprawdzanie'); const [out, base] = process.argv.slice(2);
const P = path.join(out, 'apk'); fs.rmSync(P, { recursive: true, force: true }); fs.mkdirSync(P, { recursive: true });
for (const f of ['gradle', 'gradlew', 'gradle.properties', 'local.properties', 'settings.gradle.kts', 'build.gradle.kts']) fs.cpSync(path.join(base, f), path.join(P, f), { recursive: true });
const w = (f, s) => { f = path.join(P, 'app', f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
w('build.gradle.kts', fs.readFileSync(path.join(base, 'app/build.gradle.kts'), 'utf8').replace(/zsk\.mobilki\.\w+/g, 'pl.szkola.kosci'));
const X = 'xmlns:android="http://schemas.android.com/apk/res/android" xmlns:app="http://schemas.android.com/apk/res-auto"';
const IMP = `import pl.szkola.kosci.*;import pl.szkola.kosci.KontaktAdapter.KontaktViewHolder;import pl.szkola.kosci.R;import android.app.*;import android.content.*;import android.database.*;import android.database.sqlite.*;import android.graphics.Color;import android.net.Uri;import android.os.*;import android.text.*;import android.util.Log;import android.view.*;import android.widget.*;import androidx.activity.result.*;import androidx.activity.result.contract.*;import androidx.annotation.NonNull;import androidx.appcompat.app.AlertDialog;import androidx.appcompat.app.AppCompatActivity;import androidx.core.content.ContextCompat;import androidx.recyclerview.widget.*;import com.google.android.material.snackbar.Snackbar;import java.util.*;\n`;
const ids = new Set(['main']), obrazy = new Set(['kosc1', 'kosc2', 'kosc3']); let n = 0, files = [];
const java = (id, kind, code, env = '') => {
  for (const m of code.matchAll(/(?<!android\.)R\.id\.(\w+)/g)) ids.add(m[1]);
  for (const m of code.matchAll(/R\.drawable\.(\w+)/g)) obrazy.add(m[1]);
  const pkg = 't' + id.replace(/\W/g, '_'); n++;
  if (kind === 'f') {
    const cls = code.match(/public class (\w+)/)[1];
    if (cls === 'MainActivity') w(`src/main/java/${pkg}/${cls}.java`, code.replace(/package .+;/, `package ${pkg}; import pl.szkola.kosci.*;`));
    else w(`src/main/java/pl/szkola/kosci/${cls}.java`, 'package pl.szkola.kosci;' + IMP + code.replace(/^package .+;$/m, '').replace('static class', 'public static class').replace(/final TextView/g, 'public final TextView').replace(/^(\s+)(KontaktViewHolder\(@)/m, '$1public $2'));
  } else w(`src/main/java/${pkg}/MainActivity.java`, `package ${pkg};${IMP}public class MainActivity extends AppCompatActivity {\n${env}\n${kind === 's' ? `void test(Bundle savedInstanceState) {\n${code}\n}` : code}\n}`);
};
const xml = (id, kind, code, name) => {
  n++;
  if (kind === 'a' && !code.trim().startsWith('<')) throw Error(id);
  if (!code.includes('xmlns:android') && kind !== 'v') code = code.replace(/<([\w.-]+)/, `<$1 ${X}`);
  const file = kind === 'v' ? `values/v.xml` : kind === 'd' ? `drawable/d_${id.replace(/\W/g, '_')}.xml` : kind === 'm' ? 'm.xml' : `layout/${name || 'l_' + id.replace(/\W/g, '_')}.xml`;
  for (const m of code.matchAll(/"@id\/(\w+)"/g)) ids.add(m[1]);
  for (const m of code.matchAll(/"@drawable\/(\w+)"/g)) obrazy.add(m[1]);
  if (kind === 'v' || kind === 'm') {
    const t = path.join(out, 'x', id.replace(/\W/g, '_'), file); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, code);
    try { kind === 'v' ? execFileSync(process.env.AAPT2, ['compile', t, '-o', path.dirname(t)]) : execFileSync('xmllint', ['--noout', t]); } catch (e) { console.error('BŁĄD XML', id); process.exitCode = 1; }
  } else w('src/main/res/' + file, code);
};
for (const s of D) {
  for (const t of s.topics) { let i = 0; for (const m of t.md.matchAll(/```(\w+) (\w)(?: (\w+))?\n([\s\S]*?)```/g)) {
    const id = `th${t.id}_${++i}`, env = [...m[4].matchAll(/^\/\/! (.+)$/gm)].map(x => x[1].replace(/(\w+) = ([^;,]+)(?=[;,])/g, '$1 = $2')).join('\n'), code = m[4].replace(/^\/\/! .+\n/gm, '');
    m[1] === 'java' ? java(id, m[2], code, env) : xml(id, m[2], code, m[3]); } }
  for (const e of s.ex) warianty(e).forEach((sol, i) => {
    const code = [e.pre, sol, e.post].filter(Boolean).join('\n'), id = `ex${e.id}_${i}`;
    e.lang === 'java' ? java(id, e.kind, code, e.env) : xml(id, e.kind, code); });
}
w('src/main/java/pl/szkola/kosci/DrugaActivity.java', 'package pl.szkola.kosci; public class DrugaActivity extends androidx.appcompat.app.AppCompatActivity {}');
w('src/main/AndroidManifest.xml', `<manifest ${X}><application android:label="@string/app_name" android:theme="@style/Theme.Kosci"><activity android:name="pl.szkola.kosci.DrugaActivity"/></application></manifest>`);
w('src/main/res/layout/activity_main.xml', `<FrameLayout ${X} android:layout_width="match_parent" android:layout_height="match_parent"/>`);
w('src/main/res/values/v.xml', `<resources><string name="app_name">Gra</string><string name="powitanie">Cześć, %1$s! Punkty: %2$d</string><string name="zapisz">Zapisz</string><string-array name="miasta"><item>A</item></string-array><color name="limonka">#DAE122</color><color name="grafit">#373637</color><style name="Theme.Kosci" parent="Theme.Material3.DayNight.NoActionBar"><item name="colorPrimary">@color/grafit</item><item name="colorOnPrimary">@color/limonka</item></style><style name="Naglowek"><item name="android:textSize">24sp</item><item name="android:textColor">@color/grafit</item></style><style name="Naglowek.Maly"><item name="android:textSize">18sp</item></style>${[...ids].map(i => `<item type="id" name="${i}"/>`).join('')}</resources>`);
for (const k of obrazy) if (!/^d_/.test(k)) w(`src/main/res/drawable/${k}.xml`, `<shape ${X}/>`);
console.log('fragmentów kodu:', n);
