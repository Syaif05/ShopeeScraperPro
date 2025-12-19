/**
 * SHOPEE AFFILIATE SCRAPER PRO - V4 (Ultimate HTML Dashboard)
 */

class ShopeeScraper {
    constructor() {
        this.rootId = 'sas-shadow-root';
        this.shadowRoot = null;
        this.isScraping = false;
        this.isPaused = false;
        this.scrapedData = new Map();
        this.currentPage = 1;
        this.isOpen = false;
        this.selectors = { container: null, nextBtn: null };
        
        if (window.self !== window.top) return;
        this.init();
    }

    async init() {
        const stored = await chrome.storage.local.get(['sas_selectors']);
        if (stored.sas_selectors) this.selectors = stored.sas_selectors;
        this.createShadowDOM();
        this.bindEvents();
    }

    createShadowDOM() {
        if (document.getElementById(this.rootId)) return;
        const host = document.createElement('div');
        host.id = this.rootId;
        document.body.appendChild(host);
        this.shadowRoot = host.attachShadow({ mode: 'open' });

        const linkElem = document.createElement('link');
        linkElem.setAttribute('rel', 'stylesheet');
        linkElem.setAttribute('href', chrome.runtime.getURL('style.css'));
        this.shadowRoot.appendChild(linkElem);

        const toggleBtn = document.createElement('div');
        toggleBtn.className = 'sas-toggle-btn';
        toggleBtn.innerText = 'S';
        toggleBtn.id = 'sas-main-toggle';
        this.shadowRoot.appendChild(toggleBtn);

        const wrapper = document.createElement('div');
        wrapper.className = 'sas-container';
        wrapper.innerHTML = `
            <div class="sas-header">
                <div class="sas-title">🛍️ Shopee Scraper Pro</div>
                <div class="sas-controls-top"><button id="btn-hide">_</button></div>
            </div>
            <div class="sas-content">
                <div class="sas-section">
                    <div class="sas-stats">
                        <div class="stat-box"><div class="stat-val" id="stat-total">0</div><div class="stat-label">Produk</div></div>
                        <div class="stat-box"><div class="stat-val" id="stat-est">Rp. 0</div><div class="stat-label">Est. Komisi</div></div>
                    </div>
                </div>
                <div class="sas-section">
                    <div class="section-title">1. Konfigurasi</div>
                    <div class="btn-group">
                        <button class="btn" id="btn-set-prod">🎯 Set Produk</button>
                        <button class="btn" id="btn-set-next">➡️ Set Next</button>
                    </div>
                </div>
                <div class="sas-section">
                    <div class="section-title">2. Kontrol</div>
                    <div class="btn-group">
                        <button class="btn btn-primary" id="btn-start">▶ Start</button>
                        <button class="btn" id="btn-pause">⏸ Pause</button>
                        <button class="btn btn-stop" id="btn-stop">⏹ Stop</button>
                    </div>
                </div>
                <div class="sas-section">
                    <div class="section-title">3. Data</div>
                    <button class="btn btn-primary" id="btn-preview" style="width:100%">👁️ Preview & Download</button>
                </div>
                <div class="sas-console" id="console-log"><div class="log-entry">Siap...</div></div>
                <div class="sas-table-preview">
                    <table id="preview-table"><thead><tr><th>Img</th><th>Nama</th><th>Harga</th></tr></thead><tbody></tbody></table>
                </div>
            </div>
            <div class="sas-modal-overlay" id="modal-overlay">
                <div class="sas-modal-content" id="modal-content">
                    <div class="modal-header" id="modal-header">
                        <h2 style="margin:0; font-size:16px;">Hasil Scrape (Dapat Di-resize)</h2>
                        <button class="btn btn-stop" id="modal-close" style="width:auto; padding:5px 15px;">Tutup</button>
                    </div>
                    <div class="modal-body">
                        <table class="full-table" id="full-export-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Nama Produk</th>
                                    <th>Harga</th>
                                    <th>Komisi %</th>
                                    <th>Penghasilan</th>
                                    <th>Terjual</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div class="modal-footer">
                        <button class="btn" id="btn-csv">Download CSV</button>
                        <button class="btn btn-primary" id="btn-html">Download Ultimate HTML</button>
                    </div>
                </div>
            </div>
            <div class="sas-toast" id="sas-toast">Notifikasi</div>
        `;
        this.shadowRoot.appendChild(wrapper);
    }

    bindEvents() {
        const $ = (id) => this.shadowRoot.getElementById(id);
        $('sas-main-toggle').onclick = () => this.toggleUI();
        $('btn-hide').onclick = () => this.toggleUI();
        $('btn-set-prod').onclick = () => this.activateSelectorMode('product');
        $('btn-set-next').onclick = () => this.activateSelectorMode('next');
        $('btn-start').onclick = () => this.startScraping();
        $('btn-pause').onclick = () => { this.isPaused = !this.isPaused; this.log(this.isPaused ? "Paused" : "Resumed", 'warn'); };
        $('btn-stop').onclick = () => { this.isScraping = false; this.log("Stopped.", 'error'); };
        $('btn-preview').onclick = () => this.openPreviewModal();
        $('modal-close').onclick = () => $('modal-overlay').classList.remove('active');
        $('btn-csv').onclick = () => this.exportCSV();
        $('btn-html').onclick = () => this.exportHTML();
        this.makeDraggable($('modal-content'), $('modal-header'));
    }

    toggleUI() {
        const container = this.shadowRoot.querySelector('.sas-container');
        this.isOpen = !this.isOpen;
        if(this.isOpen) container.classList.add('active'); else container.classList.remove('active');
    }

    makeDraggable(elmnt, handle) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        handle.onmousedown = dragMouseDown;
        function dragMouseDown(e) {
            e.preventDefault();
            pos3 = e.clientX; pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
            pos3 = e.clientX; pos4 = e.clientY;
            elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
            elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
            elmnt.style.position = "absolute"; 
            elmnt.style.transform = "none";
        }
        function closeDragElement() { document.onmouseup = null; document.onmousemove = null; }
    }

    activateSelectorMode(type) {
        this.toggleUI();
        const overlay = document.createElement('div');
        overlay.style.cssText = `position:fixed; top:0; left:0; width:100%; height:100%; z-index:2147483640; cursor:crosshair; background: rgba(0,0,0,0.1);`;
        document.body.appendChild(overlay);
        const clickHandler = (e) => {
            e.preventDefault(); e.stopPropagation();
            overlay.remove(); setTimeout(() => this.toggleUI(), 300);
            const target = document.elementFromPoint(e.clientX, e.clientY);
            if(!target) return;
            if (type === 'product') {
                this.detectProductContainer(target);
            } else {
                this.selectors.nextBtn = this.generateSelector(target);
                this.showToast('Next Button Saved!', 'success');
            }
            chrome.storage.local.set({ sas_selectors: this.selectors });
        };
        overlay.addEventListener('click', clickHandler);
    }

    generateSelector(el) {
        if (el.id) return `#${el.id}`;
        if (el.className && typeof el.className === 'string' && el.className.trim()) {
            const classes = el.className.split(' ').filter(c => !c.match(/hover|active|focus/));
            return '.' + classes.join('.');
        }
        return el.tagName.toLowerCase();
    }

    detectProductContainer(target) {
        let current = target;
        for(let i=0; i<6; i++) {
            if(!current || current === document.body) break;
            const parent = current.parentNode;
            if(parent) {
                const siblings = Array.from(parent.children).filter(c => c.tagName === current.tagName);
                if (siblings.length > 2) {
                    this.selectors.container = this.generateSelector(current);
                    this.showToast(`Grid Detected: ${this.selectors.container}`, 'success');
                    return;
                }
            }
            current = current.parentElement;
        }
        this.selectors.container = this.generateSelector(target);
        this.showToast('Manual Container Set', 'warn');
    }

    async startScraping() {
        if (!this.selectors.container) return this.showToast("Set Product first!", 'error');
        this.isScraping = true; this.isPaused = false;
        while (this.isScraping) {
            if (this.isPaused) { await this.sleep(1000); continue; }
            await this.autoScroll();
            const count = this.extractData();
            this.showToast(`Page ${this.currentPage}: ${count} items`);
            if (!this.selectors.nextBtn) break;
            const success = await this.clickNext();
            if (!success) break;
            this.currentPage++; this.updateStats(); await this.sleep(3000);
        }
        this.isScraping = false; this.showToast('Scraping Done!', 'success');
        this.openPreviewModal();
    }

    async autoScroll() {
        return new Promise(resolve => {
            let totalHeight = 0;
            const timer = setInterval(() => {
                window.scrollBy(0, 400); totalHeight += 400;
                if (totalHeight >= document.body.scrollHeight || !this.isScraping) { clearInterval(timer); resolve(); }
            }, 200);
        });
    }

    extractData() {
        const items = document.querySelectorAll(this.selectors.container);
        let newCount = 0;
        items.forEach(item => {
            try {
                const text = item.innerText || "";
                let price = 0;
                const priceMatch = text.match(/Rp\s?([0-9]{1,3}(?:\.[0-9]{3})*)/); 
                if (priceMatch) price = parseInt(priceMatch[1].replace(/\./g, ''));
                
                let commissionPct = 0;
                const comMatch = text.match(/(?:Komisi|Commission)(?:\shingga)?\s?(\d+(?:[.,]\d+)?)%/i);
                if (comMatch) commissionPct = parseFloat(comMatch[1].replace(',', '.'));
                const earning = price * (commissionPct / 100);

                let soldRaw = "0";
                const soldMatch = text.match(/(\d+(?:[.,]\d+)?)\s?(RB|JT|K|Sold|Terjual)/i);
                if (soldMatch) {
                    let num = parseFloat(soldMatch[1].replace(',', '.'));
                    const unit = soldMatch[2].toUpperCase();
                    if (unit.includes('RB') || unit.includes('K')) num *= 1000;
                    if (unit.includes('JT')) num *= 1000000;
                    soldRaw = Math.floor(num).toString(); // Simpan string asli di data jika mau, tapi kita simpan angka murni juga
                }
                const soldDisplay = soldMatch ? soldMatch[0] : "0 Terjual";
                const soldNum = parseInt(soldRaw);

                const imgEl = item.querySelector('img');
                const img = imgEl ? (imgEl.getAttribute('src') || imgEl.getAttribute('data-src')) : '';
                const linkEl = item.querySelector('a');
                const url = linkEl ? linkEl.href : '';
                
                let name = "";
                const nameEl = item.querySelector('.name, .title, h3, h4'); 
                if(nameEl) name = nameEl.innerText.trim();
                else name = text.split('\n')[0].substring(0, 100);

                if (price > 0 && !this.scrapedData.has(url)) {
                    const data = { name, price, commission: commissionPct, earning, sold: soldDisplay, soldNum, image: img, url };
                    this.scrapedData.set(url, data);
                    this.addToSmallPreview(data);
                    newCount++;
                }
            } catch (e) { }
        });
        return newCount;
    }

    async clickNext() {
        const btn = document.querySelector(this.selectors.nextBtn);
        if(!btn) return false;
        const oldFirst = document.querySelector(this.selectors.container)?.innerText;
        btn.click();
        for(let i=0; i<20; i++) {
            await this.sleep(1000);
            const newFirst = document.querySelector(this.selectors.container)?.innerText;
            if(newFirst !== oldFirst) return true;
        }
        return false;
    }

    formatMoney(num) { return "Rp. " + Math.floor(num).toLocaleString('id-ID'); }

    addToSmallPreview(d) {
        const tbody = this.shadowRoot.querySelector('#preview-table tbody');
        if(tbody.children.length > 10) tbody.lastChild.remove();
        const tr = document.createElement('tr');
        tr.innerHTML = `<td><img src="${d.image}"></td><td>${d.name.substring(0,15)}..</td><td>${this.formatMoney(d.price)}</td>`;
        tbody.prepend(tr);
        this.updateStats();
    }

    updateStats() {
        const total = this.scrapedData.size;
        let totalEst = 0;
        this.scrapedData.forEach(v => totalEst += v.earning);
        this.shadowRoot.getElementById('stat-total').innerText = total;
        this.shadowRoot.getElementById('stat-est').innerText = this.formatMoney(totalEst);
    }

    openPreviewModal() {
        const tbody = this.shadowRoot.querySelector('#full-export-table tbody');
        tbody.innerHTML = '';
        this.scrapedData.forEach(d => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${d.image}" width="50"></td>
                <td class="wrap-text">${d.name}</td>
                <td>${this.formatMoney(d.price)}</td>
                <td><span style="color:blue; font-weight:bold">${d.commission}%</span></td>
                <td><span style="color:green; font-weight:bold">${this.formatMoney(d.earning)}</span></td>
                <td>${d.sold}</td>
            `;
            tbody.appendChild(tr);
        });
        this.shadowRoot.getElementById('modal-overlay').classList.add('active');
    }

    exportCSV() {
        if(this.scrapedData.size === 0) return this.showToast('Data kosong!', 'error');
        const bom = "\uFEFF";
        let csv = bom + "Nama,Harga,Komisi(%),Penghasilan,Terjual,Link Gambar,Link Produk\n";
        this.scrapedData.forEach(d => {
            csv += `"${d.name.replace(/"/g, '""')}",${d.price},${d.commission},${d.earning},${d.soldNum},"${d.image}","${d.url}"\n`;
        });
        this.downloadFile(csv, 'shopee_data.csv', 'text/csv');
    }

    exportHTML() {
        if(this.scrapedData.size === 0) return this.showToast('Data kosong!', 'error');
        const dataArr = Array.from(this.scrapedData.values());
        
        // --- ULTIMATE HTML REPORT TEMPLATE ---
        const html = `
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shopee Analytics Dashboard</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root { --primary: #007bff; --bg: #f3f4f6; --card: #ffffff; --text: #1f2937; }
        * { box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); margin: 0; padding: 20px; }
        .container { max-width: 1400px; margin: 0 auto; }
        
        /* Header */
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; background: var(--card); padding: 20px; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .header h1 { margin: 0; font-size: 24px; color: var(--primary); }
        .stats-row { display: flex; gap: 20px; }
        .stat-card { background: #eff6ff; padding: 10px 20px; border-radius: 8px; border: 1px solid #bfdbfe; }
        .stat-val { font-size: 18px; font-weight: 700; color: #1e40af; }
        .stat-lbl { font-size: 12px; color: #60a5fa; }

        /* Controls */
        .controls { display: flex; gap: 15px; margin-bottom: 20px; background: var(--card); padding: 15px; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); flex-wrap: wrap; }
        input { padding: 10px; border: 1px solid #e5e7eb; border-radius: 6px; width: 300px; font-size: 14px; }
        select { padding: 10px; border: 1px solid #e5e7eb; border-radius: 6px; }

        /* Table */
        .table-wrap { background: var(--card); border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); overflow: hidden; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f9fafb; padding: 15px; text-align: left; font-size: 12px; text-transform: uppercase; color: #6b7280; border-bottom: 1px solid #e5e7eb; cursor: pointer; user-select: none; }
        th:hover { background: #f3f4f6; color: var(--primary); }
        td { padding: 15px; border-bottom: 1px solid #f3f4f6; vertical-align: middle; font-size: 14px; }
        tr:hover { background: #f9fafb; }
        
        .img-thumb { width: 50px; height: 50px; border-radius: 6px; object-fit: cover; border: 1px solid #eee; }
        .price { font-family: monospace; font-weight: 600; color: #111; }
        .earning { color: #059669; font-weight: 700; background: #ecfdf5; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .com-badge { background: #eff6ff; color: #2563eb; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
        .sold-badge { color: #6b7280; font-size: 13px; }
        .link-btn { text-decoration: none; color: white; background: var(--primary); padding: 6px 12px; border-radius: 4px; font-size: 12px; transition: 0.2s; }
        .link-btn:hover { background: #0056b3; }
        
        /* Pagination */
        .pagination { margin-top: 20px; display: flex; justify-content: center; gap: 5px; }
        .pg-btn { padding: 8px 14px; border: 1px solid #e5e7eb; background: white; cursor: pointer; border-radius: 6px; }
        .pg-btn.active { background: var(--primary); color: white; border-color: var(--primary); }
        .pg-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    </style>
</head>
<body>

<div class="container">
    <div class="header">
        <div>
            <h1>📊 Laporan Shopee Affiliate</h1>
            <small style="color:#6b7280">Generated: ${new Date().toLocaleString('id-ID')}</small>
        </div>
        <div class="stats-row">
            <div class="stat-card">
                <div class="stat-val" id="total-item">0</div>
                <div class="stat-lbl">Total Produk</div>
            </div>
            <div class="stat-card">
                <div class="stat-val" id="total-potensi">Rp 0</div>
                <div class="stat-lbl">Potensi Komisi</div>
            </div>
        </div>
    </div>

    <div class="controls">
        <input type="text" id="search" placeholder="🔍 Cari nama produk...">
        <select id="sort-select" onchange="app.sort(this.value)">
            <option value="earning-desc">Penghasilan Tertinggi</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
            <option value="sold-desc">Terjual Terbanyak</option>
            <option value="name-asc">Nama A-Z</option>
        </select>
    </div>

    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th width="70">Gambar</th>
                    <th onclick="app.sort('name-asc')">Nama Produk ↕</th>
                    <th onclick="app.sort('price-desc')">Harga ↕</th>
                    <th onclick="app.sort('com-desc')">Komisi ↕</th>
                    <th onclick="app.sort('earning-desc')">Penghasilan ↕</th>
                    <th onclick="app.sort('sold-desc')">Terjual ↕</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody id="table-body"></tbody>
        </table>
    </div>
    
    <div class="pagination" id="pagination"></div>
</div>

<script>
    const rawData = ${JSON.stringify(dataArr)};
    
    class App {
        constructor(data) {
            this.data = data;
            this.filtered = [...data];
            this.page = 1;
            this.rows = 20;
            this.currentSort = 'earning-desc';
            
            // Initial calc
            document.getElementById('total-item').innerText = data.length;
            const totalCom = data.reduce((a,b) => a + b.earning, 0);
            document.getElementById('total-potensi').innerText = "Rp " + totalCom.toLocaleString('id-ID');
            
            document.getElementById('search').addEventListener('input', (e) => this.search(e.target.value));
            
            this.sort(this.currentSort);
        }

        search(q) {
            const low = q.toLowerCase();
            this.filtered = this.data.filter(d => d.name.toLowerCase().includes(low));
            this.page = 1;
            this.render();
            this.renderPagination();
        }

        sort(criteria) {
            this.currentSort = criteria;
            const [key, dir] = criteria.split('-'); // e.g., 'price' 'desc'
            
            this.filtered.sort((a, b) => {
                let valA, valB;
                
                if (key === 'price') { valA = a.price; valB = b.price; }
                else if (key === 'earning') { valA = a.earning; valB = b.earning; }
                else if (key === 'sold') { valA = a.soldNum; valB = b.soldNum; }
                else if (key === 'com') { valA = a.commission; valB = b.commission; }
                else { valA = a.name.toLowerCase(); valB = b.name.toLowerCase(); }

                if (valA < valB) return dir === 'asc' ? -1 : 1;
                if (valA > valB) return dir === 'asc' ? 1 : -1;
                return 0;
            });
            
            this.render();
            this.renderPagination();
        }

        fmtMoney(n) { return "Rp " + n.toLocaleString('id-ID'); }

        render() {
            const tbody = document.getElementById('table-body');
            tbody.innerHTML = '';
            
            const start = (this.page - 1) * this.rows;
            const pageData = this.filtered.slice(start, start + this.rows);
            
            if(pageData.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:20px;">Tidak ada data ditemukan</td></tr>';
                return;
            }

            pageData.forEach(d => {
                const tr = document.createElement('tr');
                tr.innerHTML = \`
                    <td><img src="\${d.image}" class="img-thumb" loading="lazy"></td>
                    <td><div style="font-weight:500; max-width:400px;">\${d.name}</div></td>
                    <td class="price">\${this.fmtMoney(d.price)}</td>
                    <td><span class="com-badge">\${d.commission}%</span></td>
                    <td><span class="earning">\${this.fmtMoney(d.earning)}</span></td>
                    <td><span class="sold-badge">\${d.sold}</span></td>
                    <td><a href="\${d.url}" target="_blank" class="link-btn">Buka</a></td>
                \`;
                tbody.appendChild(tr);
            });
        }

        renderPagination() {
            const div = document.getElementById('pagination');
            div.innerHTML = '';
            const totalPages = Math.ceil(this.filtered.length / this.rows);
            
            if(totalPages <= 1) return;
            
            // Prev
            const prev = document.createElement('button');
            prev.innerText = 'Prev'; prev.className = 'pg-btn';
            prev.disabled = this.page === 1;
            prev.onclick = () => { this.page--; this.render(); this.renderPagination(); window.scrollTo(0,0); };
            div.appendChild(prev);

            // Page info
            const span = document.createElement('span');
            span.style.padding = '10px';
            span.innerText = \`Hal \${this.page} dari \${totalPages}\`;
            div.appendChild(span);

            // Next
            const next = document.createElement('button');
            next.innerText = 'Next'; next.className = 'pg-btn';
            next.disabled = this.page === totalPages;
            next.onclick = () => { this.page++; this.render(); this.renderPagination(); window.scrollTo(0,0); };
            div.appendChild(next);
        }
    }

    const app = new App(rawData);
</script>
</body>
</html>`;
        
        this.downloadFile(html, 'Shopee_Dashboard_Report.html', 'text/html');
    }

    downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        this.showToast('Download Berhasil!', 'success');
    }

    log(msg, type='info') {
        const el = this.shadowRoot.getElementById('console-log');
        const div = document.createElement('div');
        div.className = 'log-entry'; div.style.color = type === 'error' ? 'red' : (type === 'warn' ? 'orange' : '#00ff00');
        div.innerText = `> ${msg}`;
        el.appendChild(div); el.scrollTop = el.scrollHeight;
    }

    showToast(msg, type='info') {
        const t = this.shadowRoot.getElementById('sas-toast'); t.innerText = msg;
        t.style.border = type === 'error' ? '1px solid red' : '1px solid #007bff';
        t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3000);
    }
    sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
}

new ShopeeScraper();