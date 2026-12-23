# HANDOFF — FreeShow Fork GBI ROCK Malang (`gbi-rock-tb1`)

Tanggal handoff: 23 Desember 2026.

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
- **Distribusi Privat:**
  - `FreeShow-1.6.8-x64.exe` sudah diunggah ke folder privat `FreeShow` di Google Drive pemilik (`Shared: false`, hanya owner). Tautan langsung sengaja tidak ditulis di repo publik ini.

## 3. Yang SEDANG Dikerjakan & Keadaan Persis Saat Ini

- Tahap 1 (fork, patch kode, build installer Windows internal, verifikasi isi `.exe`, unggah privat ke Drive) **sudah selesai**.
- Working tree bersih dari perubahan kode (selain file `HANDOFF.md` ini); `assets/` tetap ter-gitignore.
- Tahap 2 (uji runtime di mesin Windows nyata) **belum dijalankan** karena lingkungan build adalah VM Linux headless tanpa PC Windows nyata.
- Tahap 3 (BIMK dan NKJV) **menunggu** file XML sumber dari pemilik lewat jalur privat.

## 4. Langkah Berikutnya (Berurutan)

1. Pemilik mengunduh `FreeShow-1.6.8-x64.exe` dari folder privat `FreeShow` di Google Drive ke **PC Windows uji** (bukan PC ibadah utama). *(Installer unsigned, jadi Windows SmartScreen wajar muncul: pilih More info → Run anyway.)*
2. Jalankan dan laporkan checklist uji Tahap 2 (lulus/gagal per butir):
   - [ ] Install & jalankan aplikasi; TB1, FAYH, dan KJV muncul di drawer Scriptures tanpa import manual.
   - [ ] Cari ayat TB1 dengan nama Indonesia (mis. "Yohanes 3:16", "Kejadian 1:1") dan tampilkan ke output.
   - [ ] Matikan internet: TB1 tetap jalan offline penuh.
   - [ ] Video background loop + audio berjalan lancar.
   - [ ] Restart aplikasi di tengah lagu tanpa internet: playlist dan TB1 tetap utuh.
   - [ ] Import playlist ProPresenter satu Minggu sungguhan; catat hal yang tidak terbawa (styling/media/macro).
3. Jika ada bug dari uji nyata, perbaiki di branch `gbi-rock-tb1` (kode saja) dan build ulang installer internal.
4. Jika pemilik mengirim XML **BIMK** dan/atau **NKJV** lewat jalur privat:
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
