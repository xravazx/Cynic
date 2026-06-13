// ── DATA FROM DB ─────────────────────────────────────
const dbData = getDb();
const products = dbData.products;
const settings = dbData.settings;

// ── STATE ────────────────────────────────────────────
let cart = [];

// ── DOM REFS ─────────────────────────────────────────
const productGrid        = document.getElementById('productGrid');
const cartBtn            = document.getElementById('cartBtn');
const closeCartBtn       = document.getElementById('closeCartBtn');
const cartOverlay        = document.getElementById('cartOverlay');
const cartDrawer         = document.getElementById('cartDrawer');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountEl        = document.getElementById('cartCount');
const cartTotalEl        = document.getElementById('cartTotal');

// ── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  applySettings();
  renderProducts();
  loadCart();
  setupEvents();
  startCountdown();
  initScrollEffects();
});

function applySettings() {
  const wsBtn = document.querySelector('.wa-btn');
  if(wsBtn) wsBtn.href = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}?text=Hola%2C%20me%20gustar%C3%ADa%20informaci%C3%B3n%20sobre%20los%20productos%20CYNIC`;
  
  // Rellenar contactos en nav
  const phoneNav = document.querySelector('a[title="Teléfono"]');
  if (phoneNav) phoneNav.href = `tel:${settings.phone}`;
  const mailNav = document.querySelector('a[title="Correo"]');
  if (mailNav) mailNav.href = `mailto:${settings.email}`;
  
  // Rellenar contactos en footer/contacto/drawer móvil
  const contactLinks = document.querySelectorAll('.contact-detail-text a, .mobile-actions-grid a');
  contactLinks.forEach(link => {
    if(link.href.includes('tel:')) { link.href = `tel:${settings.phone}`; if (link.classList.contains('contact-detail-text')) link.textContent = settings.phone; }
    if(link.href.includes('mailto:')) { link.href = `mailto:${settings.email}`; if (link.classList.contains('contact-detail-text')) link.textContent = settings.email; }
  });
}

// ── NAV SHADOW ON SCROLL ─────────────────────────────
function initScrollEffects() {
  const nav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}

// ── COUNTDOWN ────────────────────────────────────────
function startCountdown() {
  const end = new Date(settings.offerEndDate);

  function tick() {
    const diff = end - Date.now();
    if (diff <= 0) { clearInterval(id); return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById('days').textContent  = String(d).padStart(2, '0');
    document.getElementById('hours').textContent = String(h).padStart(2, '0');
    document.getElementById('mins').textContent  = String(m).padStart(2, '0');
    document.getElementById('secs').textContent  = String(s).padStart(2, '0');
  }
  const id = setInterval(tick, 1000);
  tick();
}

// ── RENDER PRODUCTS ──────────────────────────────────
function renderProducts() {
  productGrid.innerHTML = products.map(p => `
    <div class="product-card reveal">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.title}" loading="lazy">
      </div>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <div class="product-name">${p.title}</div>
        <div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:4px">${p.subtitle}</div>
        <div class="product-price">$${p.price.toFixed(2)} <span style="font-size:0.8rem;font-weight:400;color:var(--ink-muted)">MXN</span></div>
        <button class="btn-add" onclick="addToCart(${p.id})">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          Agregar al carrito
        </button>
      </div>
    </div>
  `).join('');

  // Re-observe new reveal elements
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.product-card.reveal').forEach(el => io.observe(el));
}

// ── CART LOGIC ───────────────────────────────────────
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(i => i.id === id);
  if (existing) { existing.qty++; } else { cart.push({ ...product, qty: 1 }); }
  saveCart();
  renderCart();
  openCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function getTotal()  { return cart.reduce((s, i) => s + i.price * i.qty, 0); }
function getCount()  { return cart.reduce((s, i) => s + i.qty, 0); }

// ── RENDER CART ──────────────────────────────────────
function renderCart() {
  cartCountEl.textContent = getCount();
  cartTotalEl.textContent = `$${getTotal().toFixed(2)} MXN`;

  if (!cart.length) {
    cartItemsContainer.innerHTML = `<div class="empty-cart">
      <div style="font-size:2.5rem;margin-bottom:12px">🛒</div>
      <p>Tu carrito está vacío</p>
    </div>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(i => `
    <div class="cart-item">
      <img src="${i.image}" class="cart-item-img" alt="${i.title}">
      <div class="cart-item-info">
        <div class="cart-item-name">${i.title}</div>
        <div class="cart-item-price">$${i.price.toFixed(2)}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty(${i.id},-1)">−</button>
          <span class="qty-value">${i.qty}</span>
          <button class="qty-btn" onclick="updateQty(${i.id}, 1)">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ── DRAWER TOGGLE ────────────────────────────────────
function openCart()  { closeMobileMenu(); cartOverlay.classList.add('active'); cartDrawer.classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeCart() { cartOverlay.classList.remove('active'); cartDrawer.classList.remove('active'); document.body.style.overflow = ''; }

// ── MOBILE MENU TOGGLES ──────────────────────────────
const mobileDrawer  = document.getElementById('mobileDrawer');
const menuToggleBtn = document.getElementById('menuToggleBtn');
const closeMobileBtn= document.getElementById('closeMobileBtn');

function openMobileMenu() {
  closeCart();
  cartOverlay.classList.add('active');
  mobileDrawer.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeMobileMenu() {
  cartOverlay.classList.remove('active');
  mobileDrawer.classList.remove('active');
  document.body.style.overflow = '';
}

window.closeMobileMenu = closeMobileMenu;
window.sharePage = function() {
  if (navigator.share) {
    navigator.share({
      title: 'CYNIC — Alimento para gatos con carácter',
      text: 'Mira los alimentos premium y económicos para gatos en Tulum.',
      url: window.location.href
    }).catch(console.error);
  } else {
    navigator.clipboard.writeText(window.location.href);
    alert('¡Enlace de CYNIC copiado al portapapeles!');
  }
};

// ── STORAGE ──────────────────────────────────────────
function saveCart() { localStorage.setItem('cynic_cart', JSON.stringify(cart)); }
function loadCart() {
  const saved = localStorage.getItem('cynic_cart');
  if (saved) { cart = JSON.parse(saved); renderCart(); }
}

// ── EVENTS ───────────────────────────────────────────
function setupEvents() {
  cartBtn.addEventListener('click', openCart);
  closeCartBtn.addEventListener('click', closeCart);
  if (menuToggleBtn) menuToggleBtn.addEventListener('click', openMobileMenu);
  if (closeMobileBtn) closeMobileBtn.addEventListener('click', closeMobileMenu);
  cartOverlay.addEventListener('click', () => {
    closeCart();
    closeMobileMenu();
  });
}

// ── CHECKOUT (placeholder) ───────────────────────────
function checkout() {
  if (!cart.length) return;
  alert('¡Gracias por tu compra! Redirigiendo a pasarela de pago seguro.');
}
