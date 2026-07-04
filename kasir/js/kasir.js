const API_URL = '../api/admin.php';
// Menggunakan token statis untuk tujuan demo kasir
const TOKEN = 'token-sip-savor-2026';
let appData = { orders: [] };

document.addEventListener('DOMContentLoaded', () => {
    // Cek auth
    if (localStorage.getItem('kasir_logged_in') !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    loadData();

    // Logout
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('kasir_logged_in');
            window.location.href = 'index.html';
        });
    }
});

function loadData() {
    const btn = document.querySelector('button[onclick="loadData()"]');
    if (btn) btn.innerText = 'Refreshing...';

    let data = localStorage.getItem('cafe_appData');
    if (!data) {
        fetch('../api/data.json')
            .then(res => res.json())
            .then(res => {
                appData = res.data || res;
                localStorage.setItem('cafe_appData', JSON.stringify(appData));
                if (btn) btn.innerText = 'Refresh Data';
                renderKasir();
            })
            .catch(err => {
                if (btn) btn.innerText = 'Refresh Data';
                console.error('Network error:', err);
            });
    } else {
        appData = JSON.parse(data);
        if (btn) btn.innerText = 'Refresh Data';
        renderKasir();
    }
}

function renderKasir() {
    const pendingBody = document.getElementById('pendingOrderTableBody');
    const completedBody = document.getElementById('completedOrderTableBody');
    if (!pendingBody || !completedBody) return;
    
    pendingBody.innerHTML = '';
    completedBody.innerHTML = '';
    if (!appData.orders) appData.orders = [];
    
    let totalOrders = 0;
    let completedOrdersCount = 0;
    let totalRevenue = 0;

    appData.orders.forEach(o => {
        totalOrders++;
        if (o.status === 'Completed') {
            completedOrdersCount++;
            totalRevenue += o.total;
        }

        const itemsHtml = o.items.map(i => `${i.qty}x ${i.name}`).join('<br>');
        
        if (o.status === 'Pending') {
            pendingBody.innerHTML += `
                <tr>
                    <td>#${o.id}</td>
                    <td>${o.date}</td>
                    <td><strong>${o.customer_name}</strong></td>
                    <td style="font-size: 0.9rem; line-height: 1.4;">${itemsHtml}</td>
                    <td style="font-weight: 600;">Rp ${o.total.toLocaleString('id-ID')}</td>
                    <td><span style="color: var(--accent-color); font-weight: 600;">${o.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" style="margin-bottom: 5px; width: 100%; border-color: var(--primary-light); color: var(--primary-light);" onclick="completeOrder(${o.id})">Selesaikan</button>
                        <button class="btn btn-sm btn-outline" style="width: 100%;" onclick="printStruk(${o.id})">Cetak Struk</button>
                    </td>
                </tr>
            `;
        } else {
            completedBody.innerHTML += `
                <tr>
                    <td>#${o.id}</td>
                    <td>${o.date}</td>
                    <td><strong>${o.customer_name}</strong></td>
                    <td style="font-size: 0.9rem; line-height: 1.4;">${itemsHtml}</td>
                    <td style="font-weight: 600;">Rp ${o.total.toLocaleString('id-ID')}</td>
                    <td><span style="color: var(--primary-light); font-weight: 600;">${o.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline" style="width: 100%;" onclick="printStruk(${o.id})">Cetak Struk</button>
                    </td>
                </tr>
            `;
        }
    });

    // Update recap
    document.getElementById('totalOrders').innerText = totalOrders;
    document.getElementById('completedOrders').innerText = completedOrdersCount;
    document.getElementById('totalRevenue').innerText = 'Rp ' + totalRevenue.toLocaleString('id-ID');
}

function completeOrder(id) {
    if (confirm('Tandai pesanan ini sebagai selesai?')) {
        const order = appData.orders.find(o => o.id === id);
        if (order) {
            order.status = 'Completed';
            saveDataToServer();
        }
    }
}

function saveDataToServer() {
    localStorage.setItem('cafe_appData', JSON.stringify(appData));
    renderKasir();
}

function printStruk(id) {
    const order = appData.orders.find(o => o.id === id);
    if (!order) return;

    const printArea = document.getElementById('printArea');
    if (!printArea) return;

    let itemsHtml = '';
    order.items.forEach(i => {
        itemsHtml += `
            <tr>
                <td colspan="2">
                    <span class="struk-item-name">${i.name}</span>
                </td>
            </tr>
            <tr>
                <td>${i.qty} x ${i.price.toLocaleString('id-ID')}</td>
                <td style="text-align: right;">${(i.qty * i.price).toLocaleString('id-ID')}</td>
            </tr>
        `;
    });

    const d = new Date(order.date);
    let dateStr = order.date; // fallback
    if (!isNaN(d)) {
        dateStr = d.toLocaleDateString('id-ID') + ' ' + d.toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'});
    }

    printArea.innerHTML = `
        <div class="struk-header">
            <h2>SIP & SAVOR</h2>
            <p>Premium Coffeehouse</p>
            <p>Jl. Sudirman No. 123, Jakarta</p>
            <p>Telp: 0812-3456-7890</p>
        </div>
        <div class="struk-info">
            <div><strong>No. Order:</strong> #${order.id}</div>
            <div><strong>Tanggal:</strong> ${dateStr}</div>
            <div><strong>Kasir:</strong> Admin</div>
            <div><strong>Pelanggan:</strong> ${order.customer_name}</div>
        </div>
        <table class="struk-table">
            ${itemsHtml}
        </table>
        <div class="struk-totals">
            <table>
                <tr class="struk-total-row">
                    <td>TOTAL</td>
                    <td style="text-align: right;">Rp ${order.total.toLocaleString('id-ID')}</td>
                </tr>
                <tr>
                    <td>Status</td>
                    <td style="text-align: right;">${order.status === 'Completed' ? 'LUNAS' : 'BELUM LUNAS'}</td>
                </tr>
            </table>
        </div>
        <div class="struk-footer">
            <p>Terima kasih atas kunjungan Anda!</p>
            <p>IG: @sipandsavor</p>
            <p>--- Harap simpan struk ini ---</p>
        </div>
    `;

    // Beri sedikit jeda agar DOM terupdate sebelum memanggil print
    setTimeout(() => {
        window.print();
    }, 100);
}
