module.exports = `
                exportCSV() {
                    if(this.records.length === 0) { alert('Tidak ada data'); return; }
                    const headers = Object.keys(this.records[0]);
                    let csv = headers.join(',') + '\\n';
                    this.records.forEach(r => {
                        csv += headers.map(h => {
                            let v = r[h] || '';
                            // Tanggal di CSV juga DD/MM/YYYY (bukan MM/DD/YYYY)
                            if (v && (h === 'DATE ISSUE' || h === 'TARGET DATE' || h === 'SOLVED DATE')) v = this.formatDate(v);
                            if(typeof v === 'string' && (v.includes(',') || v.includes('"'))) v = '"' + v.replace(/"/g, '""') + '"';
                            return v;
                        }).join(',') + '\\n';
                    });
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'IT_Support_Records.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                    this.notification = 'CSV berhasil di-export!';
                },
                get filteredRecords() {
                    let filtered = this.records.filter(r => {
                        const s = this.search.toLowerCase();
                        const matchS = !s || Object.values(r).some(v => String(v).toLowerCase().includes(s));
                        const matchSt = !this.filterStatus || r.STATUS === this.filterStatus;
                        
                        // Filter Tanggal
                        let matchDate = true;
                        if (this.dateStart || this.dateEnd) {
                            const issueDate = this.parseDate(r['DATE ISSUE']);
                            if (issueDate) {
                                if (this.dateStart) {
                                    const ds = new Date(this.dateStart);
                                    ds.setHours(0,0,0,0);
                                    if (issueDate < ds) matchDate = false;
                                }
                                if (this.dateEnd) {
                                    const de = new Date(this.dateEnd);
                                    de.setHours(23,59,59,999);
                                    if (issueDate > de) matchDate = false;
                                }
                            } else {
                                // Jika tidak ada tanggal, abaikan jika filter aktif
                                matchDate = false;
                            }
                        }
                        
                        return matchS && matchSt && matchDate;
                    });

                    // Sorting
                    filtered.sort((a, b) => {
                        const da = this.parseDate(a['DATE ISSUE']) || new Date(0);
                        const db = this.parseDate(b['DATE ISSUE']) || new Date(0);
                        return this.sortOrder === 'newest' ? db - da : da - db;
                    });

                    return filtered;
                }
            }
        }
    </script>
</body>
</html>
`;
