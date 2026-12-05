module.exports = `
        <!-- Records Tab -->
        <div class="space-y-6">
            <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:flex-row justify-between items-center gap-4">
                <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    <div class="relative flex-grow sm:flex-grow-0 sm:w-64">
                        <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <i class="fa-solid fa-magnifying-glass text-xs"></i>
                        </span>
                        <input type="text" x-model="search" placeholder="Cari task..." class="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500">
                    </div>
                    <select x-model="filterStatus" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                        <option value="">Semua Status</option>
                        <option value="DONE">DONE</option>
                        <option value="IN PROGRESS">IN PROGRESS</option>
                        <option value="PENDING">PENDING</option>
                    </select>
                </div>
                <div class="flex items-center gap-2 w-full lg:w-auto justify-end">
                    <button @click="openModal()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition flex items-center gap-2 shadow-sm"><i class="fa-solid fa-plus"></i> Tambah Task</button>
                </div>
            </div>

            <div class="rounded-2xl overflow-hidden">
                <!-- Mobile View List -->
                <div class="block lg:hidden space-y-4 w-full">
                    <template x-for="r in filteredRecords" :key="r['TASK ID']">
                        <div class="bg-white p-4 rounded-2xl shadow-sm border-2 border-slate-200 space-y-3">
                            <div class="flex justify-between items-center">
                                <span class="font-mono text-xs font-bold text-blue-600" x-text="r['TASK ID']"></span>
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold" :class="r.STATUS === 'DONE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'" x-text="r.STATUS"></span>
                            </div>
                            <div class="font-semibold text-slate-800 text-sm" x-text="r['TASK DESCRIPTION']"></div>
                            <div class="text-xs text-slate-500 p-2.5 rounded-xl">
                                <span class="font-medium text-slate-700" x-text="r.Site"></span> • 
                                <span x-text="r.DEVICE"></span> • 
                                <span :title="formatDateLong(r['DATE ISSUE'])" x-text="formatDate(r['DATE ISSUE'])"></span>
                            </div>
                            <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                <div><span class="font-semibold text-slate-600">Target:</span> <span :title="formatDateLong(r['TARGET DATE'])" x-text="formatDate(r['TARGET DATE'])"></span></div>
                                <div><span class="font-semibold text-slate-600">Solved:</span> <span :title="formatDateLong(r['SOLVED DATE'])" x-text="formatDate(r['SOLVED DATE'])"></span></div>
                                <div><span class="font-semibold text-slate-600">Tech:</span> <span x-text="r['TECHNICAL CATEGORY']"></span></div>
                                <div><span class="font-semibold text-slate-600">Progress:</span> <span x-text="r['DAY PROGRESS']"></span> hari</div>
                                <div><span class="font-semibold text-slate-600">Month:</span> <span x-text="r.MONTH"></span> <span x-text="r.YEAR"></span></div>
                                <div><span class="font-semibold text-slate-600">Critical:</span> <span x-text="r['CRITICAL ISSUE? (YES/NO)']"></span></div>
                            </div>
                            <div class="text-[11px] text-slate-500" x-show="r['ACTION PLAN']"><span class="font-semibold text-slate-600">Action Plan:</span> <span x-text="r['ACTION PLAN']"></span></div>
                            <div class="text-[11px] text-slate-500" x-show="r['ACTION TAKEN']"><span class="font-semibold text-slate-600">Action Taken:</span> <span x-text="r['ACTION TAKEN']"></span></div>
                            <div class="text-[11px] text-slate-500" x-show="r.REMARKS"><span class="font-semibold text-slate-600">Remarks:</span> <span x-text="r.REMARKS"></span></div>
                            <div class="flex justify-between items-center pt-2 border-t border-slate-100">
                                <span class="text-xs text-slate-500 font-medium">PIC: <strong class="text-slate-700" x-text="r.PIC"></strong></span>
                                <div class="flex gap-1.5">
                                    <button @click="editRecord(r)" class="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-lg text-xs font-medium transition flex items-center gap-1"><i class="fa-solid fa-pen"></i> Edit</button>
                                    <button @click="deleteRecord(r['TASK ID'])" class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-medium transition flex items-center gap-1"><i class="fa-solid fa-trash"></i> Hapus</button>
                                </div>
                            </div>
                        </div>
                    </template>
                    <div x-show="filteredRecords.length === 0" class="bg-white p-8 rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400">
                        <i class="fa-solid fa-inbox text-2xl mb-2 block"></i>
                        <p class="text-sm" x-text="records.length === 0 ? 'Belum ada task. Klik Tambah Task untuk mulai.' : 'Tidak ada task yang cocok dengan pencarian / filter.'"></p>
                    </div>

                </div>

                <!-- Desktop View Table: semua kolom, geser ke kanan untuk detail lainnya -->
                <div class="hidden lg:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div class="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500">
                        <span class="font-medium"><i class="fa-solid fa-table-columns mr-1.5 text-slate-400"></i><span x-text="filteredRecords.length"></span> task • semua kolom ditampilkan</span>
                        <span class="flex items-center gap-1.5 whitespace-nowrap"><i class="fa-solid fa-arrows-left-right text-slate-400"></i> Geser tabel ke kanan untuk detail lainnya</span>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-max w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-slate-50 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                                <th class="p-3.5 sticky left-0 z-20 bg-slate-50 shadow-[inset_-1px_0_0_0_#e2e8f0]">Task ID</th>
                                <th class="p-3.5">Date Issue</th>
                                <th class="p-3.5">Target Date</th>
                                <th class="p-3.5">Site</th>
                                <th class="p-3.5">Device</th>
                                <th class="p-3.5">Category</th>
                                <th class="p-3.5">Technical Category</th>
                                <th class="p-3.5">Description</th>
                                <th class="p-3.5">Action Plan</th>
                                <th class="p-3.5">Action Taken</th>
                                <th class="p-3.5">PIC</th>
                                <th class="p-3.5">Status</th>
                                <th class="p-3.5">Critical</th>
                                <th class="p-3.5">Solved Date</th>
                                <th class="p-3.5">Day Progress</th>
                                <th class="p-3.5">Month</th>
                                <th class="p-3.5">Year</th>
                                <th class="p-3.5">Remarks</th>
                                <th class="p-3.5">Data Quality</th>
                                <th class="p-3.5 text-right sticky right-0 z-20 bg-slate-50 shadow-[inset_1px_0_0_0_#e2e8f0]">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 text-sm">
                            <template x-for="r in filteredRecords" :key="r['TASK ID']">
                                <tr class="hover:bg-slate-50 transition group">
                                    <td class="p-3.5 font-mono text-xs font-bold text-blue-600 sticky left-0 z-10 bg-white group-hover:bg-slate-50 shadow-[inset_-1px_0_0_0_#e2e8f0] whitespace-nowrap" x-text="r['TASK ID']"></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" :title="formatDateLong(r['DATE ISSUE'])" x-text="formatDate(r['DATE ISSUE'])"></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" :title="formatDateLong(r['TARGET DATE'])" x-text="formatDate(r['TARGET DATE'])"></td>
                                    <td class="p-3.5 font-semibold text-slate-800 whitespace-nowrap" x-text="r.Site"></td>
                                    <td class="p-3.5 text-xs text-slate-500 whitespace-nowrap" x-text="r.DEVICE"></td>
                                    <td class="p-3.5"><span class="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-medium whitespace-nowrap" x-text="r.CATEGORY"></span></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" x-text="r['TECHNICAL CATEGORY']"></td>
                                    <td class="p-3.5"><div class="font-medium text-slate-800 max-w-[240px] truncate" :title="r['TASK DESCRIPTION']" x-text="r['TASK DESCRIPTION']"></div></td>
                                    <td class="p-3.5"><div class="text-xs text-slate-600 max-w-[200px] truncate" :title="r['ACTION PLAN']" x-text="r['ACTION PLAN']"></div></td>
                                    <td class="p-3.5"><div class="text-xs text-slate-600 max-w-[200px] truncate" :title="r['ACTION TAKEN']" x-text="r['ACTION TAKEN']"></div></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" x-text="r.PIC"></td>
                                    <td class="p-3.5"><span class="px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap" :class="r.STATUS === 'DONE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'" x-text="r.STATUS"></span></td>
                                    <td class="p-3.5"><span class="px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap" :class="r['CRITICAL ISSUE? (YES/NO)'] === 'YES' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-slate-100 text-slate-500'" x-text="r['CRITICAL ISSUE? (YES/NO)']"></span></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" :title="formatDateLong(r['SOLVED DATE'])" x-text="formatDate(r['SOLVED DATE'])"></td>
                                    <td class="p-3.5 text-xs font-bold text-blue-600 whitespace-nowrap" x-text="r['DAY PROGRESS']"></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" x-text="r.MONTH"></td>
                                    <td class="p-3.5 text-xs text-slate-600 whitespace-nowrap" x-text="r.YEAR"></td>
                                    <td class="p-3.5"><div class="text-xs text-slate-600 max-w-[200px] truncate" :title="r.REMARKS" x-text="r.REMARKS"></div></td>
                                    <td class="p-3.5"><span class="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[11px] whitespace-nowrap" x-text="r['DATA QUALITY']"></span></td>
                                    <td class="p-3.5 text-right space-x-1 sticky right-0 z-10 bg-white group-hover:bg-slate-50 shadow-[inset_1px_0_0_0_#e2e8f0]">
                                        <button @click="editRecord(r)" title="Edit task" aria-label="Edit task" class="p-1.5 bg-slate-50 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition"><i class="fa-solid fa-pen text-[11px]"></i></button>
                                        <button @click="deleteRecord(r['TASK ID'])" title="Hapus task" aria-label="Hapus task" class="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"><i class="fa-solid fa-trash text-[11px]"></i></button>
                                    </td>
                                </tr>
                            </template>
                            <tr x-show="filteredRecords.length === 0">
                                <td colspan="20" class="p-10 text-center text-slate-400">
                                    <i class="fa-solid fa-inbox text-2xl mb-2 block"></i>
                                    <span class="text-sm" x-text="records.length === 0 ? 'Belum ada task. Klik Tambah Task untuk mulai.' : 'Tidak ada task yang cocok dengan pencarian / filter.'"></span>
                                </td>
                            </tr>
                        </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </main>
`;



