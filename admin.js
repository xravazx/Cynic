// ── ADMIN STATE ──────────────────────────────────────────
let db = getDb();
const ADMIN_PASS = 'CynicSecurePass2026X'; // Contraseña de 20 caracteres solicitada

// ── DOM REFS ─────────────────────────────────────────────
const loginBox = document.getElementById('loginBox');
const dashboard = document.getElementById('dashboard');
const passInput = document.getElementById('passInput');
const loginErr = document.getElementById('loginErr');
const pList = document.getElementById('adminProductList');

// Inputs
const iTitle = document.getElementById('pTitle');
const iSub = document.getElementById('pSub');
const iCat = document.getElementById('pCat');
const iPrice = document.getElementById('pPrice');
const iImage = document.getElementById('pImage');

const sWa = document.getElementById('sWa');
const sPhone = document.getElementById('sPhone');
const sEmail = document.getElementById('sEmail');
const sOfferDate = document.getElementById('sOfferDate');

// ── INIT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Check if already logged in via sessionStorage
  if (sessionStorage.getItem('cynic_admin_auth') === 'true') {
    showDashboard();
  }
});

// ── AUTH ─────────────────────────────────────────────────
function login() {
  if (passInput.value === ADMIN_PASS) {
    sessionStorage.setItem('cynic_admin_auth', 'true');
    showDashboard();
  } else {
    loginErr.style.display = 'block';
  }
}

function logout() {
  sessionStorage.removeItem('cynic_admin_auth');
  dashboard.style.display = 'none';
  loginBox.style.display = 'block';
  passInput.value = '';
}

function showDashboard() {
  loginBox.style.display = 'none';
  dashboard.style.display = 'block';
  renderAdminProducts();
  loadSettings();
}

// ── PRODUCTS CRUD ────────────────────────────────────────
function renderAdminProducts() {
  pList.innerHTML = db.products.map(p => `
    <tr>
      <td style="color:rgba(255,255,255,0.5)">#${p.id}</td>
      <td><strong>${p.title}</strong><br><span style="font-size:0.8rem;color:rgba(255,255,255,0.5)">${p.subtitle}</span></td>
      <td>${p.category}</td>
      <td style="color:#6dbce8;font-weight:600">$${p.price.toFixed(2)}</td>
      <td>
        <button class="action-btn action-del" onclick="deleteProduct(${p.id})">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

function addProduct() {
  if (!iTitle.value || !iPrice.value) { alert('El nombre y el precio son obligatorios.'); return; }
  
  const newId = db.products.length > 0 ? Math.max(...db.products.map(p => p.id)) + 1 : 1;
  const newProd = {
    id: newId,
    title: iTitle.value,
    subtitle: iSub.value || 'Sin subtítulo',
    category: iCat.value || 'General',
    price: parseFloat(iPrice.value),
    image: iImage.value || 'assets/hero_cat_food.png' // Default image si está vacío
  };
  
  db.products.push(newProd);
  saveDb(db);
  renderAdminProducts();
  
  // Clear inputs
  iTitle.value = ''; iSub.value = ''; iCat.value = ''; iPrice.value = ''; iImage.value = '';
  alert('Producto guardado exitosamente.');
}

function deleteProduct(id) {
  if(confirm('¿Estás seguro de eliminar este producto?')) {
    db.products = db.products.filter(p => p.id !== id);
    saveDb(db);
    renderAdminProducts();
  }
}

// ── SETTINGS ─────────────────────────────────────────────
function loadSettings() {
  sWa.value = db.settings.whatsapp;
  sPhone.value = db.settings.phone;
  sEmail.value = db.settings.email;
  
  // Format Date for datetime-local input
  const d = new Date(db.settings.offerEndDate);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  sOfferDate.value = d.toISOString().slice(0,16);
}

function saveSettings() {
  db.settings.whatsapp = sWa.value;
  db.settings.phone = sPhone.value;
  db.settings.email = sEmail.value;
  saveDb(db);
  alert('Configuración de contactos actualizada.');
}

function saveOfferDate() {
  if (!sOfferDate.value) return;
  db.settings.offerEndDate = new Date(sOfferDate.value).toISOString();
  saveDb(db);
  alert('Temporizador actualizado. Los cambios se verán en la página principal.');
}
