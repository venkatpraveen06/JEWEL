/* ==========================================================================
   Abharana by Lakshmi - Products & LocalStorage Database Sync (products.js)
   ========================================================================== */

// Standard Currency Formatter Helper
function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

// Fallback Hardcoded Catalogue in case of CORS / direct file loading
const fallbackProducts = [
  {
    "id": 1,
    "name": "Nizam Heritage Polki Bridal Package",
    "description": "A complete premium Polki kundan bridal set comprising of a grand choker, a matching long Haram, matching jhumkas, a classic maang tikka, custom nose ring, and a set of heavy bridal bangles.",
    "sku": "ABH-PLK-BND-001",
    "barcode": "890123456781",
    "category": "Bridal Sets",
    "sub_category": "Complete Bridal Packages",
    "rental_price": 18500,
    "security_deposit": 50000,
    "quantity": 3,
    "sizes": ["Adjustable", "Ring size 12", "Ring size 14"],
    "images": ["/assets/images/polki_bridal_set.jpg", "/assets/images/polki_bridal_set_2.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Wedding",
    "color": "Gold",
    "style": "Polki Kundan",
    "collection": "Nizam Splendor",
    "featured": true,
    "trending": true
  },
  {
    "id": 2,
    "name": "Royal Heritage Temple Jewellery Set",
    "description": "Traditional temple jewellery featuring antique Kemp stones and intricate gold carvings depicting deities. Includes heavy grand choker, long haram, heavy vaddanam (waist belt), and maang tikka.",
    "sku": "ABH-TMP-BND-002",
    "barcode": "890123456782",
    "category": "Temple Jewellery",
    "sub_category": "Complete Bridal Packages",
    "rental_price": 15000,
    "security_deposit": 45000,
    "quantity": 2,
    "sizes": ["Adjustable", "Ring size 14", "Ring size 16"],
    "images": ["/assets/images/temple_bridal_set.jpg", "/assets/images/temple_bridal_set_2.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Wedding",
    "color": "Gold",
    "style": "Royal Traditional",
    "collection": "Heritage Royal",
    "featured": true,
    "trending": true
  },
  {
    "id": 3,
    "name": "Zambian Emerald & Polki Choker",
    "description": "Exquisite choker featuring premium uncut diamonds (Polki) studded in gold leaf and finished with drops of rich green Zambian emeralds.",
    "sku": "ABH-EMR-CHK-003",
    "barcode": "890123456783",
    "category": "Emerald Collection",
    "sub_category": "Choker",
    "rental_price": 7500,
    "security_deposit": 25000,
    "quantity": 5,
    "sizes": ["Adjustable"],
    "images": ["/assets/images/emerald_choker.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Reception",
    "color": "Green",
    "style": "Polki Kundan",
    "collection": "Sabyasachi Look",
    "featured": true,
    "trending": true
  },
  {
    "id": 4,
    "name": "Antique Guttapusalu Haram",
    "description": "Classic South Indian long necklace featuring clusters of premium pearls strung together on an antique gold base with ruby and emerald accents.",
    "sku": "ABH-ANT-HRM-004",
    "barcode": "890123456784",
    "category": "Antique Jewellery",
    "sub_category": "Haram",
    "rental_price": 6000,
    "security_deposit": 20000,
    "quantity": 4,
    "sizes": ["Adjustable"],
    "images": ["/assets/images/guttapusalu_haram.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Engagement",
    "color": "Multi-color",
    "style": "Royal Traditional",
    "collection": "Heritage Royal",
    "featured": false,
    "trending": true
  },
  {
    "id": 5,
    "name": "Victorian Ruby Diamond Necklace",
    "description": "Sophisticated dark silver blackened gold-plated Victorian necklace set, studded with fine cut diamonds and deep red Burmese rubies.",
    "sku": "ABH-VIC-CHK-005",
    "barcode": "890123456785",
    "category": "Victorian Jewellery",
    "sub_category": "Choker",
    "rental_price": 8000,
    "security_deposit": 30000,
    "quantity": 4,
    "sizes": ["Adjustable"],
    "images": ["/assets/images/victorian_ruby.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Reception",
    "color": "Red",
    "style": "Victorian Fusion",
    "collection": "Nizam Splendor",
    "featured": false,
    "trending": false
  },
  {
    "id": 6,
    "name": "Ashta Lakshmi Antique Vaddanam",
    "description": "Heavy gold-plated waist belt depicting the eight forms of Goddess Lakshmi in exquisite detail, studded with rubies and emeralds.",
    "sku": "ABH-TMP-VDN-006",
    "barcode": "890123456786",
    "category": "Temple Jewellery",
    "sub_category": "Waist Belts (Vaddanam)",
    "rental_price": 5500,
    "security_deposit": 18000,
    "quantity": 3,
    "sizes": ["Waist 30-34", "Waist 34-38"],
    "images": ["/assets/images/lakshmi_vaddanam.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Wedding",
    "color": "Gold",
    "style": "Royal Traditional",
    "collection": "Heritage Royal",
    "featured": false,
    "trending": false
  },
  {
    "id": 7,
    "name": "Polki Chandbali Earrings with Saharas",
    "description": "Stunning crescent-shaped chandelier earrings with multi-layered pearl ear-chains (saharas) for a royal Hyderabadi bridal look.",
    "sku": "ABH-PLK-ERR-007",
    "barcode": "890123456787",
    "category": "Polki Collection",
    "sub_category": "Earrings",
    "rental_price": 2500,
    "security_deposit": 8000,
    "quantity": 10,
    "sizes": ["Adjustable"],
    "images": ["/assets/images/polki_chandbalis.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Engagement",
    "color": "White",
    "style": "Polki Kundan",
    "collection": "Nizam Splendor",
    "featured": true,
    "trending": false
  },
  {
    "id": 8,
    "name": "Antique Ruby Kada Bangles Set",
    "description": "A pair of heavy openable antique gold kada bangles encrusted with flawless rubies in floral settings.",
    "sku": "ABH-ANT-BNG-008",
    "barcode": "890123456788",
    "category": "Antique Jewellery",
    "sub_category": "Bangles",
    "rental_price": 3000,
    "security_deposit": 10000,
    "quantity": 6,
    "sizes": ["Size 2.4", "Size 2.6", "Size 2.8"],
    "images": ["/assets/images/ruby_kada.jpg"],
    "video_url": "",
    "availability": true,
    "occasion": "Wedding",
    "color": "Red",
    "style": "Royal Traditional",
    "collection": "Heritage Royal",
    "featured": true,
    "trending": false
  }
];

const fallbackCategories = [
  { "name": "Bridal Sets", "slug": "bridal-sets", "image": "/assets/images/polki_bridal_set.jpg" },
  { "name": "Temple Jewellery", "slug": "temple-jewellery", "image": "/assets/images/temple_bridal_set.jpg" },
  { "name": "Antique Jewellery", "slug": "antique-jewellery", "image": "/assets/images/guttapusalu_haram.jpg" },
  { "name": "Polki Collection", "slug": "polki-collection", "image": "/assets/images/polki_chandbalis.jpg" },
  { "name": "Victorian Jewellery", "slug": "victorian-jewellery", "image": "/assets/images/victorian_ruby.jpg" },
  { "name": "Emerald Collection", "slug": "emerald-collection", "image": "/assets/images/emerald_choker.jpg" }
];

const fallbackTestimonials = [
  { "id": 1, "name": "Ananya Rao", "rating": 5, "comment": "Beautiful jewellery and excellent service. The Polki Choker looked so authentic and premium on my wedding day!", "approved": true },
  { "id": 2, "name": "Mounika Reddy", "rating": 5, "comment": "My wedding look became unforgettable. Highly recommend the Temple Jewellery set. It was sanitized and felt brand new.", "approved": true },
  { "id": 3, "name": "Sravanthi K.", "rating": 5, "comment": "Affordable and premium. Renting from Abharana saved us lakhs and the styling support was phenomenal.", "approved": true }
];

const fallbackOrders = [
  {
    "id": "ABH-2026-0001",
    "customer_name": "Lakshmi Priya",
    "customer_email": "customer@abharana.com",
    "customer_phone": "9123456789",
    "items": [
      {
        "id": 3,
        "name": "Zambian Emerald & Polki Choker",
        "rental_price": 7500,
        "security_deposit": 25000,
        "quantity": 1,
        "rental_days": 3,
        "image": "/assets/images/emerald_choker.jpg"
      }
    ],
    "subtotal": 22500,
    "security_deposit_total": 25000,
    "discount": 2250,
    "coupon_code": "ROYAL10",
    "total_payable": 45250,
    "event_date": "2026-08-15",
    "return_date": "2026-08-18",
    "status": "Confirmed",
    "order_date": "2026-07-21T10:00:00.000Z",
    "shipping_address": "Flat 402, Royal Residency, Gachibowli, Hyderabad - 500032",
    "payment_method": "UPI"
  }
];

const defaultCoupons = [
  { "code": "ROYAL10", "type": "percentage", "discount_value": 10, "active": true },
  { "code": "BRIDAL20", "type": "percentage", "discount_value": 20, "active": true },
  { "code": "FESTIVE1000", "type": "flat", "discount_value": 1000, "active": true }
];

const defaultBanners = [
  {
    "key": "hero_banner",
    "title": "Wear Royalty. Rent Elegance.",
    "subtitle": "Premium Bridal & Occasion Jewellery Rentals in Hyderabad",
    "image_url": "/assets/images/hero_banner.jpg",
    "active": true
  },
  {
    "key": "promo_offer",
    "title": "Bespoke Bridal Consultations",
    "subtitle": "Mix and match traditional collections with expert styling",
    "image_url": "/assets/images/polki_bridal_set.jpg",
    "active": true
  }
];

// Initialize Database in LocalStorage
async function initDatabase() {
  // 1. Sync Products
  if (!localStorage.getItem('abharana_products')) {
    try {
      const response = await fetch('/data/products.json');
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('abharana_products', JSON.stringify(data));
      } else {
        throw new Error();
      }
    } catch (err) {
      localStorage.setItem('abharana_products', JSON.stringify(fallbackProducts));
    }
  }

  // 2. Sync Categories
  if (!localStorage.getItem('abharana_categories')) {
    try {
      const response = await fetch('/data/categories.json');
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('abharana_categories', JSON.stringify(data));
      } else {
        throw new Error();
      }
    } catch (err) {
      localStorage.setItem('abharana_categories', JSON.stringify(fallbackCategories));
    }
  }

  // 3. Sync Testimonials
  if (!localStorage.getItem('abharana_testimonials')) {
    try {
      const response = await fetch('/data/testimonials.json');
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('abharana_testimonials', JSON.stringify(data));
      } else {
        throw new Error();
      }
    } catch (err) {
      localStorage.setItem('abharana_testimonials', JSON.stringify(fallbackTestimonials));
    }
  }

  // 4. Sync Orders
  if (!localStorage.getItem('abharana_orders')) {
    try {
      const response = await fetch('/data/orders.json');
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('abharana_orders', JSON.stringify(data));
      } else {
        throw new Error();
      }
    } catch (err) {
      localStorage.setItem('abharana_orders', JSON.stringify(fallbackOrders));
    }
  }

  // 5. Sync Coupons
  if (!localStorage.getItem('abharana_coupons')) {
    localStorage.setItem('abharana_coupons', JSON.stringify(defaultCoupons));
  }

  // 6. Sync Banners
  if (!localStorage.getItem('abharana_banners')) {
    localStorage.setItem('abharana_banners', JSON.stringify(defaultBanners));
  }

  // 7. Seed Default Users if none exist
  if (!localStorage.getItem('abharana_users')) {
    const defaultUsers = [
      {
        "id": 1,
        "name": "Abharana Admin",
        "email": "admin@abharana.com",
        "phone": "9876543210",
        "role": "admin"
      },
      {
        "id": 2,
        "name": "Lakshmi Priya",
        "email": "customer@abharana.com",
        "phone": "9123456789",
        "role": "customer"
      }
    ];
    localStorage.setItem('abharana_users', JSON.stringify(defaultUsers));
  }
}

// Call database synchronization immediately
initDatabase();

// --- Database CRUD Helper Utilities ---

function getProductsFromStorage() {
  return JSON.parse(localStorage.getItem('abharana_products')) || fallbackProducts;
}

function saveProductsToStorage(products) {
  localStorage.setItem('abharana_products', JSON.stringify(products));
}

// Read Product List
function getAllProducts() {
  return getProductsFromStorage();
}

// Find Single Product
function getProductById(id) {
  const products = getProductsFromStorage();
  return products.find(p => p.id === parseInt(id));
}

// Create or Update Product
function saveProduct(productData) {
  const products = getProductsFromStorage();
  if (productData.id) {
    // Update
    const index = products.findIndex(p => p.id === parseInt(productData.id));
    if (index !== -1) {
      products[index] = { ...products[index], ...productData };
    }
  } else {
    // Create
    const maxId = products.reduce((max, p) => p.id > max ? p.id : max, 0);
    const newProduct = {
      id: maxId + 1,
      sku: `ABH-GEN-${Math.floor(100 + Math.random() * 900)}`,
      ...productData
    };
    products.push(newProduct);
  }
  saveProductsToStorage(products);
}

// Delete Product
function deleteProduct(id) {
  let products = getProductsFromStorage();
  products = products.filter(p => p.id !== parseInt(id));
  saveProductsToStorage(products);
}

// Retrieve dynamic bookings list
function getOrders() {
  return JSON.parse(localStorage.getItem('abharana_orders')) || fallbackOrders;
}

// Save dynamic bookings list
function saveOrder(order) {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem('abharana_orders', JSON.stringify(orders));
}

// Update order status
function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === orderId);
  if (index !== -1) {
    orders[index].status = status;
    localStorage.setItem('abharana_orders', JSON.stringify(orders));
    return true;
  }
  return false;
}
