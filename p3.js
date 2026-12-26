module.exports = `
    <!-- Modal Form -->
    <div x-show="showModal" @keydown.escape.window="showModal = false"
         class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-4" style="display: none;">
        <div class="flex min-h-full items-center justify-center">
            <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden ring-1 ring-slate-900/5">

                <form @submit.prevent="saveRecord()" class="flex flex-col max-h-[90vh]">

                    <!-- Header modal -->
                    <div class="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 shrink-0">
                        <div class="min-w-0">
                            <h3 class="font-bold text-lg text-slate-800" x-text="isEdit ? 'Edit Task' : 'Tambah Task Baru'"></h3>
                            <p class="text-xs text-slate-500 mt-1">
                                Tanda <span class="text-rose-500 font-semibold">*</span> wajib diisi
                                <span class="text-slate-300 mx-1">&middot;</span>
                                Tanggal format <span class="font-semibold text-slate-600">DD/MM/YYYY</span>
                            </p>
                        </div>
                        <button type="button" @click="showModal = false" aria-label="Tutup form"
                                class="shrink-0 w-9 h-9 inline-flex items-center justify-center rounded-lg text-2xl leading-none text-slate-400 hover:text-rose-500 hover:bg-slate-100 transition-colors">&times;</button>
                    </div>

                    <!-- Isi form (area scroll) -->
                    <div class="px-6 py-5 space-y-7 overflow-y-auto grow">

                        <!-- 1. Detail Task -->
                        <section class="space-y-4">
                            <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Detail Task</h4>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Task ID</label>
                                    <input type="text" x-model="form['TASK ID']" readonly
                                           class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-slate-500 cursor-not-allowed">
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Site <span class="text-rose-500">*</span></label>
                                    <select x-model="form.Site" required
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="">-- Pilih Site --</option>
                                        <option value="OMMA">OMMA</option>
                                        <option value="HO">HO</option>
                                        <option value="The Raz">The Raz</option>
                                    </select>
                                </div>
                                <div class="min-w-0 sm:col-span-2">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Task Description <span class="text-rose-500">*</span></label>
                                    <textarea x-model="form['TASK DESCRIPTION']" rows="3" required placeholder="Jelaskan masalah / pekerjaan yang ditangani..."
                                              class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition resize-y focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400"></textarea>
                                </div>
                                <div class="min-w-0">
                                    <label class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                        Category
                                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold normal-case tracking-normal"
                                              :style="categoryBadgeStyle(form.CATEGORY)" x-text="form.CATEGORY"></span>
                                    </label>
                                    <select x-model="form.CATEGORY" :style="categoryFieldStyle()"
                                            class="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none transition focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="FIXING">FIXING</option>
                                        <option value="MAINTENANCE">MAINTENANCE</option>
                                        <option value="TRAINING">TRAINING</option>
                                        <option value="PROJECT">PROJECT</option>
                                        <option value="DESIGN">DESIGN</option>
                                        <option value="DAILY CASE">DAILY CASE</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                        Technical Category
                                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold normal-case tracking-normal"
                                              :style="techCategoryBadgeStyle(form['TECHNICAL CATEGORY'])" x-show="form['TECHNICAL CATEGORY']" x-text="form['TECHNICAL CATEGORY']"></span>
                                    </label>
                                    <select x-model="form['TECHNICAL CATEGORY']" :style="techCategoryFieldStyle()"
                                            class="w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none transition focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="">-- Pilih Technical Category --</option>
                                        <option value="HARDWARE.SERVERS">HARDWARE.SERVERS</option>
                                        <option value="HARDWARE.WORKSTATION">HARDWARE.WORKSTATION</option>
                                        <option value="HARDWARE.PERIPHERALS">HARDWARE.PERIPHERALS</option>
                                        <option value="HARDWARE.NETWORK">HARDWARE.NETWORK</option>
                                        <option value="HARDWARE.MISC / OTHERS">HARDWARE.MISC / OTHERS</option>
                                        <option value="SOFTWARE.SERVERS">SOFTWARE.SERVERS</option>
                                        <option value="SOFTWARE.OS">SOFTWARE.OS</option>
                                        <option value="SOFTWARE.APPLICATION">SOFTWARE.APPLICATION</option>
                                        <option value="SOFTWARE.MISC / OTHERS">SOFTWARE.MISC / OTHERS</option>
                                        <option value="SERVICES.EMAIL">SERVICES.EMAIL</option>
                                        <option value="SERVICES.CLOUD">SERVICES.CLOUD</option>
                                        <option value="SERVICES.INTERNET">SERVICES.INTERNET</option>
                                        <option value="SERVICES.LICENSE">SERVICES.LICENSE</option>
                                        <option value="SERVICES.MISC / OTHERS">SERVICES.MISC / OTHERS</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                        Device
                                        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold normal-case tracking-normal bg-cyan-50 text-cyan-700 border border-cyan-200" x-show="form.DEVICE">
                                            <i class="fa-solid text-[9px]" :class="deviceIcon(form.DEVICE)"></i><span x-text="form.DEVICE"></span>
                                        </span>
                                    </label>
                                    <select x-model="form.DEVICE"
                                            class="w-full px-3.5 py-2.5 bg-cyan-50/60 border border-cyan-200 rounded-xl text-sm font-medium text-cyan-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500">
                                        <option value="">-- Pilih Device --</option>
                                        <option value="Infrastructure">Infrastructure</option>
                                        <option value="PC">PC</option>
                                        <option value="Laptop">Laptop</option>
                                        <option value="Tab">Tab</option>
                                        <option value="Access Point">Access Point</option>
                                        <option value="Router">Router</option>
                                        <option value="Switch">Switch</option>
                                        <option value="Monitor">Monitor</option>
                                        <option value="Printer">Printer</option>
                                        <option value="Kabel">Kabel</option>
                                        <option value="UPS">UPS</option>
                                        <option value="Xero">Xero</option>
                                        <option value="Server Room">Server Room</option>
                                        <option value="Email">Email</option>
                                        <option value="IOT">IOT</option>
                                        <option value="CCTV">CCTV</option>
                                        <option value="Phone">Phone</option>
                                        <option value="Website">Website</option>
                                        <option value="Server">Server</option>
                                        <option value="Payment Gateway">Payment Gateway</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Action Plan</label>
                                    <input type="text" x-model="form['ACTION PLAN']" placeholder="Rencana penanganan"
                                           class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400">
                                </div>
                            </div>
                        </section>

                        <!-- 2. Jadwal -->
                        <section class="space-y-4">
                            <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Jadwal &amp; Periode</h4>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Date Issue <span class="text-rose-500">*</span> <span class="text-slate-400 font-medium normal-case tracking-normal">(DD/MM/YYYY)</span></label>
                                    <div class="flex items-stretch gap-2">
                                        <input type="text" inputmode="numeric" maxlength="10" placeholder="DD/MM/YYYY" required
                                               :value="formatDate(form['DATE ISSUE'])"
                                               @input="onDateInput('DATE ISSUE', $event)"
                                               @blur="commitDate('DATE ISSUE', $event)"
                                               @keydown.enter.prevent="$event.target.blur()"
                                               class="w-full min-w-0 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-wide text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <div class="relative w-11 shrink-0 cursor-pointer group" @click="$el.querySelector('input[type=date]').showPicker()">
                                            <input type="date" x-model="form['DATE ISSUE']" @change="syncMonthYear()" aria-label="Pilih Date Issue dari kalender"
                                                   class="absolute inset-0 w-full h-full opacity-0 pointer-events-none">
                                            <span class="flex items-center justify-center w-full h-full rounded-xl border border-slate-200 bg-slate-100 text-slate-500 transition-colors group-hover:bg-slate-200 group-hover:text-blue-600">
                                                <i class="fa-solid fa-calendar-days"></i>
                                            </span>
                                        </div>
                                    </div>
                                    <p class="mt-1.5 text-[11px] text-slate-500" x-show="form['DATE ISSUE']">Terbaca: <span class="font-semibold text-slate-700" x-text="formatDateLong(form['DATE ISSUE'])"></span></p>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Target Date <span class="text-rose-500">*</span> <span class="text-slate-400 font-medium normal-case tracking-normal">(DD/MM/YYYY)</span></label>
                                    <div class="flex items-stretch gap-2">
                                        <input type="text" inputmode="numeric" maxlength="10" placeholder="DD/MM/YYYY" required
                                               :value="formatDate(form['TARGET DATE'])"
                                               @input="onDateInput('TARGET DATE', $event)"
                                               @blur="commitDate('TARGET DATE', $event)"
                                               @keydown.enter.prevent="$event.target.blur()"
                                               class="w-full min-w-0 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-wide text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <div class="relative w-11 shrink-0 cursor-pointer group" @click="$el.querySelector('input[type=date]').showPicker()">
                                            <input type="date" x-model="form['TARGET DATE']" aria-label="Pilih Target Date dari kalender"
                                                   class="absolute inset-0 w-full h-full opacity-0 pointer-events-none">
                                            <span class="flex items-center justify-center w-full h-full rounded-xl border border-slate-200 bg-slate-100 text-slate-500 transition-colors group-hover:bg-slate-200 group-hover:text-blue-600">
                                                <i class="fa-solid fa-calendar-days"></i>
                                            </span>
                                        </div>
                                    </div>
                                    <p class="mt-1.5 text-[11px] text-slate-500" x-show="form['TARGET DATE']">Terbaca: <span class="font-semibold text-slate-700" x-text="formatDateLong(form['TARGET DATE'])"></span></p>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Solved Date <span class="text-slate-400 font-medium normal-case tracking-normal">(DD/MM/YYYY)</span></label>
                                    <div class="flex items-stretch gap-2">
                                        <input type="text" inputmode="numeric" maxlength="10" placeholder="DD/MM/YYYY"
                                               :value="formatDate(form['SOLVED DATE'])"
                                               @input="onDateInput('SOLVED DATE', $event)"
                                               @blur="commitDate('SOLVED DATE', $event)"
                                               @keydown.enter.prevent="$event.target.blur()"
                                               class="w-full min-w-0 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-wide text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <div class="relative w-11 shrink-0 cursor-pointer group" @click="$el.querySelector('input[type=date]').showPicker()">
                                            <input type="date" x-model="form['SOLVED DATE']" aria-label="Pilih Solved Date dari kalender"
                                                   class="absolute inset-0 w-full h-full opacity-0 pointer-events-none">
                                            <span class="flex items-center justify-center w-full h-full rounded-xl border border-slate-200 bg-slate-100 text-slate-500 transition-colors group-hover:bg-slate-200 group-hover:text-blue-600">
                                                <i class="fa-solid fa-calendar-days"></i>
                                            </span>
                                        </div>
                                    </div>
                                    <p class="mt-1.5 text-[11px] text-slate-500" x-show="form['SOLVED DATE']">Terbaca: <span class="font-semibold text-slate-700" x-text="formatDateLong(form['SOLVED DATE'])"></span></p>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Remarks</label>
                                    <input type="text" x-model="form.REMARKS" placeholder="Catatan tambahan (opsional)"
                                           class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Month</label>
                                    <select x-model="form.MONTH" @change="applyMonthYear()"
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <template x-for="m in monthOptions" :key="m">
                                            <option :value="m" x-text="m"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Year</label>
                                    <select x-model="form.YEAR" @change="applyMonthYear()"
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <template x-for="y in yearOptions" :key="y">
                                            <option :value="y" x-text="y"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                        </section>

                        <!-- 3. Status & Progres -->
                        <section class="space-y-4">
                            <h4 class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Status &amp; Progres</h4>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">PIC <span class="text-rose-500">*</span></label>
                                    <select x-model="form.PIC" required
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="">-- Pilih PIC --</option>
                                        <option value="Yuda">Yuda</option>
                                        <option value="Vendra">Vendra</option>
                                        <option value="Training">Training</option>
                                        <option value="Yuda &amp; Vendra">Yuda &amp; Vendra</option>
                                        <option value="Yuda &amp; Training">Yuda &amp; Training</option>
                                        <option value="Vendra &amp; Training">Vendra &amp; Training</option>
                                        <option value="Yuda, Vendra &amp; Training">Yuda, Vendra &amp; Training</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Status</label>
                                    <select x-model="form.STATUS"
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="DONE">DONE</option>
                                        <option value="PROGRESS">PROGRESS</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Critical Issue?</label>
                                    <select x-model="form['CRITICAL ISSUE? (YES/NO)']"
                                            class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        <option value="NO">NO</option>
                                        <option value="YES">YES</option>
                                    </select>
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Action Taken</label>
                                    <input type="text" x-model="form['ACTION TAKEN']" placeholder="Tindakan yang sudah dilakukan"
                                           class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Data Quality</label>
                                    <input type="text" x-model="form['DATA QUALITY']" value="OK"
                                           class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                </div>
                                <div class="min-w-0">
                                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Day Progress</label>
                                    <div x-effect="form['DAY PROGRESS'] = calcDayProgress()">
                                        <input type="text" :value="calcDayProgress()" readonly aria-label="Day progress otomatis dari tanggal"
                                               class="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-blue-600 cursor-not-allowed">
                                    </div>
                                </div>
                            </div>
                        </section>

                    </div><!-- /body -->

                    <!-- Footer: tombol aksi selalu di paling bawah -->
                    <div class="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
                        <button type="button" @click="showModal = false"
                                class="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors hover:bg-slate-100">Batal</button>
                        <button type="submit"
                                class="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 transition-colors hover:bg-blue-700"
                                x-text="isEdit ? 'Simpan Perubahan' : 'Tambah Task'"></button>
                    </div>

                </form>
            </div>
        </div>
    </div>
`;





