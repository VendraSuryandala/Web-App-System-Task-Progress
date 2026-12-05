module.exports = `
                openModal() {
                    this.isEdit = false;
                    const now = new Date();
                    const today = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
                    this.form = {
                        'TASK ID': this.generateUniqueTaskId(),
                        'DATE ISSUE': today,
                        'TARGET DATE': today,
                        'CATEGORY': 'FIXING',
                        'TECHNICAL CATEGORY': 'HARDWARE.NETWORK',
                        'Site': '',
                        'DEVICE': '',
                        'TASK DESCRIPTION': '',
                        'ACTION PLAN': '',
                        'ACTION TAKEN': '',
                        'STATUS': 'IN PROGRESS',
                        'CRITICAL ISSUE? (YES/NO)': 'NO',
                        'PIC': '',
                        'SOLVED DATE': '',
                        'REMARKS': '',
                        'DAY PROGRESS': '0',
                        'MONTH': '',
                        'YEAR': '',
                        'DATA QUALITY': 'OK'
                    };
                    // Month & Year langsung terisi sesuai tanggal hari ini
                    this.syncMonthYear();
                    this.showModal = true;
                },
                editRecord(r) { 
                    this.isEdit = true; 
                    let formattedRecord = { ...r };
                    
                    const toDateInput = (val) => {
                        // parseDate menangani ISO, DD-MM-YYYY, DD/MM/YYYY, Date object, dll.
                        const d = this.parseDate(val);
                        if (!d) return '';
                        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
                    };

                    formattedRecord['DATE ISSUE'] = toDateInput(formattedRecord['DATE ISSUE']);
                    formattedRecord['TARGET DATE'] = toDateInput(formattedRecord['TARGET DATE']);
                    formattedRecord['SOLVED DATE'] = toDateInput(formattedRecord['SOLVED DATE']);

                    this.form = formattedRecord; 
                    // Month/Year hanya diisi bila di sheet masih kosong (nilai lama tidak ditimpa)
                    if (!this.form.MONTH || !this.form.YEAR) this.syncMonthYear();
                    this.form['DAY PROGRESS'] = this.calcDayProgress();
                    this.showModal = true; 
                },
                saveSettings() {
                    var url = String(this.webAppUrl || '').trim();
                    if (url && !/^https?:\\/\\//i.test(url)) {
                        this.notification = 'URL harus diawali http:// atau https://';
                        return;
                    }
                    this.webAppUrl = url;
                    localStorage.setItem('it_sheets_url', url);
                    this.showSettings = false;
                    this.notification = url ? 'Google Sheets Web App URL berhasil disimpan!' : 'URL dikosongkan: mode offline (hanya localStorage).';
                    if (url) this.flushSync();
                },

                // === Antrean sync (tahan offline / gagal jaringan) ==============
                // Setiap perubahan (save/delete) dicatat dulu di localStorage, baru
                // dikirim ke Apps Script. Kalau gagal, item tetap di antrean dan
                // dicoba lagi saat app dibuka, saat jaringan kembali, atau via
                // tombol "Kirim ulang sekarang" di Settings.
                readSyncQueue() {
                    try {
                        var q = JSON.parse(localStorage.getItem('it_sync_queue') || '[]');
                        return Array.isArray(q) ? q : [];
                    } catch (e) { return []; }
                },
                writeSyncQueue(q) {
                    localStorage.setItem('it_sync_queue', JSON.stringify(q));
                    this.syncPending = q.length;
                },
                enqueueSync(op) {
                    var q = this.readSyncQueue();
                    var key = op.action === 'delete' ? op.taskId : (op.record && op.record['TASK ID']);
                    // Operasi untuk task yang sama digabung: yang terbaru menang
                    if (key) {
                        q = q.filter(function (it) {
                            var ik = it.action === 'delete' ? it.taskId : (it.record && it.record['TASK ID']);
                            return String(ik) !== String(key);
                        });
                    }
                    op.ts = new Date().toISOString();
                    q.push(op);
                    this.writeSyncQueue(q);
                    return this.flushSync();
                },
                postSync(op) {
                    var formData = new URLSearchParams();
                    formData.append('payload', JSON.stringify(op));
                    return fetch(this.webAppUrl, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: formData.toString()
                    });
                },
                async flushSync() {
                    var q = this.readSyncQueue();
                    if (!q.length) { this.syncPending = 0; return; }
                    if (!this.webAppUrl || !String(this.webAppUrl).startsWith('http')) return;

                    var remaining = [];
                    var sent = 0;
                    for (var i = 0; i < q.length; i++) {
                        try {
                            await this.postSync(q[i]);
                            sent++;
                        } catch (err) {
                            console.error('Sync gagal, item dikembalikan ke antrean:', err);
                            remaining.push(q[i]);
                        }
                    }
                    this.writeSyncQueue(remaining);

                    if (sent && remaining.length === 0) {
                        this.notification = 'Tersinkronisasi ke Google Sheets (' + sent + ' perubahan).';
                    } else if (remaining.length) {
                        this.notification = 'Tersimpan lokal. ' + remaining.length + ' perubahan belum terkirim ke Sheets (akan dicoba lagi otomatis).';
                    }
                },
                saveRecord() {
                    this.syncMonthYear(); // pastikan Month/Year selalu sinkron dengan Date Issue
                    this.form['DAY PROGRESS'] = this.calcDayProgress();
                    let recordToSave = { ...this.form };
                    
                    // Tanggal dikirim ke Google Sheets sebagai ISO (YYYY-MM-DD).
                    // PENTING: jangan kirim "DD-MM-YYYY" / "DD/MM/YYYY". Google Sheets
                    // (locale US) membaca "01-12-2026" sebagai 12 Januari, bukan 1 Desember,
                    // sehingga hari & bulan tertukar di Sheet. ISO (tahun dulu) tidak ambigu.
                    const toSheetDate = (val) => {
                        if (!val) return '';
                        const d = this.parseDate(val);
                        if (!d) return val;
                        return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
                    };

                    recordToSave['DATE ISSUE'] = toSheetDate(recordToSave['DATE ISSUE']);
                    recordToSave['TARGET DATE'] = toSheetDate(recordToSave['TARGET DATE']);
                    recordToSave['SOLVED DATE'] = toSheetDate(recordToSave['SOLVED DATE']);

                    if(this.isEdit) {
                        const idx = this.records.findIndex(x => x['TASK ID'] === recordToSave['TASK ID']);
                        if(idx !== -1) this.records[idx] = recordToSave;
                        this.notification = 'Task diperbarui!';
                    } else {
                        // Pengaman: bila ID ternyata sudah dipakai (mis. 2 tab dibuka bersamaan), generate ulang
                        const isDuplicate = this.records.some(x =>
                            String(x['TASK ID'] || '').trim().toUpperCase() === String(recordToSave['TASK ID'] || '').trim().toUpperCase());
                        if (isDuplicate) {
                            recordToSave['TASK ID'] = this.generateUniqueTaskId();
                            this.form['TASK ID'] = recordToSave['TASK ID'];
                        }
                        this.records.unshift(recordToSave);
                        this.notification = 'Task ditambahkan!';
                    }
                    // Nomor ID baru benar-benar "dipesan" hanya setelah task disimpan,
                    // jadi buka-tutup modal tanpa simpan tidak menaikkan nomor berikutnya.
                    this.commitTaskId(recordToSave['TASK ID']);
                    localStorage.setItem('it_rec', JSON.stringify(this.records));
                    this.showModal = false;

                    // Simpan ke Google Sheets lewat antrean (aman saat offline)
                    this.enqueueSync({ action: 'save', record: recordToSave });
                },
                deleteRecord(id) {
                    if(confirm('Hapus task ' + id + '?')) {
                        this.records = this.records.filter(x => x['TASK ID'] !== id);
                        localStorage.setItem('it_rec', JSON.stringify(this.records));
                        this.notification = 'Task dihapus!';

                        // Hapus di Google Sheets lewat antrean yang sama
                        this.enqueueSync({ action: 'delete', taskId: id });
                    }
                },
                // Selalu tampil DD/MM/YYYY (tidak pernah MM/DD/YYYY)
                formatDate(dateStr) {
                    if (!dateStr) return '';
                    const d = this.parseDate(dateStr);
                    if (!d) return dateStr;
                    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
                },
                // "12 Jan 2026" -> konfirmasi tanggal tanpa ambiguitas
                formatDateLong(dateStr) {
                    const d = this.parseDate(dateStr);
                    if (!d) return '';
                    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                    return d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
                },
                // Input teks DD/MM/YYYY: sisipkan garis miring otomatis saat mengetik
                onDateInput(field, ev) {
                    const digits = String(ev.target.value || '').replace(/[^0-9]/g, '').slice(0, 8);
                    let masked = digits;
                    if (digits.length > 4) masked = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
                    else if (digits.length > 2) masked = digits.slice(0, 2) + '/' + digits.slice(2);
                    if (ev.target.value !== masked) ev.target.value = masked;
                    if (digits.length === 8) this.commitDate(field, ev);
                },
                // Simpan ke form sebagai ISO (YYYY-MM-DD) setelah divalidasi DD/MM/YYYY
                commitDate(field, ev) {
                    const txt = String(ev.target.value || '').trim();
                    if (txt === '') { this.form[field] = ''; ev.target.value = ''; return true; }
                    const parts = txt.split(/[^0-9]+/).filter(p => p !== '');
                    let d = 0, m = 0, y = 0;
                    if (parts.length === 3) {
                        d = parseInt(parts[0], 10); m = parseInt(parts[1], 10); y = parseInt(parts[2], 10);
                        if (String(parts[2]).length <= 2) y += (y < 70 ? 2000 : 1900); // 26 -> 2026
                    } else {
                        const digits = txt.replace(/[^0-9]/g, '');
                        d = parseInt(digits.slice(0, 2), 10); m = parseInt(digits.slice(2, 4), 10); y = parseInt(digits.slice(4, 8), 10);
                    }
                    const maxDay = (m >= 1 && m <= 12 && y >= 1900 && y <= 2200) ? new Date(y, m, 0).getDate() : 0;
                    if (!(d >= 1 && d <= maxDay)) {
                        this.notification = 'Tanggal tidak valid. Pakai format DD/MM/YYYY (contoh 12/01/2026).';
                        ev.target.value = this.formatDate(this.form[field]);
                        return false;
                    }
                    this.form[field] = y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
                    ev.target.value = this.formatDate(this.form[field]);
                    if (field === 'DATE ISSUE') this.syncMonthYear();
                    return true;
                },



`;




