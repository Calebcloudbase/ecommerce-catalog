// --- DATA STORES ---
const products = [
  {
    id: 1,
    name: "Cyber Mechanical Keyboard",
    category: "hardware",
    price: 149.99,
    img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80",
    description: "Ultra-responsive mechanical keyboard with hot-swappable RGB switches and a CNC aluminum base.",
    specs: ["Layout: 75% Compact", "Switch: Gateron Oil Yellow", "Connectivity: Tri-Mode (BT / 2.4G / Type-C)"]
  },
  {
    id: 2,
    name: "Spatial Earbuds Pro",
    category: "audio",
    price: 119.99,
    img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80",
    description: "True wireless earbuds featuring active noise isolation and custom dynamic drivers.",
    specs: ["Battery: 32h Total", "Water Resistance: IPX5", "Latency: 40ms Low Latency Mode"]
  },
  {
    id: 3,
    name: "Ergonomic Cyber Mouse",
    category: "hardware",
    price: 59.99,
    img: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80",
    description: "Ultralight honeycomb design paired with a 26K DPI optical sensor for precision control.",
    specs: ["Weight: 59 grams", "Sensor: PAW3395", "Polling Rate: 4000Hz Wireless"]
  },
  {
    id: 4,
    name: "Pro Wireless Headset",
    category: "audio",
    price: 89.99,
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    description: "Studio-grade headset engineered with zero-latency 2.4GHz audio transmission.",
    specs: ["Drivers: 50mm Neodymium", "Mic: Detachable Noise-Canceling", "Battery: 45 Hours"]
  },
  {
    id: 5,
    name: "Neon RGB Desk Mat",
    category: "gear",
    price: 29.99,
    img: "https://images.unsplash.com/photo-1616588589676-63b3dd983446?auto=format&fit=crop&w=600&q=80",
    description: "Micro-textured cloth surface framed with dual-zone customizable RGB perimeter lighting.",
    specs: ["Dimensions: 900 x 400 mm", "Surface: Speed Hydrophobic Fabric", "Base: Anti-Slip Rubber"]
  },
  {
    id: 6,
    name: "Smart Desktop Display",
    category: "gear",
    price: 199.99,
    img: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80",
    description: "Desk companion OLED display for hardware monitoring, clock displays, and custom animations.",
    specs: ["Screen: 3.5-inch IPS OLED", "Connection: USB Type-C", "Software: Netsa Engine Sync"]
  }
];

let cart = JSON.parse(localStorage.getItem('netsa_cart_data')) || [];

// --- DOM ELEMENTS ---
const productsGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('search-input');
const filterChips = document.querySelectorAll('.filter-chip');
const menuBtns = document.querySelectorAll('.menu-btn');
const views = document.querySelectorAll('.content-view');

// Modal Elements
const productModal = document.getElementById('product-modal');
const modalContent = document.getElementById('modal-content');
const closeModalBtn = document.getElementById('close-modal');

// Cart Drawer Elements
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsList = document.getElementById('cart-items-list');
const cartTotalEl = document.getElementById('cart-total');
const cartCountBadge = document.getElementById('cart-count');
const checkoutBtn = document.getElementById('checkout-btn');
const clearCartBtn = document.getElementById('clear-cart-btn');

// --- 1. NAVIGATION & VIEW SWITCHING ---
menuBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetView = btn.dataset.view;
    menuBtns.forEach(b => b.classList.remove('active'));
    views.forEach(v => v.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(`view-${targetView}`).classList.add('active');
  });
});

// --- 2. RENDER CATALOG CARDS WITH 3D PERSPECTIVE MOTION ---
function renderProducts(itemsToRender) {
  productsGrid.innerHTML = '';
  
  if (itemsToRender.length === 0) {
    productsGrid.innerHTML = `<p style="grid-column: 1/-1; color: var(--text-sub);">No products match your search criteria.</p>`;
    return;
  }

  itemsToRender.forEach(item => {
    const card = document.createElement('div');
    card.className = 'motion-card';
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${item.img}" alt="${item.name}" loading="lazy">
      </div>
      <div class="card-body">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
      </div>
      <div class="card-footer">
        <span class="price-tag">$${item.price.toFixed(2)}</span>
        <button class="btn-add" onclick="event.stopPropagation(); addToCart(${item.id})">
          <i class="fa-solid fa-plus"></i> Add
        </button>
      </div>
    `;

    // Open detail modal on card click
    card.addEventListener('click', () => openProductModal(item.id));

    // 3D Perspective Motion on Mouse Hover
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      card.style.transform = `translateY(-8px) rotateX(${-y / 12}deg) rotateY(${x / 12}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = `translateY(0) rotateX(0deg) rotateY(0deg)`;
    });

    productsGrid.appendChild(card);
  });
}

// --- 3. FILTER & SEARCH LOGIC ---
let activeCategory = 'all';

filterChips.forEach(chip => {
  chip.addEventListener('click', () => {
    filterChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeCategory = chip.dataset.filter;
    applyFilters();
  });
});

searchInput.addEventListener('input', applyFilters);

function applyFilters() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const filtered = products.filter(p => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm) || p.description.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  renderProducts(filtered);
}

// --- 4. POPUP MODAL FOR ITEM DETAILS & SPECS ---
function openProductModal(id) {
  const item = products.find(p => p.id === id);
  if (!item) return;

  modalContent.innerHTML = `
    <img src="${item.img}" alt="${item.name}" class="modal-details-img">
    <h2 class="modal-details-title">${item.name}</h2>
    <p class="modal-details-desc">${item.description}</p>
    
    <div style="margin-bottom: 20px;">
      <h4 style="font-size: 14px; margin-bottom: 8px; color: var(--text-main);">Technical Specifications:</h4>
      <ul style="list-style: none; padding: 0;">
        ${item.specs.map(spec => `<li style="font-size: 13px; color: var(--text-sub); margin-bottom: 6px;"><i class="fa-solid fa-check" style="color: var(--accent-green); margin-right: 8px;"></i>${spec}</li>`).join('')}
      </ul>
    </div>

    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color); padding-top: 16px;">
      <span class="price-tag" style="font-size: 22px;">$${item.price.toFixed(2)}</span>
      <button class="action-btn checkout-btn" style="width: auto; padding: 10px 24px;" onclick="addToCart(${item.id}); closeModal();">
        <i class="fa-solid fa-cart-plus"></i> Add to Cart
      </button>
    </div>
  `;

  productModal.classList.add('active');
}

function closeModal() {
  productModal.classList.remove('active');
}

closeModalBtn.addEventListener('click', closeModal);
productModal.addEventListener('click', (e) => {
  if (e.target === productModal) closeModal();
});

// --- 5. CART DRAWER & LOCAL STORAGE LOGIC ---
function toggleCart(show) {
  if (show) {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('active');
  } else {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('active');
  }
}

openCartBtn.addEventListener('click', () => toggleCart(true));
closeCartBtn.addEventListener('click', () => toggleCart(false));
cartOverlay.addEventListener('click', () => toggleCart(false));

function addToCart(productId) {
  const item = products.find(p => p.id === productId);
  if (item) {
    cart.push(item);
    updateCartUI();
    saveCart();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
  saveCart();
}

function clearCart() {
  cart = [];
  updateCartUI();
  saveCart();
}

function updateCartUI() {
  cartItemsList.innerHTML = '';
  
  if (cart.length === 0) {
    cartItemsList.innerHTML = `<p style="color: var(--text-sub); font-size: 13px; text-align: center; margin-top: 40px;">Your cart is empty.</p>`;
    cartTotalEl.textContent = '$0.00';
    cartCountBadge.textContent = '0 items';
    return;
  }

  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const row = document.createElement('div');
    row.className = 'cart-item-card';
    row.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <span>$${item.price.toFixed(2)}</span>
      </div>
      <button class="btn-remove-item" onclick="removeFromCart(${index})">&times;</button>
    `;
    cartItemsList.appendChild(row);
  });

  cartTotalEl.textContent = `$${total.toFixed(2)}`;
  cartCountBadge.textContent = `${cart.length} ${cart.length === 1 ? 'item' : 'items'}`;
}

function saveCart() {
  localStorage.setItem('netsa_cart_data', JSON.stringify(cart));
}

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Add items to your cart before checking out!');
  } else {
    alert('Order placed successfully!');
    clearCart();
    toggleCart(false);
  }
});

clearCartBtn.addEventListener('click', clearCart);

// --- 6. INVENTORY TABLE INITIALIZATION ---
function populateInventoryTable() {
  const tbody = document.getElementById('inventory-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  products.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 700;">${p.name}</td>
      <td style="text-transform: capitalize; color: var(--text-sub);">${p.category}</td>
      <td><span style="color: var(--accent-green); font-weight: 700;">In Stock</span> (25 units)</td>
      <td style="font-weight: 700; color: var(--accent-green);">$${p.price.toFixed(2)}</td>
    `;
    tbody.appendChild(tr);
  });
}

// --- INITIALIZE APP ---
renderProducts(products);
updateCartUI();
populateInventoryTable();
