module.exports = `
    <script>
        function itApp() {
            return {
                notification: '',
                search: '',
                filterStatus: '',
                sortOrder: 'newest',
                dateStart: '',
                dateEnd: '',
                showModal: false,
                showSettings: false,
                isEdit: false,
                webAppUrl: 'https://script.google.com/macros/s/AKfycbzr4gcOE5wXex--hxHBQcp3w6HIn_GkFdeJP3SB0284KYBAX5mHwGWixu5EhaJrDhPU/exec',
                // Link Spreadsheet asli Anda (tombol "Spreadsheet" di header sudah dihapus;
                // properti ini disimpan bila nanti ingin dipakai lagi, mis. di Settings)
                sheetUrl: 'https://docs.google.com/spreadsheets/d/1EDvp8HMxoSQS0uUXJPR58euXrqWe4x1eVk-TYUQwTe0/edit',
                records: [],
                form: {},
                syncPending: 0,
                init() {
                    // URL Web App yang tersimpan di Settings menimpa nilai default
                    let savedUrl = localStorage.getItem('it_sheets_url');
                    if (savedUrl && savedUrl.trim()) this.webAppUrl = savedUrl.trim();

                    this.syncPending = this.readSyncQueue().length;

                    // Kirim ulang perubahan yang tertunda: saat app dibuka & saat jaringan kembali
                    this.flushSync();
                    if (typeof window !== 'undefined' && window.addEventListener) {
                        window.addEventListener('online', () => { this.flushSync(); });
                    }

                    this.fetchData();
                },
                async fetchData() {
                    try {
                        const response = await fetch(this.webAppUrl);
                        const data = await response.json();
                        // Apps Script boleh mengembalikan array langsung atau { data: [...] }
                        const rows = Array.isArray(data) ? data
                            : (data && Array.isArray(data.data)) ? data.data
                            : (data && Array.isArray(data.records)) ? data.records : [];
                        if (!rows.length && !localStorage.getItem('it_rec')) {
                            console.warn('Respons Sheets kosong / bukan array:', data);
                        }
                        if (rows.length) {
                            this.records = rows;
                            localStorage.setItem('it_rec', JSON.stringify(this.records));
                        }
                        if (Array.isArray(this.records) && this.records.length) this.resyncTaskCounter();
                    } catch (err) {
                        console.error('Gagal memuat data:', err);
                        const r = localStorage.getItem('it_rec');
                        if(r) try { this.records = JSON.parse(r); } catch(e){}
                        if (Array.isArray(this.records) && this.records.length) this.resyncTaskCounter();
                    }
                },
                // Parser tanggal yang tahan berbagai format dari Google Sheets:
                // - "2026-01-12"            (ISO date-only -> tanggal lokal apa adanya)
                // - "2026-01-11T17:00:00Z"  (ISO + jam/timezone -> dikonversi ke waktu lokal)
                // - "12-01-2026" / "12/01/2026" / "12.01.2026" (format Indonesia: DD-MM-YYYY)
                // - Date object, atau format lain yang bisa dibaca new Date()
                parseDate(val) {
                    if (!val) return null;
                    if (val instanceof Date) return isNaN(val.getTime()) ? null : val;

                    const s = String(val).trim();
                    if (!s) return null;

                    let m;
                    // 1) ISO date-only (YYYY-MM-DD)
                    m = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})$/);
                    if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));

                    // 2) DD-MM-YYYY / DD/MM/YYYY / DD.MM.YYYY (format yang dipakai aplikasi & Sheets)
                    m = s.match(/^(\\d{1,2})[-\/.](\\d{1,2})[-\/.](\\d{2,4})$/);
                    if (m) {
                        let day = parseInt(m[1], 10);
                        let mon = parseInt(m[2], 10);
                        let yr = parseInt(m[3], 10);
                        if (yr < 100) yr += 2000;
                        if (day >= 1 && day <= 31 && mon >= 1 && mon <= 12) return new Date(yr, mon - 1, day);
                    }

                    // 3) ISO lengkap dengan jam, mis. hasil Google Sheets: "2026-01-11T16:00:00.000Z".
                    //    Google Sheets menyimpan tanggal sebagai tengah malam waktu spreadsheet,
                    //    sehingga di JSON bisa muncul sebagai jam 16:00-17:00 UTC hari sebelumnya.
                    //    Kolom ini isinya TANGGAL (bukan jam), jadi tempelkan ke tengah malam UTC
                    //    terdekat agar tanggalnya tidak bergeser karena timezone browser berbeda.
                    if (s.length >= 16 && s.charAt(4) === '-' && s.charAt(7) === '-' && (s.charAt(10) === 'T' || s.charAt(10) === ' ')) {
                        const ty = parseInt(s.slice(0, 4), 10);
                        const tmo = parseInt(s.slice(5, 7), 10);
                        const tda = parseInt(s.slice(8, 10), 10);
                        const thh = parseInt(s.slice(11, 13), 10);
                        const tmi = parseInt(s.slice(14, 16), 10);
                        const tss = s.length >= 19 ? parseInt(s.slice(17, 19), 10) : 0;
                        if (ty && tmo >= 1 && tmo <= 12 && tda >= 1 && tda <= 31 && tmi === 0 && tss === 0) {
                            // Sudah membawa offset sendiri (mis. +08:00) -> pakai tanggal apa adanya
                            if (s.slice(-1) !== 'Z') return new Date(ty, tmo - 1, tda);
                            const snapped = new Date(Math.round(Date.UTC(ty, tmo - 1, tda, thh, 0, 0) / 86400000) * 86400000);
                            return new Date(snapped.getUTCFullYear(), snapped.getUTCMonth(), snapped.getUTCDate());
                        }
                    }

                    // 4) Format lain yang bisa dibaca new Date()
                    const d = new Date(s);
                    return isNaN(d.getTime()) ? null : d;
                },
                calcDayProgress: function() {
                    if (!this.form['TASK ID']) return '';
                    var start = this.parseDate(this.form['DATE ISSUE']);
                    if (!start) return '';
                    var status = this.form.STATUS;
                    var solved = this.parseDate(this.form['SOLVED DATE']);
                    if (status === 'DONE') {
                        if (!solved) return '';
                        return Math.max(0, Math.round((solved - start) / (1000 * 60 * 60 * 24)));
                    }
                    var today = new Date();
                    today.setHours(0, 0, 0, 0);
                    start.setHours(0, 0, 0, 0);
                    return Math.max(0, Math.round((today - start) / (1000 * 60 * 60 * 24)));
                },
                monthNames() {
                    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                },
                // ================= Palet warna UI (badge & input) =================
                // Satu sumber warna supaya badge di tabel dan warna input di form selalu sama.
                // Dikirim sebagai inline style agar tidak bergantung pada class dinamis Tailwind.
                CATEGORY_COLORS: {
                    'FIXING':      { fg: '#9333ea', bg: '#faf5ff', bd: '#e9d5ff' }, // ungu muda (purple)
                    'MAINTENANCE': { fg: '#b45309', bg: '#fffbeb', bd: '#fde68a' }, // amber
                    'TRAINING':    { fg: '#c2410c', bg: '#fff7ed', bd: '#fed7aa' }, // orange
                    'PROJECT':     { fg: '#1d4ed8', bg: '#eff6ff', bd: '#bfdbfe' }, // blue
                    'DESIGN':      { fg: '#a21caf', bg: '#fdf4ff', bd: '#f5d0fe' }, // fuchsia
                    'DAILY CASE':  { fg: '#0f766e', bg: '#f0fdfa', bd: '#99f6e4' }  // teal
                },
                TECH_COLORS: {
                    'HARDWARE': { fg: '#4338ca', bg: '#eef2ff', bd: '#c7d2fe' }, // indigo
                    'SOFTWARE': { fg: '#7e22ce', bg: '#faf5ff', bd: '#e9d5ff' }, // purple
                    'SERVICES': { fg: '#0e7490', bg: '#ecfeff', bd: '#a5f3fc' }  // cyan
                },
                SITE_COLORS: {
                    'OMMA':    { fg: '#0f766e', bg: '#f0fdfa', bd: '#99f6e4' },
                    'HO':      { fg: '#b45309', bg: '#fffbeb', bd: '#fde68a' },
                    'THE RAZ': { fg: '#7c3aed', bg: '#f5f3ff', bd: '#ddd6fe' }
                },
                colorSet(store, key) {
                    var k = String(key == null ? '' : key).toUpperCase().trim();
                    return (store && store[k]) || { fg: '#475569', bg: '#f8fafc', bd: '#e2e8f0' };
                },
                categoryColor(value) {
                    return this.colorSet(this.CATEGORY_COLORS, value);
                },
                // Gaya badge/pill kategori (tabel desktop & kartu mobile)
                categoryBadgeStyle(value) {
                    var c = this.categoryColor(value);
                    return 'background-color:' + c.bg + ';color:' + c.fg + ';border:1px solid ' + c.bd + ';';
                },
                // Gaya aksen (garis warna tipis di kolom Task ID & border kartu mobile)
                categoryAccentStyle(value) {
                    return 'background-color:' + this.categoryColor(value).fg + ';';
                },
                categoryBorderStyle(value) {
                    return 'border-left:4px solid ' + this.categoryColor(value).fg + ';';
                },
                // Warna select Category di form mengikuti kategori yang sedang dipilih
                categoryFieldStyle() {
                    var c = this.categoryColor(this.form && this.form.CATEGORY);
                    return 'background-color:' + c.bg + ';color:' + c.fg + ';border-color:' + c.bd + ';font-weight:600;';
                },
                techCategoryColor(value) {
                    var raw = (value == null || value === '') ? (this.form && this.form['TECHNICAL CATEGORY']) : value;
                    var head = String(raw == null ? '' : raw).split('.')[0];
                    return this.colorSet(this.TECH_COLORS, head);
                },
                techCategoryFieldStyle() {
                    var c = this.techCategoryColor();
                    return 'background-color:' + c.bg + ';color:' + c.fg + ';border-color:' + c.bd + ';font-weight:600;';
                },
                techCategoryBadgeStyle(value) {
                    var c = this.techCategoryColor(value);
                    return 'background-color:' + c.bg + ';color:' + c.fg + ';border:1px solid ' + c.bd + ';';
                },
                siteBadgeStyle(value) {
                    var c = this.colorSet(this.SITE_COLORS, value);
                    return 'background-color:' + c.bg + ';color:' + c.fg + ';border:1px solid ' + c.bd + ';';
                },
                // Ikon kecil untuk kolom/kartu Device
                deviceIcon(value) {
                    var map = {
                        'Infrastructure': 'fa-network-wired',
                        'PC': 'fa-desktop',
                        'Laptop': 'fa-laptop',
                        'Tab': 'fa-tablet-screen-button',
                        'Printer': 'fa-print',
                        'Access Point': 'fa-wifi',
                        'Router': 'fa-network-wired',
                        'Switch': 'fa-server',
                        'Monitor': 'fa-display',
                        'Kabel': 'fa-ethernet',
                        'UPS': 'fa-battery-full',
                        'Xero': 'fa-calculator',
                        'Server Room': 'fa-warehouse',
                        'Email': 'fa-envelope',
                        'IOT': 'fa-microchip',
                        'CCTV': 'fa-video',
                        'Phone': 'fa-phone',
                        'Website': 'fa-globe',
                        'Server': 'fa-server',
                        'Payment Gateway': 'fa-credit-card'
                    };
                    return map[value] || 'fa-tag';
                },
                // Mengintip TASK ID berikutnya (IT-IR-001, IT-IR-002, dst).
                // Nomor TIDAK dianggap terpakai hanya karena modal dibuka: counter baru
                // disimpan saat task benar-benar disimpan (lihat commitTaskId).
                generateUniqueTaskId() {
                    var prefix = 'IT-IR-';
                    var pad = 3;

                    // 1) High-water mark: nomor terakhir yang pernah dipakai.
                    //    Nilainya tidak pernah turun, jadi nomor task yang sudah dihapus tidak dipakai ulang.
                    var counter = parseInt(localStorage.getItem('it_task_counter') || '0', 10);
                    if (isNaN(counter) || counter < 0) counter = 0;

                    // 2) Ambil nomor terbesar dari record yang sudah dimuat (termasuk data lama dari Sheets)
                    this.records.forEach(function (r) {
                        var id = String((r && r['TASK ID']) || '').trim();
                        var m = id.match(/(\\d+)$/);
                        if (m) {
                            var n = parseInt(m[1], 10);
                            if (!isNaN(n) && n > counter) counter = n;
                        }
                    });

                    // 3) Cari kandidat pertama yang benar-benar belum dipakai
                    var candidate;
                    do {
                        counter += 1;
                        candidate = prefix + String(counter).padStart(pad, '0');
                    } while (this.records.some(function (r) {
                        return String((r && r['TASK ID']) || '').trim().toUpperCase() === candidate;
                    }));

                    return candidate;
                },
                // Selaraskan high-water mark dengan data yang benar-benar ada.
                // Bila counter sempat "kebablasan" (mis. karena percobaan input yang dibatalkan
                // pada versi lama), nilainya diturunkan lagi ke nomor terbesar di data saat halaman
                // dimuat, sehingga penomoran tetap rapat mengikuti data (mis. data terakhir
                // IT-IR-002 -> berikutnya IT-IR-003).
                resyncTaskCounter() {
                    var max = 0;
                    (this.records || []).forEach(function (r) {
                        var m = String((r && r['TASK ID']) || '').match(/(\\d+)$/);
                        if (!m) return;
                        var n = parseInt(m[1], 10);
                        if (!isNaN(n) && n > max) max = n;
                    });
                    var cur = parseInt(localStorage.getItem('it_task_counter') || '0', 10);
                    if (isNaN(cur) || cur < 0) cur = 0;
                    if (cur > max) localStorage.setItem('it_task_counter', String(max));
                },
                // "Memesan" nomor ID yang benar-benar dipakai (dipanggil saat task disimpan).
                // Counter tidak pernah turun, jadi nomor task yang sudah dihapus tidak dipakai ulang,
                // tetapi nomor yang dibatalkan (modal ditutup) tidak ikut terpakai.
                commitTaskId(id) {
                    var m = String(id || '').match(/(\\d+)$/);
                    if (!m) return;
                    var n = parseInt(m[1], 10);
                    if (isNaN(n)) return;
                    var cur = parseInt(localStorage.getItem('it_task_counter') || '0', 10);
                    if (isNaN(cur) || cur < 0) cur = 0;
                    if (n > cur) localStorage.setItem('it_task_counter', String(n));
                },
                // Isi otomatis MONTH & YEAR berdasarkan DATE ISSUE
                syncMonthYear() {
                    if (!this.form) return;
                    var d = this.parseDate(this.form['DATE ISSUE']);
                    if (d) {
                        var months = this.monthNames();
                        this.form.MONTH = months[d.getMonth()];
                        this.form.YEAR = String(d.getFullYear());
                    }
                    this.form['DAY PROGRESS'] = this.calcDayProgress();
                },
                // Dipanggil saat user mengubah dropdown MONTH / YEAR -> DATE ISSUE ikut disesuaikan
                applyMonthYear() {
                    if (!this.form) return;
                    var months = this.monthNames();
                    var mi = months.indexOf(this.form.MONTH);
                    var y = parseInt(this.form.YEAR, 10);
                    if (mi === -1 || isNaN(y)) return;

                    var month = mi + 1;
                    var maxDay = new Date(y, month, 0).getDate(); // jumlah hari pada bulan tersebut

                    // Pertahankan tanggal (day) yang sedang dipilih, kalau ada
                    var cur = this.parseDate(this.form['DATE ISSUE']);
                    var day = cur ? cur.getDate() : new Date().getDate();
                    // Clamp: mis. 31 January -> February menjadi 28/29
                    day = Math.min(Math.max(day, 1), maxDay);

                    this.form['DATE ISSUE'] = String(y) + '-' + ('0' + month).slice(-2) + '-' + ('0' + day).slice(-2);
                    this.form['DAY PROGRESS'] = this.calcDayProgress();
                },
                get monthOptions() {
                    var months = this.monthNames();
                    // Kalau data lama berisi nilai di luar daftar (mis. "11"), tetap ditampilkan
                    if (this.form && this.form.MONTH && months.indexOf(this.form.MONTH) === -1) {
                        return [this.form.MONTH].concat(months);
                    }
                    return months;
                },
                get yearOptions() {
                    var self = this;
                    var nowY = new Date().getFullYear(); // realtime: mengikuti tahun berjalan
                    var from = nowY - 5;
                    var to = nowY + 2;
                    var years = [];

                    for (var y = from; y <= to; y++) years.push(String(y));

                    // Pastikan tahun data lama / tahun terpilih selalu ada di daftar
                    var extra = [];
                    if (this.form && this.form.YEAR) extra.push(String(this.form.YEAR));
                    (this.records || []).forEach(function (r) {
                        var v = String((r && r.YEAR) || '').trim();
                        if (/^\\d{4}$/.test(v)) extra.push(v);
                    });
                    extra.forEach(function (v) {
                        if (years.indexOf(v) === -1) years.push(v);
                    });

                    return years.sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
                },
`;
