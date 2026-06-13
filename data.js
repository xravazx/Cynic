const DEFAULT_DATA = {
  products: [
    { id: 1, title: 'Croquetas de Pollo',   subtitle: '3 kg — Adulto',          price: 499, image: 'assets/hero_cat_food.png', category: 'Croquetas' },
    { id: 2, title: 'Croquetas de Salmón',  subtitle: '3 kg — Adulto',          price: 549, image: 'assets/hero_cat_food.png', category: 'Croquetas' },
    { id: 3, title: 'Húmedo de Atún',       subtitle: 'Sobre 85g — Todas las edades', price: 35, image: 'assets/hero_cat_food.png', category: 'Húmedo'    },
    { id: 4, title: 'Prescripción Renal',   subtitle: '2 kg — Dieta especial',  price: 650, image: 'assets/hero_cat_food.png', category: 'Prescripción' },
  ],
  settings: {
    whatsapp: '+529841320628',
    phone: '+52-984-132-0628',
    email: 'cynthiajaeger06@gmail.com',
    address: 'Carretera Federal Tulum-Cancun, Region 010, Supermanzana 000, Manzana 003 Lote 002 #S/N, Centro, 77760 Tulum, Q.R.',
    offerEndDate: new Date(Date.now() + 86400000).toISOString() // 1 day from now
  }
};

function getDb() {
  const db = localStorage.getItem('cynic_db');
  if (!db) {
    saveDb(DEFAULT_DATA);
    return DEFAULT_DATA;
  }
  return JSON.parse(db);
}

function saveDb(data) {
  localStorage.setItem('cynic_db', JSON.stringify(data));
}
