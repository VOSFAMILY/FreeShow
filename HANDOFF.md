# HANDOFF — FreeShow Fork GBI ROCK Malang (`gbi-rock-tb1`)

Tanggal handoff: 23 Desember 2026 (diperbarui pasca-rebuild installer dari `5df1e2b6` di `vps2` / `vps-dua`).

## 1. Tujuan Tugas

Membangun dan memvalidasi fork internal **FreeShow v1.6.8** (`VOSFAMILY/FreeShow`, branch `gbi-rock-tb1`) sebagai backup ProPresenter untuk GBI ROCK Malang dengan:
- **TB1** terbundel secara internal (lokal, offline, id `tb1`) — file teks `.fsb` **tidak pernah** masuk GitHub.
- **FAYH** sebagai scripture default via API YouVersion (`YOUVERSION-2727`).
- **KJV** tetap menggunakan default bawaan FreeShow v1.6.8.
- (Menunggu file dari pemilik) **BIMK** dan **NKJV** untuk iterasi build internal berikutnya.

## 2. Yang SUDAH Selesai (Terverifikasi)

- **Fork GitHub:** `VOSFAMILY/FreeShow` (fork resmi dari `ChurchApps/FreeShow`). Branch `main` tidak diubah (`9107f605f925970dae4e52cb71cf4c1b4ffb4765`, identik dengan upstream).
- **Branch & Commit Kode:** branch `gbi-rock-tb1`, berbasis tag resmi `v1.6.8` (`e0364b8d88a73e7ff74f75314dcd5ff6783f62eb`).
  - Commit kode: `7b88be65f7496e3462c1c5bc7099d42af045e7eb` — *"Tambahkan TB1 terbundel (internal) dan FAYH sebagai scripture default"*.
  - Tepat 5 file berubah:
    - `.gitignore` (mengabaikan `assets/bibles/*.fsb`)
    - `config/building/electron-builder.yaml` (`extraResources` untuk `assets/bibles/*.fsb` -> `resources/bibles`)
    - `src/electron/data/bundledBibles.ts` (`seedBundledBibles()`, menyalin `.fsb` saat startup tanpa menimpa file yang sudah ada)
    - `src/electron/data/defaults.ts` (entri default `tb1` dan `fayh`; `kjv` tidak diubah)
    - `src/electron/data/store.ts` (memanggil `seedBundledBibles()` di `setupStores()`)
- **Validasi GitHub Remote (tanpa teks Alkitab):**
  - `assets/bibles` pada ref `gbi-rock-tb1` mengembalikan HTTP 404.
  - Pencarian rekursif tree `gbi-rock-tb1` untuk `assets/bibles` / `*.fsb` kosong (`[]`).
- **Validasi Sumber TB1 Lokal (di mesin build, ter-gitignore):**
  - `assets/bibles/Alkitab Terjemahan Baru (TB1).fsb` — `5.571.491` bytes, `id='tb1'`, 66 kitab (Kejadian–Wahyu), 1.189 pasal, 31.102 ayat, SHA-256 `822577055cc9b20232aa520229540ccfe5d054885b66cafc5e803fa5b0f8d82b`.
  - Terkonfirmasi ter-ignore oleh `.gitignore:27`.
- **Build Produksi & Installer Windows NSIS (Rebuild Terbaru dari `5df1e2b6`, 23 Des 2026):**
  - Branch `gbi-rock-tb1` disinkronkan ke `origin/gbi-rock-tb1` (`5df1e2b6`) — memuat perbaikan `UPDATE_DATA_PATH` (`seedBundledBibles()`) + unit test `src/electron/data/bundledBibles.test.ts`.
  - Sumber TB1 lokal ditempatkan di `assets/bibles/Alkitab Terjemahan Baru (TB1).fsb` (`5.571.491` bytes, SHA-256 `822577055cc9b20232aa520229540ccfe5d054885b66cafc5e803fa5b0f8d82b`), terkonfirmasi ter-ignore oleh `.gitignore:27`.
  - `npm run build` lulus (exit code 0: frontend Vite, 4 server, Electron TypeScript, Terser postbuild).
  - Build Windows NSIS x64 dengan `electron-builder --win --x64 --prepackaged dist/win-unpacked --config config/building/electron-builder.local.yaml --publish never -c.npmRebuild=false` (unsigned) lulus (exit code 0). Catatan teknis `arm64`: `dist/win-unpacked` dibangun native di `arm64` dengan 21 biner Windows resmi `ChurchApps/FreeShow v1.6.8`; `makensis` (`nsis-3.0.4.1`) dijalankan via Docker `linux/amd64`; ekstraksi `__uninstaller.exe` memakai `UninstallerReader.exec` bawaan `electron-builder` (pure Node.js) karena `wine-11.0` di bawah `qemu-i386` gagal `anon_mmap_fixed`.
  - Output baru: `dist/FreeShow-1.6.8-x64.exe` — `129.754.155` bytes (`123,7 MB`), SHA-256 `ac38e151b8920e05fac11d3846cb61ea4d2bd37947433787fcd7f44213597424`.
- **Verifikasi Isi Installer `.exe` Baru (diekstrak ulang dari `$PLUGINSDIR/app-64.7z`):**
  - `resources/bibles/Alkitab Terjemahan Baru (TB1).fsb` ada dan identik byte-per-byte (`BYTE_IDENTICAL=OK`, `5.571.491` bytes, SHA-256 `822577055cc9b20232aa520229540ccfe5d054885b66cafc5e803fa5b0f8d82b`, `id='tb1'`, 66 kitab, 1.189 pasal, 31.102 ayat).
  - `resources/app.asar`: `ASAR_FSB_COUNT=0`, berisi `bundledBibles.js`, `defaults.js` (TB1 + FAYH `YOUVERSION-2727` + KJV `de4e12af7f28f599-02`), `store.js` (memanggil `seedBundledBibles()`), dan `responsesMain.js` (`HAS_UPDATE_DATA_PATH_SEED=true`).
  - `resources/app.asar.unpacked`: 21 biner native (`PE_COUNT=21`, `ELF_COUNT=0`, `OTHER_COUNT=0`; 19 `PE32+` Windows x86-64 + 2 `PE32` Mono/.Net helper `aero-peek-helper.exe` dan `hid-input-helper.exe` yang cocok dengan rilis resmi v1.6.8).
- **Uji TB1 Asli Offline (`json-bible@1.2.0`):**
  - Pencarian ayat nama Indonesia lulus semua 9 kueri: `Yohanes 3:16`, `yohanes 3:16`, `Yoh 3:16`, `Kejadian 1:1`, `kej 1:1`, `Mazmur 23:1`, `Mzm 23:1`, `1 Korintus 13:4`, `Wahyu 22:21` (semua mengembalikan `hasText: true`; teks ayat tidak dicetak/disimpan di repo).
- **Riwayat Installer Lama (dari `7b88be65`, sudah digantikan oleh build `5df1e2b6`):**
  - Installer lama: `129.744.410` bytes, SHA-256 `e0a011b6316c4dafadfca688a14f8e5310b3a950b6b9c57aa5901d71094416cf` (belum memuat perbaikan `UPDATE_DATA_PATH`).
- **Uji Fungsi Terisolasi (`build/electron/data/bundledBibles.js`):**
  - `copied_on_first_run: true`, `preserves_existing_file: true`.
- **Validasi Ulang & Perbaikan Kode di `vps2` (`vps-dua`, Linux `aarch64`, 23 Des 2026):**
  - Verifikasi branch/tag cocok: `origin/main` = `9107f605f925970dae4e52cb71cf4c1b4ffb4765`, tag `v1.6.8` = `e0364b8d88a73e7ff74f75314dcd5ff6783f62eb`, commit TB1/FAYH = `7b88be65` (5 file), checkpoint `HANDOFF.md` = `b3fc779e`.
  - Tree & riwayat git (`git ls-tree -r` dan `git log --all --stat -- "*.fsb" "assets/bibles/*"`) bersih dari `.fsb`, `assets/bibles/`, dan `.xml`.
  - `npm ci --ignore-scripts`, `npm run test:unit`, `tsc --noEmit -p config/typescript/tsconfig.electron.json`, dan `npm run build:electron:dev` **lulus** (setelah perbaikan: `15 passed | 1 skipped (16)` file tes, `192 passed | 10 skipped (202)` tes).
  - Uji sintetis Node terhadap `build/electron/data/defaults.js`, `build/electron/data/bundledBibles.js`, dan `json-bible@1.2.0` (data dummy tanpa teks Alkitab asli): default `tb1`/`fayh`/`kjv` sesuai, salin dev & packaged `.fsb`/`.FSB` jalan, file non-`.fsb` diabaikan, file lama tidak ditimpa, folder sumber kosong aman, pemuatan lokal offline jalan, dan `bookSearch` nama kitab Indonesia (`Yohanes 3:16`, `yohanes 3:16`, `Yoh 3:16`, `Kejadian 1:1`, `kej 1:1`, `Mazmur 23:1`, `1 Korintus 13:4`, `1 kor 13:4`, `Wahyu 22:21`) lulus. Catatan: singkatan konsonan non-prefiks seperti `Mzm 23:1` mengembalikan `book: 0` (keterbatasan bawaan `json-bible`).
  - **Bug ditemukan & diperbaiki (commit lokal `7b55de81`, belum ter-push):** `Main.UPDATE_DATA_PATH` di `src/electron/IPC/responsesMain.ts` belum memanggil `seedBundledBibles()`, sehingga jika pengguna mengganti `Data location` saat setup awal (`Initialize.svelte`) atau di `Settings → Files`, TB1 tidak tersedia di `<newPath>/Bibles/` sampai aplikasi di-restart. Diperbaiki dengan memanggil `seedBundledBibles()` setelah `createStores(data.oldPath)` + ditambah unit test `src/electron/data/bundledBibles.test.ts` (4 tes lulus, Prettier lulus).
- **Catatan Klaim yang Belum Bisa Diverifikasi dari `vps2`:**
  - Status/isi installer lama di Google Drive privat tidak dapat diperiksa langsung dari `vps2` karena tidak ada `rclone`/`gdrive`/kredensial Google Drive di host ini.
- **Kendala di `vps2` saat handoff ini:**
  - **Unggah Google Drive:** `rclone`/`gdrive`/kredensial Google Drive tidak tersedia di `vps2`, sehingga installer baru `dist/FreeShow-1.6.8-x64.exe` (`ac38e151...`) **belum diunggah** ke folder privat `FreeShow` di Drive pemilik.
  - **Push GitHub:** `vps2` tidak punya kredensial GitHub HTTPS, tidak ada `gh` CLI, dan tidak ada SSH client key (`fatal: could not read Username for 'https://github.com': terminal prompts disabled`). Pembaruan `HANDOFF.md` pasca-rebuild ini masih lokal.
- **Distribusi Privat:**
  - Installer lama (dari `7b88be65`) tercatat di folder privat `FreeShow` di Google Drive pemilik (`Shared: false`, hanya owner). Installer baru (dari `5df1e2b6`) menunggu diunggah untuk menggantikan yang lama. Tautan langsung sengaja tidak ditulis di repo publik ini.

## 3. Yang SEDANG Dikerjakan & Keadaan Persis Saat Ini

- **Rebuild installer Windows x64 dari `5df1e2b6` sudah selesai dan terverifikasi penuh** di `/home/ubuntu/.gemini/antigravity-cli/scratch/FreeShow/dist/FreeShow-1.6.8-x64.exe`.
- Working tree bersih dari file `.fsb`/`.xml` Alkitab (`assets/bibles/Alkitab Terjemahan Baru (TB1).fsb` ter-gitignore).
- **Menunggu tindak lanjut pemilik/mesin terautentikasi:** unggah installer baru menggantikan yang lama di folder privat Drive, dan push pembaruan `HANDOFF.md`.
- Tahap 2 (uji GUI/runtime penuh di mesin Windows nyata) **masih menunggu pemilik** — belum dijalankan di PC Windows.
- Tahap 3 (BIMK dan NKJV) **menunggu** file XML sumber dari pemilik lewat jalur privat.

## 4. Langkah Berikutnya (Berurutan)

1. Ambil installer baru `/home/ubuntu/.gemini/antigravity-cli/scratch/FreeShow/dist/FreeShow-1.6.8-x64.exe` (`129.754.155` bytes, SHA-256 `ac38e151b8920e05fac11d3846cb61ea4d2bd37947433787fcd7f44213597424`) dan unggah menggantikan file lama di folder privat `FreeShow` di Google Drive pemilik (`Shared: false`).
2. Push pembaruan `HANDOFF.md` ke `origin/gbi-rock-tb1` dari mesin/sesi yang memiliki kredensial GitHub (setelah memastikan `git status` bersih dari `.fsb`/`.xml`).
3. Pemilik mengunduh `FreeShow-1.6.8-x64.exe` dari folder privat `FreeShow` di Google Drive ke **PC Windows uji** (bukan PC ibadah utama). *(Installer unsigned, jadi Windows SmartScreen wajar muncul: pilih More info → Run anyway.)*
4. Jalankan dan laporkan checklist uji Tahap 2 (lulus/gagal per butir):
   - [ ] Install & jalankan aplikasi; TB1, FAYH, dan KJV muncul di drawer Scriptures tanpa import manual.
   - [ ] Cari ayat TB1 dengan nama Indonesia (mis. "Yohanes 3:16", "Kejadian 1:1") dan tampilkan ke output.
   - [ ] Matikan internet: TB1 tetap jalan offline penuh.
   - [ ] Video background loop + audio berjalan lancar.
   - [ ] Restart aplikasi di tengah lagu tanpa internet: playlist dan TB1 tetap utuh.
   - [ ] Import playlist ProPresenter satu Minggu sungguhan; catat hal yang tidak terbawa (styling/media/macro).
5. Jika ada bug dari uji nyata, perbaiki di branch `gbi-rock-tb1` (kode saja) dan build ulang installer internal.
6. Jika pemilik mengirim XML **BIMK** dan/atau **NKJV** lewat jalur privat:
   - Periksa kelengkapan (66 kitab, pasal, ayat, tidak ada nomor bolong/kosong).
   - Rapikan nama kitab (BIMK: Bahasa Indonesia; NKJV: Bahasa Inggris).
   - Konversi ke `.fsb` dengan id `bimk`/`nkjv` dan simpan hanya di `assets/bibles/` (ter-gitignore).
   - Tambahkan entri default di `src/electron/data/defaults.ts` meniru pola TB1 (FAYH tetap via API YouVersion).
   - Commit dan push **kodenya saja** ke `gbi-rock-tb1`, lalu build ulang + verifikasi + unggah installer internal ke Drive privat.

## 5. Keputusan Teknis & Alasannya

- **Menggunakan `electron-builder.local.yaml` (`azureSignOptions: null`, `--publish never`):** menghindari kebutuhan sertifikat Azure code signing dan mencegah publikasi ke GitHub Release.
- **Memakai `--allow-git=all` + rewrite SSH->HTTPS saat `npm ci`:** npm 12 memblokir git deps secara default (`EALLOWGIT`) dan lingkungan tidak memakai SSH key untuk `svelte-inspector`.
- **Menyalin 12 modul native `win32-x64` dari rilis resmi `ChurchApps/FreeShow v1.6.8` (commit induk `e0364b8d`):** `postinstall` di Linux gagal mengompilasi `grandiose` (`ndi/lib/lnx-x64` tidak ada) dan cross-build dari Linux berisiko menyertakan ELF `.node` Linux. Memakai biner `win32-x64` resmi v1.6.8 menghasilkan 21 biner `PE32+` Windows x86-64 yang cocok 100% dengan Electron `45.6.1`.
- **Memasang `wine` untuk tahap NSIS di Linux:** `electron-builder` membutuhkan `wine` untuk menyelesaikan packaging NSIS di host Linux.
- **Tidak menulis URL Drive atau alamat email di `HANDOFF.md`:** repo fork `VOSFAMILY/FreeShow` bersifat publik sehingga tautan/identitas privat tidak boleh dicantumkan.

## 6. Kendala & Aturan Keras (Tidak Boleh Dilanggar)

- **Hak cipta Alkitab:** TB1 & BIMK © Lembaga Alkitab Indonesia; NKJV © Thomas Nelson; FAYH © Biblica/Kalam Hidup. Teks Alkitab (`.fsb`, `.xml`, atau bentuk lain) **dilarang keras** masuk GitHub (commit, branch, Release, artifact Actions, gist, issue/PR). Jangan pernah memakai `git add -f`.
- **Build jangan memakai GitHub Actions** karena artifact akan berisi teks TB1.
- **Installer hanya untuk internal GBI ROCK Malang:** jangan unggah ke GitHub Release atau tautan publik.
- **Jangan mengubah branch `main`**, jangan force-push, jangan membuka PR ke upstream `ChurchApps/FreeShow`.
- **Jangan mengunduh teks BIMK/NKJV/TB2 dari internet** dan jangan memasang aplikasi di PC ibadah utama tanpa perintah eksplisit pemilik.
- **Jangan mengganti basis versi dari v1.6.8** tanpa perintah pemilik.
- **Pelaporan jujur:** bedakan jelas antara "terverifikasi" dan "belum diuji di mesin nyata".
