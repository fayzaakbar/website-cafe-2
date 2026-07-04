const API_URL = '../api/admin.php';
let appData = { settings: {}, products: [], gallery: [], orders: [] };

document.addEventListener('DOMContentLoaded', () => {
    const isDashboard = document.body.getAttribute('data-page') === 'dashboard';
    const token = localStorage.getItem('admin_token') || '';
    
    // Check Auth
    if (token) {
        if (!isDashboard) window.location.href = 'dashboard.html';
        else loadDashboardData();
    } else {
        if (isDashboard) window.location.href = 'index.html';
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData();
            fd.append('action', 'login');
            fd.append('username', document.getElementById('username').value);
            fd.append('password', document.getElementById('password').value);

            // Hardcode admin for demo
            if (document.getElementById('username').value === 'admin' && document.getElementById('password').value === 'admin123') {
                localStorage.setItem('admin_token', 'demo-token-123');
                window.location.href = 'dashboard.html';
            } else {
                const err = document.getElementById('loginError');
                err.innerText = 'Invalid username or password.';
                err.style.display = 'block';
            }
        });
    }

    // Logout
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('admin_token');
            window.location.href = 'index.html';
        });
    }

    // Product Form Submit
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('prod_id').value;
            const product = {
                id: id ? parseInt(id) : Date.now(),
                name: document.getElementById('prod_name').value,
                category: document.getElementById('prod_cat').value,
                price: parseInt(document.getElementById('prod_price').value),
                image: document.getElementById('prod_img').value,
                description: document.getElementById('prod_desc').value
            };

            if (id) {
                const idx = appData.products.findIndex(p => p.id === product.id);
                if (idx > -1) appData.products[idx] = product;
            } else {
                appData.products.push(product);
            }
            saveDataToServer();
            closeModals();
        });
    }

    // Gallery Form Submit
    const galleryForm = document.getElementById('galleryForm');
    if (galleryForm) {
        galleryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('gal_id').value;
            const image = {
                id: id ? parseInt(id) : Date.now(),
                url: document.getElementById('gal_url').value,
                caption: document.getElementById('gal_cap').value
            };

            if (id) {
                const idx = appData.gallery.findIndex(g => g.id === image.id);
                if (idx > -1) appData.gallery[idx] = image;
            } else {
                appData.gallery.push(image);
            }
            saveDataToServer();
            closeModals();
        });
    }
});

function loadDashboardData() {
    let data = localStorage.getItem('cafe_appData');
    if (!data) {
        fetch('../api/data.json')
            .then(res => res.json())
            .then(res => {
                appData = res.data || res;
                localStorage.setItem('cafe_appData', JSON.stringify(appData));
                renderDashboard();
            });
    } else {
        appData = JSON.parse(data);
        renderDashboard();
    }
}

function renderDashboard() {
    // Settings
    document.getElementById('wa_number').value = appData.settings?.wa_number || '';
    document.getElementById('map_url').value = appData.settings?.map_url || '';

    // Orders
    const oBody = document.getElementById('orderTableBody');
    if (oBody) {
        oBody.innerHTML = '';
        if (!appData.orders) appData.orders = [];
        appData.orders.forEach(o => {
            const itemsHtml = o.items.map(i => `${i.qty}x ${i.name}`).join('<br>');
            const statusColor = o.status === 'Completed' ? 'var(--primary-light)' : 'var(--accent-color)';
            
            oBody.innerHTML += `
                <tr>
                    <td>#${o.id}</td>
                    <td>${o.date}</td>
                    <td><strong>${o.customer_name}</strong></td>
                    <td style="font-size: 0.9rem; line-height: 1.4;">${itemsHtml}</td>
                    <td style="font-weight: 600;">Rp ${o.total.toLocaleString('id-ID')}</td>
                    <td><span style="color: ${statusColor}; font-weight: 600;">${o.status}</span></td>
                    <td>
                        ${o.status === 'Pending' ? `<button class="btn btn-sm btn-outline" style="margin-bottom: 5px; width: 100%; border-color: var(--primary-light); color: var(--primary-light);" onclick="completeOrder(${o.id})">Complete</button>` : ''}
                        <button class="btn btn-sm btn-danger" style="width: 100%;" onclick="deleteOrder(${o.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
    }

    // Products
    const pBody = document.getElementById('productTableBody');
    pBody.innerHTML = '';
    appData.products.forEach(p => {
        pBody.innerHTML += `
            <tr>
                <td><img src="${p.image}" class="preview"></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>Rp ${p.price.toLocaleString('id-ID')}</td>
                <td>
                    <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    // Gallery
    const gBody = document.getElementById('galleryTableBody');
    gBody.innerHTML = '';
    appData.gallery.forEach(g => {
        gBody.innerHTML += `
            <tr>
                <td><img src="${g.url}" class="preview"></td>
                <td>${g.caption}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteGallery(${g.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function saveDataToServer() {
    localStorage.setItem('cafe_appData', JSON.stringify(appData));
    renderDashboard();
    alert('Saved successfully (Local Demo)!');
}

function saveSettings() {
    if (!appData.settings) appData.settings = {};
    appData.settings.wa_number = document.getElementById('wa_number').value;
    appData.settings.map_url = document.getElementById('map_url').value;
    saveDataToServer();
}

function completeOrder(id) {
    if (confirm('Mark this order as completed?')) {
        const order = appData.orders.find(o => o.id === id);
        if (order) {
            order.status = 'Completed';
            saveDataToServer();
        }
    }
}

function deleteOrder(id) {
    if (confirm('Delete this order permanently?')) {
        appData.orders = appData.orders.filter(o => o.id !== id);
        saveDataToServer();
    }
}

function deleteProduct(id) {
    if (confirm('Delete this product?')) {
        appData.products = appData.products.filter(p => p.id !== id);
        saveDataToServer();
    }
}

function deleteGallery(id) {
    if (confirm('Delete this image?')) {
        appData.gallery = appData.gallery.filter(g => g.id !== id);
        saveDataToServer();
    }
}

function openProductModal(id = null) {
    document.getElementById('productForm').reset();
    document.getElementById('prod_id').value = '';
    document.getElementById('productModalTitle').innerText = 'Add Product';
    
    if (id) {
        const p = appData.products.find(x => x.id === id);
        if (p) {
            document.getElementById('productModalTitle').innerText = 'Edit Product';
            document.getElementById('prod_id').value = p.id;
            document.getElementById('prod_name').value = p.name;
            document.getElementById('prod_cat').value = p.category;
            document.getElementById('prod_price').value = p.price;
            document.getElementById('prod_img').value = p.image;
            document.getElementById('prod_desc').value = p.description;
        }
    }
    document.getElementById('productModal').classList.add('active');
}

function editProduct(id) {
    openProductModal(id);
}

function openGalleryModal() {
    document.getElementById('galleryForm').reset();
    document.getElementById('gal_id').value = '';
    document.getElementById('galleryModal').classList.add('active');
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}
