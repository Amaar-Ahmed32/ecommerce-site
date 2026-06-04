// --- Complete Immutable Memory State Data Store ---
const PRODUCTS = [
    { id: 1, name: "NeonX Headset V2", price: 189.99, category: "audio", featured: true, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=60", desc: "Studio-grade soundscapes paired with ultra-low latency wireless architecture." },
    { id: 2, name: "CyberCore Keyboard", price: 149.99, category: "peripherals", featured: true, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=300&auto=format&fit=crop&q=60", desc: "Hot-swappable mechanical keys tuned for tactical responsive speed profiles." },
    { id: 3, name: "Quantum NVMe 2TB", price: 210.00, category: "storage", featured: true, image: "https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=300&auto=format&fit=crop&q=60", desc: "7400MB/s blistering execution read profiles optimizing development compile cycles." },
    { id: 4, name: "Apex Grip Mouse", price: 89.50, category: "peripherals", featured: false, image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=300&auto=format&fit=crop&q=60", desc: "Sub-milligram dynamic stabilization tracking module array." }
];

// --- Persistent Global Storage Handlers ---
let cart = JSON.parse(localStorage.getItem('NEON_TECH_CART')) || [];

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    if (document.getElementById('featured-products')) renderFeatured();
    if (document.getElementById('shop-products')) renderShop(PRODUCTS);
    if (document.getElementById('product-detail-container')) renderDetailView();
    if (document.getElementById('cart-items-container')) renderCartPage();
    
    setupEventListeners();
});

function setupEventListeners() {
    const search = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    
    if (search) search.addEventListener('input', runFilters);
    if (categoryFilter) categoryFilter.addEventListener('change', runFilters);
}

// --- Render Operations Engine ---
function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        countEl.textContent = cart.reduce((acc, curr) => acc + curr.qty, 0);
    }
    localStorage.setItem('NEON_TECH_CART', JSON.stringify(cart));
}

function createProductCard(product) {
    return `
        <div class="product-card card">
            <div class="product-img-wrapper" style="cursor:pointer;" onclick="viewProduct(${product.id})">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <h4>${product.name}</h4>
            <div class="product-meta">
                <span class="price">$${product.price.toFixed(2)}</span>
                <button class="btn btn-primary" onclick="addToCart(${product.id})"><i class="fas fa-plus"></i></button>
            </div>
        </div>
    `;
}

function renderFeatured() {
    const target = document.getElementById('featured-products');
    target.innerHTML = PRODUCTS.filter(p => p.featured).map(createProductCard).join('');
}

function renderShop(productsList) {
    const target = document.getElementById('shop-products');
    target.innerHTML = productsList.length ? productsList.map(createProductCard).join('') : `<p class="grid-empty">No equipment matches query parameters.</p>`;
}

function runFilters() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const cat = document.getElementById('category-filter').value;
    
    const matched = PRODUCTS.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(query);
        const matchesCat = (cat === 'all' || p.category === cat);
        return matchesSearch && matchesCat;
    });
    renderShop(matched);
}

// --- Route Strategy & URL Parameters Processing ---
function viewProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function renderDetailView() {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id')) || 1;
    const item = PRODUCTS.find(p => p.id === id);
    const target = document.getElementById('product-detail-container');
    
    if (item) {
        target.innerHTML = `
            <div class="detail-img-box">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="detail-info">
                <h1>${item.name}</h1>
                <span class="tagline">${item.category.toUpperCase()} ENVIRONMENT COMPATIBLE</span>
                <p class="price">$${item.price.toFixed(2)}</p>
                <p style="color: var(--text-secondary); margin-bottom: 2rem;">${item.desc}</p>
                <button class="btn btn-primary btn-large" onclick="addToCart(${item.id})">Add to Tactical Loadout</button>
            </div>
        `;
    }
}

function filterByCategory(categoryName) {
    window.location.href = `shop.html?cat=${categoryName}`;
}

// Automatically apply query filter if coming from categories page
if (window.location.pathname.includes('shop.html')) {
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('cat');
    if (catParam) {
        window.addEventListener('load', () => {
            const selector = document.getElementById('category-filter');
            if (selector) {
                selector.value = catParam;
                runFilters();
            }
        });
    }
}

// --- Reactive State Mutators (Cart Execution Logic) ---
window.addToCart = function(id) {
    const existing = cart.find(i => i.id === id);
    if (existing) {
        existing.qty++;
    } else {
        const item = PRODUCTS.find(p => p.id === id);
        cart.push({ ...item, qty: 1 });
    }
    updateCartCount();
    if (document.getElementById('cart-items-container')) renderCartPage();
};

function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    if (!cart.length) {
        container.innerHTML = `<p>Your cart layout contains no active item pipelines.</p>`;
        calculateTotals();
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img class="cart-item-img" src="${item.image}" alt="${item.name}">
            <div>
                <h4>${item.name}</h4>
                <p class="accent">$${(item.price * item.qty).toFixed(2)}</p>
            </div>
            <div class="qty-controls">
                <button class="qty-btn" onclick="modifyQty(${item.id}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="modifyQty(${item.id}, 1)">+</button>
            </div>
        </div>
    `).join('');
    calculateTotals();
}

window.modifyQty = function(id, balance) {
    const entry = cart.find(i => i.id === id);
    if (entry) {
        entry.qty += balance;
        if (entry.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
    }
    updateCartCount();
    renderCartPage();
};

function calculateTotals() {
    const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.qty), 0);
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    
    if (subtotalEl && totalEl) {
        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        totalEl.textContent = `$${subtotal.toFixed(2)}`;
    }
}

// --- Form Validation Handlers ---
window.handleCheckout = function(e) {
    e.preventDefault();
    alert('Order Simulation Complete. Systems Initialized Successfully.');
    cart = [];
    updateCartCount();
    window.location.href = 'index.html';
};

window.handleContact = function(e) {
    e.preventDefault();
    alert('Transmission sent successfully. Our support team will respond shortly.');
    e.target.reset();
};