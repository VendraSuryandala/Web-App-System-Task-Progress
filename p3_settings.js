module.exports = `
    <!-- Settings Modal (Google Apps Script Web App URL + status sync) -->
    <div x-show="showSettings" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto" style="display: none;">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4" @click.away="showSettings = false">
            <div class="flex justify-between items-center border-b pb-3">
                <h3 class="font-bold text-lg"><i class="fa-solid fa-cloud text-blue-600 mr-2"></i> Google Sheets Sync Settings</h3>
                <button @click="showSettings = false" aria-label="Tutup" class="text-slate-400 hover:text-slate-600 font-bold text-2xl leading-none">&times;</button>
            </div>
            <p class="text-xs text-slate-500">Masukkan URL Web App Google Apps Script dari Google Sheets Anda untuk mengaktifkan sinkronisasi otomatis. URL disimpan di browser ini (localStorage).</p>
            <div class="space-y-3">
                <div>
                    <label class="block text-xs font-semibold text-slate-600 uppercase mb-1">Web App URL</label>
                    <input type="text" x-model="webAppUrl" placeholder="https://script.google.com/macros/s/.../exec" class="w-full px-3 py-2 bg-slate-50 border rounded-xl text-sm font-mono">
                    <p class="text-[11px] text-slate-400 mt-1">Kosongkan bila ingin bekerja offline (data hanya di browser).</p>
                </div>
                <div class="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <i class="fa-solid fa-clock-rotate-left text-slate-400 mt-0.5"></i>
                    <div class="text-xs space-y-0.5">
                        <p class="text-slate-600">Perubahan menunggu sinkronisasi: <strong class="text-slate-800" x-text="syncPending"></strong></p>
                        <p class="text-slate-400" x-show="syncPending > 0">Data tetap aman tersimpan di browser dan akan dikirim otomatis saat jaringan tersedia.</p>
                        <p class="text-emerald-600" x-show="syncPending === 0">Semua perubahan sudah terkirim.</p>
                    </div>
                </div>
                <a :href="sheetUrl" target="_blank" rel="noopener" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-medium hover:bg-emerald-100 transition">
                    <i class="fa-solid fa-file-excel"></i> Buka Spreadsheet Records
                </a>
                <div class="flex flex-wrap justify-between gap-2 pt-3 border-t">
                    <button type="button" @click="flushSync()" :disabled="syncPending === 0"
                            class="px-4 py-2 bg-amber-100 text-amber-800 rounded-xl text-sm font-medium hover:bg-amber-200 transition disabled:opacity-40 disabled:cursor-not-allowed">
                        <i class="fa-solid fa-rotate mr-1"></i> Kirim ulang sekarang
                    </button>
                    <div class="flex gap-2">
                        <button type="button" @click="showSettings = false" class="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm">Tutup</button>
                        <button type="button" @click="saveSettings()" class="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">Simpan URL</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
`;
