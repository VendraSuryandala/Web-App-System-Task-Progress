# IT Support Daily Checklist & Task Progress App

Aplikasi web interaktif untuk **Daily Checklist & Task Progress IT Support** yang terintegrasi dengan Google Sheets (`Records`).

## Fitur & Integrasi Google Sheets:
1. **Daily Routine Checklist**:
   - Pengecekan rutin harian (Server, Backup, Internet, Ruijie Cloud, Printer).
   - Tersimpan otomatis di browser (`localStorage`).

2. **Task Records & Real-Time Google Sheets Sync**:
   - Form input & edit lengkap sesuai kolom Google Sheets.
   - **Tata letak form rapi & konsisten**: modal dibagi 3 bagian — *Detail Task*, *Jadwal & Periode*, *Status & Progres* — memakai grid 2 kolom dengan label dan kotak isian bergaya seragam (di HP otomatis jadi 1 kolom). Isi form bisa di-scroll, sedangkan judul di atas dan tombol **Batal / Tambah Task** selalu menempel di **paling bawah** kartu sehingga tidak pernah tumpah atau melayang di luar.
   - **Tabel data menampilkan SEMUA kolom** (Task ID → Date Issue, Target Date, Site, Device, Category, Technical Category, Description, Action Plan, Action Taken, PIC, Status, Critical, Solved Date, Day Progress, Month, Year, Remarks, Data Quality, Aksi). Jika layar tidak cukup, **geser tabel ke kanan** untuk melihat detail lainnya: kolom *Task ID* tetap menempel di kiri dan kolom *Aksi* (Edit/Hapus) tetap menempel di kanan.
   - Teks panjang (Description, Action Plan, Action Taken, Remarks) dipotong dengan `…` — arahkan kursor ke sel untuk melihat isi lengkap (tooltip), atau klik **Edit**.
   - Di layar HP, data tampil sebagai kartu yang sudah memuat detail tambahan (Target/Solved Date, Technical Category, Day Progress, Month/Year, Critical, Action Plan, Action Taken, Remarks).
   - **Empty state**: bila belum ada data atau pencarian/filter tidak menemukan hasil, tabel menampilkan pesan *"Belum ada task"* / *"Tidak ada task yang cocok…"* (bukan tabel kosong).
   - Badge **STATUS** selalu berwarna konsisten (hijau = DONE, kuning = status lain) di tabel desktop maupun kartu mobile; tombol ikon Edit/Hapus punya `title` + `aria-label`.
   - **Pembedaan warna per kolom (revisi visual)**: setiap header kolom punya garis warna di atasnya + warna teks sendiri (Task ID = indigo, tanggal = sky, Site = teal, Device = cyan, Category = ungu, Technical Category = violet, Action Plan = emerald, Action Taken = lime, PIC = fuchsia, Status = emerald, Critical = rose, Day Progress = amber, Month/Year = blue). Baris memakai **zebra** (`odd/even`) dengan hover biru lembut, dan kolom *Task ID* menampilkan **titik warna kategori** supaya jenis task langsung terbaca.
   - **Badge berwarna**: *Site* (OMMA = teal, HO = amber, The Raz = violet), *Category* (FIXING = ungu muda, MAINTENANCE = amber, TRAINING = oranye, PROJECT = blue, DESIGN = fuchsia, DAILY CASE = teal), *Technical Category* (HARDWARE.* = indigo, SOFTWARE.* = purple, SERVICES.* = cyan), *Day Progress* = chip amber, *Month* = chip biru, *Data Quality* = chip netral. Legend kategori ditampilkan di atas tabel (layar lebar). Di kartu HP, border kiri kartu ikut warna kategori.
   - **Warna input kategori di form**: select *Category* berubah warna (background/teks/border) mengikuti nilai yang dipilih, select *Technical Category* berwarna sesuai prefix (HARDWARE/SOFTWARE/SERVICES), select *Device* bertema cyan — plus chip pratampil di sebelah label agar warna langsung terlihat sebelum disimpan. Warna diambil dari satu sumber data (`CATEGORY_COLORS`/`TECH_COLORS`/`SITE_COLORS` di `p4_a.js`) sehingga badge tabel & warna input selalu sama.
   - **Daftar Device** di form sudah ditambah **Printer** (`Infrastructure, PC, Laptop, Tab, Access Point, Router, Switch, Monitor, Printer, Kabel, UPS, Xero, Server Room, Email, IOT, CCTV, Phone, Website, Server, Payment Gateway`), masing-masing dengan ikon Font Awesome sendiri (`deviceIcon()`).
   - **Google Sheets Cloud Sync**: Aplikasi terhubung langsung ke Google Sheets via **Google Apps Script Web App** — membaca (`doGet`), menyimpan/mengedit (`save`), dan menghapus (`delete`). Perubahan masuk **antrean** (`it_sync_queue`) sehingga aman saat offline dan dikirim ulang otomatis. URL Web App diatur di **modal Settings**, yang **tidak lagi punya ikon Gear di header** — buka dengan shortcut **`Ctrl + Alt + S`** (atau `showSettings = true` dari console browser, atau ubah `x-on:keydown...` di `p1.js` bila ingin menampilkan tombolnya kembali).
   - **Export CSV**: fungsi `exportCSV()` sudah ada di dalam app, tetapi **tombolnya belum dipasang** di UI (menyusul bila diperlukan).

---

## 🔢 Perilaku TASK ID & Month/Year (revisi)

- **TASK ID unik otomatis** (`IT-IR-001`, `IT-IR-002`, …):
  - Nomor diambil dari **ID terbesar** yang sudah ada + 1, bukan dari jumlah baris tabel.
  - Nomor baru **dipesan hanya saat task benar-benar disimpan**. Buka-tutup/batal modal tidak menaikkan nomor, jadi ID berikutnya tetap sama sampai ada task yang tersimpan.
  - Nomor yang sudah tersimpan lalu task-nya dihapus **tidak dipakai ulang** selama sesi berjalan (`localStorage` key `it_task_counter` sebagai *high-water mark*).
  - **Counter diselaraskan otomatis tiap halaman dimuat** (`resyncTaskCounter()`): bila counter sempat "kebablasan" (mis. karena bug lama / percobaan input yang dibatalkan), nilainya diturunkan ke nomor terbesar yang benar-benar ada di data. Contoh: data terakhir `IT-IR-002` → ID berikutnya kembali **`IT-IR-003`**.
  - Ada pengaman ganda saat menyimpan: bila ID ternyata bentrok (mis. dua tab dibuka bersamaan), ID di-generate ulang otomatis.
- **MONTH & YEAR berupa dropdown**:
  - `MONTH` berisi 12 nama bulan (format English, sama dengan kolom Sheet).
  - `YEAR` dihitung **realtime** dari tahun berjalan (default: tahun ini −5 s/d +2), dan tetap memuat tahun data lama supaya saat Edit tidak kosong.
  - Terisi otomatis dari **Date Issue**; kalau dropdown Month/Year diubah, Date Issue ikut disesuaikan (tanggal di-clamp, mis. 31 Jan → February menjadi 28/29).
  - `DAY PROGRESS` ikut dihitung ulang setiap kali tanggal/bulan/tahun berubah.

---

## 📅 Format tanggal (revisi: tidak lagi bergeser)

- **Akar masalah "tanggal masih bulan-tanggal-tahun" (revisi terbaru)**: aplikasi dulu mengirim tanggal ke Sheets sebagai teks **`DD-MM-YYYY`** (mis. `01-12-2026` = 1 Des 2026). Google Sheets dengan locale **US/English** membaca teks itu sebagai **12 Januari 2026** — hari & bulan tertukar tepat saat disimpan. Aplikasi lalu menampilkan `12/01/2026`, yang **formatnya sudah `DD/MM/YYYY`** tetapi isinya jadi Januari, sehingga terlihat seperti `MM/DD/YYYY`. Sekarang tanggal **selalu dikirim sebagai `YYYY-MM-DD` (ISO)** — tidak mungkin tertukar karena tahun di depan — dan skrip di bawah mengubahnya menjadi **tanggal asli** (`Date`) di Sheets.
- **Nilai tanggal dari Sheets tidak lagi bergeser timezone**: sel tanggal dibaca Sheets sebagai tengah malam waktu spreadsheet, sehingga di JSON bisa muncul sebagai `2026-01-11T16:00:00.000Z` (jam 16-17 UTC *hari sebelumnya*). `parseDate()` menempelkan nilai seperti itu ke **tengah malam terdekat**, jadi tanggal tidak pernah mundur 1 hari meski zona waktu browser berbeda. Skrip terbaru juga sudah mengirim tanggal sebagai teks `yyyy-MM-dd`.
- Semua konversi memakai satu helper **`parseDate()`** yang mengenali `YYYY-MM-DD`, ISO + jam/timezone, `DD-MM-YYYY`, `DD/MM/YYYY`, dan `Date` object.
- **Tampilan tanggal selalu `DD/MM/YYYY`** (contoh `01/12/2026` = **1 Desember 2026**) — di tabel desktop, kartu mobile, pratinjau form, dan file hasil **Export CSV**. Tidak pernah memakai `MM/DD/YYYY` dan tidak memotong tahun jadi 2 digit (`01/12/26` sudah tidak dipakai). **Arahkan kursor ke sel tanggal** untuk melihat versi tanpa ambiguitas (`1 Des 2026`).
- **Kotak isian tanggal di form juga `DD/MM/YYYY`**: sekarang berupa input teks dengan garis miring otomatis (ketik `30122026` → `30/12/2026`) dan validasi tanggal asli (`31/02/2026` ditolak). Di sebelahnya ada tombol kalender kecil yang membuka pemilih tanggal bawaan browser bila lebih suka klik. Ini yang menghilangkan tampilan `mm/dd/yyyy` yang dulu muncul karena kotak tanggal mengikuti bahasa Windows/browser.
- Di bawah tiap kolom tanggal ada konfirmasi **"Terbaca: 1 Des 2026"** supaya tidak salah tafsir. Yang dikirim ke Sheets `YYYY-MM-DD`; yang tampil di tabel, kartu mobile, form, dan CSV tetap `DD/MM/YYYY`.
- **⚠️ Data lama yang sudah tertukar perlu dibetulkan sekali**: baris yang disimpan sebelum revisi ini (mis. `12/01/2026` padahal maksudnya 1 Desember) tidak bisa diperbaiki otomatis karena tanggal aslinya sudah hilang. Buka task tersebut lewat **Edit**, isi ulang tanggal dengan benar (contoh `01/12/2026`), lalu **Simpan** — setelah itu tersimpan sebagai 1 Desember.

---

## 🛠️ Cara Setup Real-Time Sync ke Google Sheets Anda:

1. **Buka Google Sheets** Anda (tab `Records`).
2. Di menu atas, klik **Extensions** (Ekstensi) > **Apps Script**.
3. Hapus isi editor, lalu paste kode berikut (sudah lengkap: **baca data (`doGet`)**, **simpan/edit (`save`)**, dan **hapus (`delete`)**):
   ```javascript
   var SHEET_NAME = 'Records';

   // Kolom tanggal. Wajib diperlakukan khusus: kalau Sheets menerima teks
   // "01-12-2026" (locale US), nilainya dibaca 12 Januari (bukan 1 Desember).
   var DATE_COLUMNS = ['DATE ISSUE', 'TARGET DATE', 'SOLVED DATE'];
   var TZ = Session.getScriptTimeZone();

   function json(obj) {
     return ContentService.createTextOutput(JSON.stringify(obj))
       .setMimeType(ContentService.MimeType.JSON);
   }

   // Ubah teks tanggal apa pun menjadi Date yang tanggalnya tetap sama
   // ("2026-12-01", ISO + jam, "01-12-2026", atau "01/12/2026").
   function toDate(value) {
     if (value instanceof Date) return isNaN(value.getTime()) ? '' : value;
     var s = String(value === undefined || value === null ? '' : value).trim();
     if (!s) return '';
     var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); // ISO (tahun-bulan-tanggal)
     if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
     m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/); // DD-MM-YYYY / DD/MM/YYYY
     if (m) {
       var y = Number(m[3]);
       if (y < 100) y += 2000;
       return new Date(y, Number(m[2]) - 1, Number(m[1]), 12, 0, 0);
     }
     var d = new Date(s);
     return isNaN(d.getTime()) ? '' : d;
   }

   // Baca semua record -> dipakai aplikasi saat halaman dibuka
   function doGet(e) {
     var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
     var values = sheet.getDataRange().getValues();
     var headers = values.shift();
     var rows = values.map(function (row) {
       var obj = {};
       headers.forEach(function (h, i) {
         var v = row[i];
         // Tanggal dikirim sebagai teks "yyyy-MM-dd" (tanpa jam) supaya aplikasi
         // tidak perlu menebak zona waktu dan tanggalnya tidak bergeser 1 hari.
         if (DATE_COLUMNS.indexOf(h) > -1 && v instanceof Date && !isNaN(v.getTime())) {
           v = Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
         }
         obj[h] = v;
       });
       return obj;
     });
     return json(rows);
   }

   // Aplikasi mengirim form-urlencoded: payload=<JSON>
   function getPayload(e) {
     if (e && e.parameter && e.parameter.payload) return JSON.parse(e.parameter.payload);
     if (e && e.postData && e.postData.contents) return JSON.parse(e.postData.contents);
     return {};
   }

   function doPost(e) {
     var lock = LockService.getScriptLock();
     lock.waitLock(30000);
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
       var data = getPayload(e);
       var values = sheet.getDataRange().getValues();
       var headers = values[0];
       var idCol = headers.indexOf('TASK ID');

       if (data.action === 'save' && data.record) {
         var rowIndex = -1;
         for (var i = 1; i < values.length; i++) {
           if (String(values[i][idCol]).trim() === String(data.record['TASK ID']).trim()) {
             rowIndex = i + 1;
             break;
           }
         }
         var rowData = headers.map(function (h) {
           var v = data.record[h];
           if (v === undefined || v === null) v = '';
           // Tanggal diubah menjadi Date asli, bukan teks: teks bisa ditafsirkan
           // Sheets sebagai MM-DD-YYYY sehingga hari/bulan tertukar.
           if (DATE_COLUMNS.indexOf(h) > -1) return toDate(v);
           return v;
         });
         if (rowIndex > -1) {
           sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
         } else {
           sheet.appendRow(rowData);
         }
         // Kolom tanggal ditampilkan dd/MM/yyyy di Spreadsheet
         var targetRow = rowIndex > -1 ? rowIndex : sheet.getLastRow();
         DATE_COLUMNS.forEach(function (h) {
           var col = headers.indexOf(h);
           if (col > -1) sheet.getRange(targetRow, col + 1).setNumberFormat('dd/MM/yyyy');
         });
         return json({ status: 'success', action: 'save', taskId: data.record['TASK ID'] });
       }

       if (data.action === 'delete' && data.taskId) {
         for (var r = values.length - 1; r >= 1; r--) {
           if (String(values[r][idCol]).trim() === String(data.taskId).trim()) {
             sheet.deleteRow(r + 1);
             return json({ status: 'success', action: 'delete', taskId: data.taskId });
           }
         }
         return json({ status: 'not_found', action: 'delete', taskId: data.taskId });
       }

       return json({ status: 'invalid', received: data });
     } finally {
       lock.releaseLock();
     }
   }
   ```
4. Klik **Deploy** > **New deployment** > Pilih jenis **Web app**:
   - **Execute as**: Me (`[Email Anda]`)
   - **Who has access**: Anyone (`Siapa saja`)
5. Klik **Deploy** dan salin **Web App URL** yang dihasilkan (`.../exec`).
6. Buka aplikasi `index.html`, tekan **`Ctrl + Alt + S`** (ikon **Gear ⚙** di header sudah disembunyikan) untuk membuka modal **Settings**, paste URL Web App tersebut, lalu klik **Simpan URL**. URL disimpan di browser (`localStorage` key `it_sheets_url`) dan tetap dipakai setelah reload.
7. Selesai! Setiap kali Anda menambah / mengedit / menghapus task, perubahan dikirim ke Google Sheets.

> ⚠️ **Kalau Apps Script diubah setelah deploy:** buka **Deploy > Manage deployments > ✏️ Edit > Version: New version > Deploy**. Tanpa itu, Web App masih menjalankan kode versi lama.

---

## 🔁 Cara kerja sinkronisasi & antrean (revisi)

- Setiap perubahan (simpan/hapus) **dicatat dulu** ke `localStorage` (`it_rec`) dan ke **antrean** (`it_sync_queue`), baru dikirim ke Apps Script.
- Bila jaringan gagal / offline, item **tidak hilang**: tetap di antrean dan dikirim ulang otomatis saat **halaman dibuka**, saat **jaringan kembali online**, atau lewat tombol **"Kirim ulang sekarang"** di modal Settings (yang juga menampilkan jumlah perubahan yang menunggu).
- Operasi untuk task yang sama digabung (yang terbaru menang), jadi antrean tidak menumpuk.
- Karena browser memakai `mode: 'no-cors'`, aplikasi hanya bisa memastikan **request terkirim tanpa error jaringan** — bukan status HTTP-nya. Jadi pesan *"Tersinkronisasi"* berarti terkirim, bukan jaminan baris di Sheet sudah ter-update.
- **Penting:** URL Web App versi lama (yang belum punya `doGet`) membuat data tidak pernah terbaca dari Sheets (aplikasi diam-diam memakai cache `localStorage`). Setelah memakai kode `doGet` di atas, data baru benar-benar dibaca ulang dari Sheets tiap halaman dibuka.

