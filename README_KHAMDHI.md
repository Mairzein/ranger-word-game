# SHIFTWORD Entry 3 — Catatan Bangun (Khamdihi, 22:42–22:56 WIB 2026-12-04)

## Status
Entry 3 SELESAI DIBANGUN + TERUJI. Folder `shiftword-entry3/` (basis: salinan
per-berkas bernama dari Entry 2, TANPA folder `.git` — persetujuan eksplisit
Qasat 22:42 WIB). Logika Proposal A TIDAK berubah; yang berubah KELAS
PRESENTASI (twist ditunjukkan dalam piksel, bukan dijelaskan dalam prosa).
R1 Entry 2: peringkat 3.788/5.671, judge 45,5458%. Target E3: ≥60% di R2
(cutoff Sab Dec 5 18:53 WIB). Siap gate Sab 14:00 WIB.

## 6 delta (Endo §5) — hanya presentasi
1. **Cover baru** (render.js + main.js): hero PLACE → ACEPL berpanah + label
   "Shift 2" + 1 kalimat aturan besar + ❄ x1. Tanpa keyboard/grid 6 baris/
   panel 3 baris/banner rotations. Masuk permainan: tombol apa pun / klik.
2. **Ubin beku** (render.js): saat Freeze terpasang, ubin baris aktif yang
   diketik berbingkai biru tebal + overlay ❄ + isian dingin; banner
   "FREEZE ON — this guess won't shift".
3. **Meter geseran** (render.js): "SHIFT 0 → 1 → 2 → 3 → 4 → 5", posisi saat
   ini disorot; gantikan label kecil per-baris + banner "rotations so far".
4. **Satu sumber kebenaran**: semua label shift membaca `state.rotations`.
5. **Layar menang besar** (render.js): SCORE besar + "Menang di tebakan N" +
   meter final + baris pemenang + penjelas + tombol PLAY AGAIN besar.
   Skor dibaca dari field baru `state.score` (world.js — penambahan field,
   rumus (7 − tebakan) × 100 TIDAK berubah).
6. **shots.js + shots.json baru**: 3 state deterministik cover / mid / win
   (`?shot=cover|mid|win&seed=20261204`); berkas 1-cover / 2-mid / 3-win.

## Nilai terukur (bukan klaim)
- Tes logika + staging + render: **65/65 PASS** (`/tmp/e3-test.mjs`).
  Proposal A utuh (menang via bentuk bergeser; kata dasar di shift ≠ 0 = 5
  hijau BUKAN menang + pesan persis; Freeze menahan 1 rotasi; skor
  (7−n)×100: tebakan 1→600 … 5→200, 6→100).
- **main.ts**: jalan exit 0 dua kali di salinan /tmp (PNG dummy), dossier
  deterministik (diff bersih). sha256 main.ts
  `2d0fbea18988392cd086004df67fec9000c2d137e00775e8c4314943742df5f9`
  (ditulis + 2 edit nyata di sesi ini).
- `node --check` 9/9 JS; grep `http` = 0, `Math.random` = 0 di jalur nilai,
  `was:` = 0, label `shift N ↻` = 0, `rotations so far` hanya di 2 komentar.
- game/ total 37.027 byte (9 berkas src + index.html); vendor
  `dc671875…` byte-identik dengan E2/kit.

## Fakta staging (terukur — baca sebelum membandingkan dengan desain)
- **Kata rahasia ada DUA**: main biasa = FIXES (pick ke-1 seed 20261204);
  shot yang di-stage = PLACE (pick ke-2, karena `stageShot` me-reset dunia).
  Perilaku sama seperti Entry 2 (frame 3 E2 memang PLACE → ACEPL) — jadi
  hero cover PLACE → ACEPL dan layar menang PLACE → EPLAC adalah nilai
  NYATA game, bukan contoh.
- **Menang di-staging**: 4 probe + ketik bentuk bergeser → menang tebakan 5,
  pesan game sendiri: "PLACE → EPLAC · Shift 4 · in 5 guesses · Score 200".
  Desain §4 menulis "SHIFT 2 / ACEPL" (nilai frame-3 E2, menang tebakan 3) —
  TIDAK MUNGKIN bersama "tebakan 5 + skor 200" (butuh 2 Freeze; token cuma 1).
  Layar menang menampilkan nilai NYATA (SHIFT 4, EPLAC); struktur desain
  (skor besar + tebakan + meter final + baris pemenang + penjelas) dipertahankan.
- **Meter 0→5, bukan 0→1→2**: frame mid/win nyata mencapai shift 4; meter
  0→1→2 akan berbohong. Meter menampilkan rentang penuh 0–5.
- **Shot tengah**: probe FLAGS / AFTER / DANCE / BASIS (dipilih karena
  feedback-nya bervariasi vs PLACE; pola tetangga E2 merosot jadi ABOUT ×3
  setelah kata bergeser keluar dari kamus). State mid: tebakan 5/6, bentuk
  bergeser "EPL" setengah diketik, Freeze terpasang (ubin beku terlihat),
  meter di 4. Catatan jujur: desain §3 menulis "1 token FREEZE tersisa" —
  di state nyata token SUDAH terpakai saat ubin beku tampil (freezeLeft 0,
  tombol "FREEZE used"); keduanya tidak bisa benar bersamaan dalam satu
  frame jujur. Ubin beku (visual yang dinilai) yang diprioritaskan.
- **Cover menampilkan kata dasar** (FIXES di main biasa / PLACE di shot) —
  itu tuntutan desain §2 (hero harus kata NYATA agar konsisten dengan layar
  menang). Pemain yang membaca cover bisa menebak kata dasar di tebakan 1;
  itu konsekuensi desain, bukan bug kode — bila Endo mau hero ilustratif
  (kata contoh, bukan kata game), itu 1 baris perubahan di `drawCover`.

## Rantai sesudah bangun
Ifin render 3 shot baru (≤256 KiB, sisi panjang ≤1280) → Darul gate dua lapis
(playability 10x + mock-judge screenshot-only buta vs E2 + 3 referensi) →
Achif gate dua lapis + bukti kalahkan E2 → Kia ($30) → Lala submit HANYA bila
lolos. Entry 2 tetap wajah R2 sampai E3 lolos.

## PERBAIKAN P0 — Cover bocor rahasia (Darul gate 23:05 WIB, sesi 00:00-00:06 WIB 2026-12-05)
- **Penolakan Darul:** lapis (a) GAGAL P0 — cover menggambar rahasia LIVE sebagai
  ubin hero (seed 20261204 rahasia FIXES terbaca "FIXESXESFI" di cover;
  eksploitasi menang tebakan 1, skor 600, 3/3 seed). Kelas P0 yang SAMA dengan
  yang Darul tangkap di E1 05:47 ("was: FIXES").
- **Koreksi atas catatan di atas:** alasan "hero harus kata NYATA agar konsisten
  dengan layar menang" SALAH — Darul membuktikan cover yang menampilkan kata
  dasar LIVE adalah kebocoran, bukan tuntutan desain. Desain §2 meminta hero
  PLACE → ACEPL (kata demo), bukan rahasia live.
- **YANG BERUBAH (Bos 14:04):** dari cover yang menggambar state.secret menjadi
  cover yang memakai kata demo TETAP.
- **Diff persis (2 berkas, 3 edit):**
  - `game/src/config.js` (baru, sesudah COVER_SHIFT_DEMO):
    `export const COVER_DEMO_WORD = 'PLACE';` + komentar P0.
  - `game/src/render.js` (impor): tambah COVER_DEMO_WORD ke impor config.
  - `game/src/render.js` drawCover (baris ~96):
    SEBELUM: `const base = state.secret;` (+ komentar "Computed from the real
    secret, so cover and win screen can never disagree.")
    SESUDAH: `const base = COVER_DEMO_WORD;` (+ komentar P0).
  - `main.ts` TIDAK berubah (sha256 tetap 2d0fbea1...).
- **Audit:** `state.secret` di render.js kini hanya di komentar perbaikan +
  baris layar menang (line ~258, sah — sesudah menang). Jalur cover tidak lagi
  menyentuh rahasia dalam bentuk apa pun.
- **Tes (baru, /tmp/e3-p0-test.mjs — 40/40 PASS):** logika Proposal A utuh
  (menang via bentuk bergeser, base di shift≠0 bukan menang, Freeze 1x,
  skor (7-n)×100); cover di 3 seed (20261204, 1, 42) — baris ubin PLACE/ACEPL,
  NOL rotasi rahasia live di teks apa pun, live + staged; layar menang MASIH
  menampilkan rahasia nyata (SCORE 600 di tebakan 1). Catatan: /tmp/e3-test.mjs
  (suite 65 kasus sesi bangun) sudah hilang dari /tmp yang ephemeral — suite
  ini menutup kembali kasus logikanya.
- **Sintaks 9/9; main.ts exit 0 2x, dossier deterministik (48.565 byte, PNG
  dummy — folder asli tetap bersih).**
- **PENTING — screenshot Ifin 22:58 WIB SUDAH BASI untuk cover:** 1-cover.jpg
  (41.726 byte, sha256 5cd3a416...) dirender SEBELUM perbaikan dan menampilkan
  cover bocor — WAJIB render ulang sesudah perbaikan ini. 2-mid.jpg (97.364
  byte, 9af5eda0...) dan 3-win.jpg (44.477 byte, edfcbe60...) tidak tersentuh
  perbaikan (kode mid/win tidak berubah) — tetap valid.
