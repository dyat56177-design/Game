# Urban Descent 0.1
Game downhill first-person (Three.js, Rapier, Capacitor).

## Build APK hanya dari HP
1. Buat repository GitHub kosong, buka **Code → Codespaces** (pakai Chrome, mode situs desktop).
2. Unggah `urban-descent.zip` ke Codespaces, lalu di terminal:
   `unzip urban-descent.zip && cp -a ud/. . && rm -rf ud urban-descent.zip && git add -A && git commit -m v0.1 && git push`
3. Tab **Actions → Build APK**, tunggu selesai, unduh artifact `urban-descent-debug`, ekstrak, pasang APK.

## Release bertanda tangan (opsional)
Buat keystore di Codespaces: `keytool -genkey -v -keystore release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ud`.
Simpan hasil `base64 -w0 release.jks` sebagai secret `KEYSTORE_BASE64`, plus `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. Jangan commit keystore.

## Masalah umum
- `npm ci` gagal: pastikan `package-lock.json` ikut ter-commit.
- APK menolak update: hapus versi lama (kunci debug berbeda tiap build).
- Lambat: Settings → Grafis → Low.

## Struktur
`src/track.js` lintasan dan collider · `bike.js` fisika · `models.js` sepeda dan kota · `audio.js` suara sintetis · `main.js` game dan UI · `test/run.js` uji start-finish.

Visual: `detail.js` (jalan, jendela, properti, kokpit) · `extra.js` (pohon, identitas map, debu, culling).

## Uji
Otomatis: `npm test` (autopilot start sampai finish). Wajib dicek di HP: sentuhan ganda, FPS, audio, rasa kemudi, tombol Back.

## Belum ada
Jalur alternatif, kustomisasi sepeda, multiplayer.
