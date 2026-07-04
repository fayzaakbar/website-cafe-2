// Global state
let allProducts = [];
let cart = JSON.parse(localStorage.getItem('cafe_cart')) || [];
let appSettings = {};

document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });

    // Mobile menu toggle
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                navLinks.classList.remove('active');
            }
        });
    }

    fetchData();
    initCartUI();
});

async function fetchData() {
    const menuGrid = document.getElementById('menu-grid');
    const galleryGrid = document.getElementById('gallery-grid');
    const contactMap = document.getElementById('contact-map');
    const waLink = document.getElementById('wa-link');

    try {
        let responseData = JSON.parse(localStorage.getItem('cafe_appData'));
        
        if (!responseData) {
            const response = await fetch('api/data.json'); 
            const result = await response.json();
            responseData = result.status === 'success' ? result.data : result;
            localStorage.setItem('cafe_appData', JSON.stringify(responseData));
        }

        if (responseData) {
            if (responseData.products) {
                allProducts = responseData.products;
                if (menuGrid) renderProducts(allProducts, menuGrid);
            }
            if (galleryGrid && responseData.gallery) {
                renderGallery(responseData.gallery, galleryGrid);
            }
            if (responseData.settings) {
                appSettings = responseData.settings;
                if (contactMap && appSettings.map_url) {
                    contactMap.src = appSettings.map_url;
                }
                if (waLink && appSettings.wa_number) {
                    waLink.dataset.number = appSettings.wa_number;
                }
            }
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

function renderGallery(gallery, container) {
    container.innerHTML = '';
    gallery.forEach(img => {
        container.innerHTML += `
            <div class="gallery-item">
                <img src="${img.url}" alt="${img.caption}" loading="lazy">
                <div class="gallery-caption">${img.caption}</div>
            </div>
        `;
    });
}

function renderProducts(products, container) {
    container.innerHTML = '';
    products.forEach(p => {
        container.innerHTML += `
            <div class="product-card">
                <div class="card-img-wrap">
                    <span class="category-tag">${p.category}</span>
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <div class="card-content">
                    <h3 class="card-title">${p.name}</h3>
                    <p class="card-desc">${p.description}</p>
                    <div class="card-footer">
                        <span class="price">Rp ${p.price.toLocaleString('id-ID')}</span>
                        <button class="btn-add" title="Add to order" onclick="addToCart(${p.id})">+</button>
                    </div>
                </div>
            </div>
        `;
    });
    // Add loaded class for animation
    setTimeout(() => {
        container.querySelectorAll('.product-card').forEach((card, i) => {
            setTimeout(() => card.classList.add('loaded'), i * 100);
        });
    }, 100);
}

/* =========================================
   CART LOGIC
========================================= */

function initCartUI() {
    const btnCart = document.getElementById('btn-cart');
    const overlay = document.getElementById('cart-overlay');
    const sidebar = document.getElementById('cart-sidebar');
    const closeBtn = document.getElementById('close-cart');
    const checkoutBtn = document.getElementById('btn-checkout');

    if (btnCart && overlay && sidebar && closeBtn) {
        btnCart.addEventListener('click', () => {
            overlay.classList.add('active');
            sidebar.classList.add('active');
        });

        const closeFunc = () => {
            overlay.classList.remove('active');
            sidebar.classList.remove('active');
        };

        closeBtn.addEventListener('click', closeFunc);
        overlay.addEventListener('click', closeFunc);
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkoutOrder);
    }

    updateCartUI();
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty: 1
        });
    }

    saveCart();
    
    // Auto-open cart when an item is added
    const overlay = document.getElementById('cart-overlay');
    const sidebar = document.getElementById('cart-sidebar');
    if(overlay && sidebar) {
        overlay.classList.add('active');
        sidebar.classList.add('active');
    }
}

function changeQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }
    saveCart();
}

function saveCart() {
    localStorage.setItem('cafe_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const itemsContainer = document.getElementById('cart-items');
    const totalPriceEl = document.getElementById('cart-total-price');

    if (!itemsContainer || !totalPriceEl) return;

    let totalQty = 0;
    let totalPrice = 0;

    itemsContainer.innerHTML = '';

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<div class="cart-empty">Your cart is empty.</div>';
    } else {
        cart.forEach(item => {
            totalQty += item.qty;
            totalPrice += item.price * item.qty;

            itemsContainer.innerHTML += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</div>
                        <div class="cart-item-controls">
                            <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    if (badge) {
        if (totalQty > 0) {
            badge.innerText = `(${totalQty})`;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }

    totalPriceEl.innerText = `Rp ${totalPrice.toLocaleString('id-ID')}`;
}

function checkoutOrder() {
    if (cart.length === 0) {
        alert("Keranjang belanja Anda kosong!");
        return;
    }

    const customerName = document.getElementById('customer-name')?.value.trim();
    if (!customerName) {
        alert("Mohon masukkan nama Anda sebelum checkout.");
        document.getElementById('customer-name')?.focus();
        return;
    }

    let totalPrice = 0;
    const orderItems = [];

    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        totalPrice += itemTotal;
        
        orderItems.push({
            id: item.id,
            name: item.name,
            qty: item.qty,
            price: item.price
        });
    });

    // Save order to local storage for demo
    const orderData = {
        id: Date.now(),
        customer_name: customerName,
        items: orderItems,
        total: totalPrice,
        status: 'Pending',
        date: new Date().toLocaleString('id-ID')
    };

    let appData = JSON.parse(localStorage.getItem('cafe_appData'));
    if (!appData) appData = { orders: [] };
    if (!appData.orders) appData.orders = [];
    
    appData.orders.push(orderData);
    localStorage.setItem('cafe_appData', JSON.stringify(appData));

    // Clear cart after successful order
    cart = [];
    saveCart();
    document.getElementById('customer-name').value = '';
    
    alert("Pesanan berhasil dibuat! Silakan tunggu pesanan Anda atau bayar di kasir.");
    
    const overlay = document.getElementById('cart-overlay');
    const sidebar = document.getElementById('cart-sidebar');
    if(overlay) overlay.classList.remove('active');
    if(sidebar) sidebar.classList.remove('active');
}
