# HANDOFF — FreeShow Fork GBI ROCK Malang (`gbi-rock-tb1`)

Tanggal handoff: 23 Desember 2026 (diperbarui pasca-verifikasi & perbaikan di `vps2` / `vps-dua`).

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
- **Build Produksi & Installer Windows NSIS:**
  - `npm run build` lulus (exit code 0: frontend Vite, 4 server, Electron TypeScript).
  - Cross-build NSIS x64 dengan `electron-builder --win --x64 --config config/building/electron-builder.local.yaml --publish never -c.npmRebuild=false` (unsigned) lulus (exit code 0).
  - Output: `dist/FreeShow-1.6.8-x64.exe` — `129.744.410` bytes (`123,7 MB`), SHA-256 `e0a011b6316c4dafadfca688a14f8e5310b3a950b6b9c57aa5901d71094416cf`.
- **Verifikasi Isi Installer `.exe` (diekstrak ulang dari `$PLUGINSDIR/app-64.7z`):**
  - `resources/bibles/Alkitab Terjemahan Baru (TB1).fsb` ada dan identik byte-per-byte (`BYTE_IDENTICAL=OK`, SHA-256 sama).
  - `resources/app.asar`: `0` file `.fsb`, berisi `bundledBibles.js`, `defaults.js` (TB1 + FAYH + KJV), dan `store.js` (memanggil `seedBundledBibles()`).
  - `resources/app.asar.unpacked`: 21 biner native (`.node`, `.dll`, `.exe`) semuanya terverifikasi `PE32+` Windows x86-64 (`ALL_BINARIES_PE_WINDOWS=OK`, 0 ELF Linux).
- **Uji Fungsi Terisolasi (`build/electron/data/bundledBibles.js`):**
  - `copied_on_first_run: true`, `preserves_existing_file: true`.
- **Validasi Ulang & Perbaikan Kode di `vps2` (`vps-dua`, Linux `aarch64`, 23 Des 2026):**
  - Verifikasi branch/tag cocok: `origin/main` = `9107f605f925970dae4e52cb71cf4c1b4ffb4765`, tag `v1.6.8` = `e0364b8d88a73e7ff74f75314dcd5ff6783f62eb`, commit TB1/FAYH = `7b88be65` (5 file), checkpoint `HANDOFF.md` = `b3fc779e`.
  - Tree & riwayat git (`git ls-tree -r` dan `git log --all --stat -- "*.fsb" "assets/bibles/*"`) bersih dari `.fsb`, `assets/bibles/`, dan `.xml`.
  - `npm ci --ignore-scripts`, `npm run test:unit`, `tsc --noEmit -p config/typescript/tsconfig.electron.json`, dan `npm run build:electron:dev` **lulus** (setelah perbaikan: `15 passed | 1 skipped (16)` file tes, `192 passed | 10 skipped (202)` tes).
  - Uji sintetis Node terhadap `build/electron/data/defaults.js`, `build/electron/data/bundledBibles.js`, dan `json-bible@1.2.0` (data dummy tanpa teks Alkitab asli): default `tb1`/`fayh`/`kjv` sesuai, salin dev & packaged `.fsb`/`.FSB` jalan, file non-`.fsb` diabaikan, file lama tidak ditimpa, folder sumber kosong aman, pemuatan lokal offline jalan, dan `bookSearch` nama kitab Indonesia (`Yohanes 3:16`, `yohanes 3:16`, `Yoh 3:16`, `Kejadian 1:1`, `kej 1:1`, `Mazmur 23:1`, `1 Korintus 13:4`, `1 kor 13:4`, `Wahyu 22:21`) lulus. Catatan: singkatan konsonan non-prefiks seperti `Mzm 23:1` mengembalikan `book: 0` (keterbatasan bawaan `json-bible`).
  - **Bug ditemukan & diperbaiki (commit lokal `7b55de81`, belum ter-push):** `Main.UPDATE_DATA_PATH` di `src/electron/IPC/responsesMain.ts` belum memanggil `seedBundledBibles()`, sehingga jika pengguna mengganti `Data location` saat setup awal (`Initialize.svelte`) atau di `Settings → Files`, TB1 tidak tersedia di `<newPath>/Bibles/` sampai aplikasi di-restart. Diperbaiki dengan memanggil `seedBundledBibles()` setelah `createStores(data.oldPath)` + ditambah unit test `src/electron/data/bundledBibles.test.ts` (4 tes lulus, Prettier lulus).
- **Catatan Klaim yang TIDAK Bisa Diverifikasi dari `vps2`:**
  - `assets/bibles/Alkitab Terjemahan Baru (TB1).fsb`, `dist/FreeShow-1.6.8-x64.exe`, `wine`, `7z`, `rclone`/`gdrive`, dan biner native `win32-x64` tidak ada di `vps2` (`aarch64`). Jadi isi `.exe`, hash installer/TB1, dan unggahan Google Drive privat belum dapat diverifikasi ulang dari host ini.
- **Kendala Push GitHub di `vps2`:**
  - Push ke `origin/gbi-rock-tb1` tertahan karena `vps2` tidak punya kredensial GitHub HTTPS, tidak ada `gh` CLI, dan tidak ada SSH client key (`fatal: could not read Username for 'https://github.com': terminal prompts disabled`). Commit `7b55de81` dan pembaruan `HANDOFF.md` saat ini hanya tersimpan lokal di `/home/ubuntu/.gemini/antigravity-cli/scratch/FreeShow`.
- **Distribusi Privat:**
  - `FreeShow-1.6.8-x64.exe` sudah diunggah ke folder privat `FreeShow` di Google Drive pemilik (`Shared: false`, hanya owner). Tautan langsung sengaja tidak ditulis di repo publik ini.

## 3. Yang SEDANG Dikerjakan & Keadaan Persis Saat Ini

- Tahap 1 (fork, patch kode awal `7b88be65`, build installer Windows internal dari `7b88be65`, verifikasi isi `.exe`, unggah privat ke Drive) tercatat selesai di handoff sebelumnya; **belum bisa diverifikasi ulang dari `vps2`**.
- **Pembaruan lokal di `vps2` (belum ter-push):** commit `7b55de81` memperbaiki bug `UPDATE_DATA_PATH` + menambah unit test `src/electron/data/bundledBibles.test.ts`. Installer `FreeShow-1.6.8-x64.exe` yang sudah di Drive (dari `7b88be65`) **belum memuat perbaikan `7b55de81`**.
- Working tree bersih dari file `.fsb`/`.xml` Alkitab; `assets/` tidak ada di `vps2`.
- Tahap 2 (uji GUI/runtime penuh di mesin Windows nyata & uji Electron headless) **belum dijalankan** (`vps2` adalah Linux `aarch64` tanpa `Xvfb`, tanpa biner Electron `linux-arm64`, tanpa `TB1.fsb`, dan tanpa PC Windows nyata).
- Tahap 3 (BIMK dan NKJV) **menunggu** file XML sumber dari pemilik lewat jalur privat.

## 4. Langkah Berikutnya (Berurutan)

1. Sediakan kredensial push GitHub (atau pindahkan commit `7b55de81` dan pembaruan `HANDOFF.md` ke mesin build yang sudah terautentikasi), lalu push `gbi-rock-tb1` (setelah memastikan `git status` bersih dari `.fsb`/`.xml`).
2. Di mesin build x64 yang memiliki `assets/bibles/Alkitab Terjemahan Baru (TB1).fsb` (minta ke pemilik lewat jalur privat bila tidak tersedia), `wine`, `rclone`/`gdrive`, dan biner native `win32-x64`:
   - Build ulang installer Windows internal `FreeShow-1.6.8-x64.exe` agar memuat perbaikan `7b55de81`.
   - Verifikasi ulang `resources/bibles/Alkitab Terjemahan Baru (TB1).fsb`, `app.asar` (0 `.fsb`), dan biner `PE32+` Windows x86-64.
   - Unggah ulang ke folder privat `FreeShow` di Google Drive pemilik (`Shared: false`).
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
